import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowDownAZ,
  ArrowUpAZ,
  ArrowUpRight,
  Box,
  ChevronRight,
  CircleDotDashed,
  Cloud,
  Database,
  Eye,
  EyeOff,
  FileText,
  FolderClosed,
  KeyRound,
  LayoutGrid,
  List,
  Plus,
  SearchX,
  Waypoints,
  type LucideIcon,
} from "lucide-react";
import { CopyId, Empty, ErrorNotice, Filter, Heading, Loading, Pages } from "../components/ui";
import { useT } from "../lib/locale";
import { matches, nameOf, useCatalog, useLabels, type CatalogItem, type Kind } from "../lib/catalog";
import { useRead } from "../lib/api";
import type { DataSource, Project, Storage } from "../types";

export function Tile({ icon: Icon, name }: { icon: LucideIcon; name: string }) {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) % 607;
  return (
    <span className={"tile tone-" + (hash % 6)}>
      <Icon />
    </span>
  );
}
export function SourceIcon({ source }: { source: DataSource }) {
  const label = source.provider.toLowerCase();
  const icon =
    label === "s3"
      ? Box
      : label.includes("drive")
        ? Cloud
        : label.includes("confluence")
          ? FileText
          : Waypoints;
  return <Tile icon={icon} name={label} />;
}

function Sources({ sources = [] }: { sources: DataSource[] }) {
  const names = Array.from(new Set(sources.map((ds) => ds.provider)));
  return (
    <span className="pills" title={names.join(", ")}>
      {names.slice(0, 2).map((name) => (
        <span key={name} className="tag ell">
          {name}
        </span>
      ))}
      {names.length > 2 && <small>+{names.length - 2}</small>}
      {!names.length && "—"}
    </span>
  );
}
function ProjectCard({ value: p }: { value: Project }) {
  const t = useT();
  return (
    <Link to={"/projects/" + p.id} className="project-card">
      <div className="row-title">
        <Tile icon={FolderClosed} name={p.name} />
        <strong title={p.name} className="ell">
          {p.name}
        </strong>
        <ArrowUpRight size={16} />
      </div>
      <div className="connections">
        <div>
          <span className="muted">
            {t("Источники", "Sources")} · {p.dataSources?.length ?? 0}
          </span>
          <Sources sources={p.dataSources} />
        </div>
        <div>
          <span className="muted">{t("Хранилище", "Storage")}</span>
          <b className="ell" title={p.storage?.collection}>
            {p.storage?.collection || "—"}
          </b>
        </div>
      </div>
      <div className="card-foot">
        <CircleDotDashed size={15} />
        <span className="ell" title={p.storage?.embeddingModel}>
          {p.storage?.embeddingModel || "—"}
        </span>
        <code>#{p.id}</code>
      </div>
    </Link>
  );
}

function ResourceRow({ kind, value }: { kind: Kind; value: CatalogItem }) {
  const name = nameOf(value);
  return (
    <Link className={"resource-row " + kind} to={"/" + kind + "/" + value.id}>
      <div className="row-title">
        {"provider" in value ? (
          <SourceIcon source={value} />
        ) : (
          <Tile icon={"storage" in value ? FolderClosed : Database} name={name} />
        )}
        <span className="ell">
          <strong className="ell" title={name}>
            {"provider" in value ? value.provider : name}
          </strong>
          <small>#{value.id}</small>
        </span>
      </div>
      {"storage" in value ? (
        <>
          <Sources sources={value.dataSources} />
          <span className="ell">{value.storage?.collection || "—"}</span>
          <span className="ell muted">{value.storage?.embeddingModel || "—"}</span>
        </>
      ) : "provider" in value ? (
        <>
          <span className="tag">{value.dataType.toUpperCase()}</span>
          <span className="ell muted">{Object.keys(value.credentials ?? {}).join(", ") || "—"}</span>
        </>
      ) : (
        <>
          <span className="ell">{value.embeddingModel}</span>
          <span className="muted">{value.dimensions}</span>
          <span className="muted">{value.metric}</span>
        </>
      )}
      <ChevronRight size={16} />
    </Link>
  );
}

export function Catalog({ kind }: { kind: Kind }) {
  const t = useT();
  const { label, create, empty, icon: Icon } = useLabels()[kind];
  const query = useCatalog()[kind];
  const data = query.data ?? [];
  const [q, setQ] = useState("");
  const [reversed, reverse] = useState(false);
  const [page, setPage] = useState(0);
  const [grid, toggle] = useState(() => localStorage.getItem("thragg.project-view") !== "list");
  const filtered = data
    .filter((item) => matches(item, q))
    .sort(
      (a, b) => (reversed ? -1 : 1) * nameOf(a).localeCompare(nameOf(b), undefined, { numeric: true }),
    );
  const currentPage = Math.min(page, Math.max(0, Math.ceil(filtered.length / 24) - 1));
  const rows = filtered.slice(currentPage * 24, currentPage * 24 + 24);
  const columns = {
    projects: [
      t("Проект", "Project"),
      t("Источники", "Sources"),
      t("Хранилище", "Storage"),
      t("Модель", "Model"),
    ],
    datasources: [
      t("Провайдер", "Provider"),
      t("Формат", "Format"),
      t("Поля подключения", "Connection fields"),
    ],
    storages: [
      t("Коллекция", "Collection"),
      t("Модель", "Model"),
      t("Размерность", "Dimensions"),
      t("Метрика", "Metric"),
    ],
  };
  function changeView(cards: boolean) {
    toggle(cards);
    localStorage.setItem("thragg.project-view", cards ? "grid" : "list");
  }
  const addLink = (
    <Link className="btn primary" to={"/" + kind + "/create"}>
      <Plus />
      {create}
    </Link>
  );
  return (
    <>
      <Heading title={label} refresh>
        {data.length > 0 && addLink}
      </Heading>
      {query.isLoading ? (
        <Loading />
      ) : query.error ? (
        <ErrorNotice error={query.error} retry={query.refetch} />
      ) : !data.length ? (
        <Empty title={empty} icon={Icon}>
          {kind === "projects" && (
            <p>
              {t(
                "Выберите источники и хранилище для первого проекта.",
                "Connect sources and storage in your first project.",
              )}
            </p>
          )}
          {addLink}
        </Empty>
      ) : (
        <>
          <div className="toolbar">
            <Filter
              value={q}
              change={(v) => {
                setQ(v);
                setPage(0);
              }}
              placeholder={
                kind === "projects"
                  ? t("Поиск по проектам", "Search projects")
                  : kind === "datasources"
                    ? t("Провайдер или формат", "Provider or format")
                    : t("Коллекция или модель", "Collection or model")
              }
            />
            <button
              className="btn sort"
              title={t("Сортировать по названию", "Sort by name")}
              onClick={() => {
                reverse(!reversed);
                setPage(0);
              }}
            >
              {reversed ? <ArrowUpAZ /> : <ArrowDownAZ />}
              <span>{t("Название", "Name")}</span>
            </button>
            {kind === "projects" && (
              <div className="switch">
                <button
                  className="icon"
                  aria-pressed={grid}
                  title={t("Карточки", "Grid")}
                  onClick={() => changeView(true)}
                >
                  <LayoutGrid />
                </button>
                <button
                  className="icon"
                  aria-pressed={!grid}
                  title={t("Список", "List")}
                  onClick={() => changeView(false)}
                >
                  <List />
                </button>
              </div>
            )}
          </div>
          {!rows.length ? (
            <Empty icon={SearchX} title={t("Ничего не найдено", "No results")}>
              <button className="btn" onClick={() => setQ("")}>
                {t("Сбросить поиск", "Clear search")}
              </button>
            </Empty>
          ) : kind === "projects" && grid ? (
            <div className="projects-grid">
              {rows.map((v) => (
                <ProjectCard key={v.id} value={v as Project} />
              ))}
            </div>
          ) : (
            <div className="panel">
              <div className={"table-head resource-row " + kind}>
                {columns[kind].map((col) => (
                  <span key={col}>{col}</span>
                ))}
              </div>
              {rows.map((v) => (
                <ResourceRow kind={kind} key={v.id} value={v} />
              ))}
            </div>
          )}
          <Pages page={currentPage} more={(currentPage + 1) * 24 < filtered.length} set={setPage} />
        </>
      )}
    </>
  );
}

function Secret({ name, value }: { name: string; value: string }) {
  const [visible, toggle] = useState(false);
  const t = useT();
  return (
    <div>
      <dt>{name}</dt>
      <dd className="secret">
        <code>{visible ? value : "••••••••"}</code>
        <button
          className="icon"
          onClick={() => toggle(!visible)}
          title={visible ? t("Скрыть", "Hide") : t("Показать", "Reveal")}
        >
          {visible ? <EyeOff /> : <Eye />}
        </button>
      </dd>
    </div>
  );
}

function StorageData({ value }: { value: Storage }) {
  const t = useT();
  return (
    <dl className="properties">
      <div>
        <dt>{t("Модель эмбеддингов", "Embedding model")}</dt>
        <dd>{value.embeddingModel}</dd>
      </div>
      <div>
        <dt>{t("Размерность", "Dimensions")}</dt>
        <dd>{value.dimensions}</dd>
      </div>
      <div>
        <dt>{t("Метрика", "Distance metric")}</dt>
        <dd>{value.metric}</dd>
      </div>
    </dl>
  );
}

export function Details({ kind }: { kind: Kind }) {
  const { id } = useParams();
  const query = useRead<CatalogItem>("rag", "/" + kind + "/" + encodeURIComponent(id!));
  const t = useT();
  const labels = useLabels();
  const item = query.data;
  if (query.isLoading) return <Loading />;
  if (!item || query.error)
    return <ErrorNotice error={query.error ?? new Error()} retry={query.refetch} />;
  return (
    <>
      <Heading title={"provider" in item ? item.provider : nameOf(item)}>
        <CopyId id={id!} short={false} />
      </Heading>
      {"storage" in item ? (
        <div className="details-grid">
          <section>
            <h2>{labels.datasources.label}</h2>
            <div className="panel">
              {(item.dataSources ?? []).map((source) => (
                <ResourceRow key={source.id} kind="datasources" value={source} />
              ))}
              {!item.dataSources?.length && <p className="inset">{labels.datasources.empty}</p>}
            </div>
          </section>
          <section>
            <h2>{t("Хранилище", "Storage")}</h2>
            {item.storage?.id != null && (
              <div className="panel">
                <Link className="resource-link" to={"/storages/" + item.storage.id}>
                  <Database />
                  {item.storage.collection}
                  <ArrowUpRight />
                </Link>
                <StorageData value={item.storage} />
              </div>
            )}
          </section>
        </div>
      ) : "provider" in item ? (
        <div className="narrow stack">
          <dl className="properties panel">
            <div>
              <dt>{t("Формат", "Format")}</dt>
              <dd>{item.dataType}</dd>
            </div>
          </dl>
          <h2>
            <KeyRound size={17} />
            {t("Параметры подключения", "Connection credentials")}
          </h2>
          <dl className="properties panel">
            {Object.entries(item.credentials ?? {}).map(([k, v]) => (
              <Secret name={k} value={v} key={k} />
            ))}
            {!Object.keys(item.credentials ?? {}).length && (
              <p className="inset">{t("Параметры не заданы", "No credentials configured")}</p>
            )}
          </dl>
        </div>
      ) : (
        <div className="panel narrow">
          <StorageData value={item} />
        </div>
      )}
    </>
  );
}
