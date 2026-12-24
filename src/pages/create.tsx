import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Database, Plus, Trash2 } from "lucide-react";
import { Dialog, ErrorNotice, Filter, Form, Heading, Loading } from "../components/ui";
import { SourceIcon } from "./catalog";
import { useT } from "../lib/locale";
import { matches, useCatalog, useLabels, type CatalogItem, type Kind } from "../lib/catalog";
import { useWrite } from "../lib/api";

interface InlineCreate {
  close: () => void;
  choose: (id: string) => void;
}
function useCreate(kind: Kind, inline?: InlineCreate) {
  const go = useNavigate();
  const write = useWrite<CatalogItem>("rag", "/" + kind, "POST", (created) => {
    if (inline) {
      if (created.id != null) inline.choose(String(created.id));
      inline.close();
    } else go("/" + kind + (created.id != null ? "/" + created.id : ""), { replace: true });
  });
  const action = useLabels()[kind].create;
  const t = useT();
  return {
    write,
    action: t("Создать", "Create"),
    title: action,
    close: inline?.close ?? (() => go("/" + kind)),
  };
}

export function NewProject() {
  const t = useT();
  const { title, ...form } = useCreate("projects");
  const [name, setName] = useState("");
  const [ids, setIds] = useState(new Set<string>());
  const [storageId, choose] = useState("");
  const [q, set] = useState("");
  const { datasources: sources, storages } = useCatalog();
  const [adding, add] = useState<"datasources" | "storages">();
  const labels = useLabels();
  const close = () => add(undefined);
  const available = (sources.data ?? []).filter((s) => s.id != null);
  const visible = available.filter((s) => matches(s, q));
  const selected = available.filter((s) => ids.has(String(s.id)));
  const storage = storages.data?.find((s) => s.id != null && String(s.id) === storageId);
  function submit() {
    if (!storage || ids.size !== selected.length) return;
    // rag-manager links by nested IDs. Do not echo stored secrets back to the server.
    form.write.mutate({
      name: name.trim(),
      storage,
      dataSources: selected.map(({ id, dataType, provider }) => ({
        id,
        dataType,
        provider,
        credentials: {},
      })),
    });
  }
  return (
    <div className="narrow">
      <Heading title={title} />
      <Form
        {...form}
        submit={submit}
        disabled={!name.trim() || !storage || ids.size !== selected.length}
      >
        <label>
          {t("Название проекта", "Project name")}
          <input autoFocus required value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <section className="stack-tight">
          <div className="row-split">
            <h3>
              {t("Источники", "Data sources")} <small>{selected.length}</small>
            </h3>
            <button className="inline-link" type="button" onClick={() => add("datasources")}>
              <Plus />
              {labels.datasources.create}
            </button>
          </div>
          {sources.isLoading ? (
            <Loading />
          ) : sources.error ? (
            <ErrorNotice error={sources.error} retry={sources.refetch} />
          ) : !available.length ? (
            <p>{t("Нет доступных источников", "No data sources available")}</p>
          ) : (
            <>
              {available.length > 5 && (
                <Filter
                  value={q}
                  change={set}
                  placeholder={t("Провайдер или формат", "Provider or format")}
                />
              )}
              <div className="pick panel">
                {visible.map((s) => (
                  <label key={s.id} className="pick-item">
                    <input
                      type="checkbox"
                      checked={ids.has(String(s.id))}
                      onChange={(e) => {
                        const next = new Set(ids);
                        if (e.target.checked) next.add(String(s.id));
                        else next.delete(String(s.id));
                        setIds(next);
                      }}
                    />
                    <SourceIcon source={s} />
                    <b>{s.provider}</b>
                    <span className="tag">{s.dataType.toUpperCase()}</span>
                    <code>#{s.id}</code>
                  </label>
                ))}
                {!visible.length && <p className="inset">{t("Ничего не найдено", "No results")}</p>}
              </div>
            </>
          )}
        </section>
        <section className="stack-tight">
          <div className="row-split">
            <label htmlFor="storage">{t("Хранилище", "Storage")}</label>
            <button className="inline-link" type="button" onClick={() => add("storages")}>
              <Plus />
              {labels.storages.create}
            </button>
          </div>
          {storages.error ? (
            <ErrorNotice error={storages.error} retry={storages.refetch} />
          ) : storages.isLoading ? (
            <Loading />
          ) : (
            <select id="storage" value={storageId} required onChange={(e) => choose(e.target.value)}>
              <option value="">{t("Выберите коллекцию", "Select collection")}</option>
              {storages.data
                ?.filter((s) => s.id != null)
                .map((s) => (
                  <option value={s.id} key={s.id}>
                    {s.collection} · {s.embeddingModel} · #{s.id}
                  </option>
                ))}
            </select>
          )}
          {storage && (
            <p className="hints">
              <Database size={15} />
              {storage.embeddingModel} · {storage.dimensions} · {storage.metric}
            </p>
          )}
        </section>
      </Form>
      {adding && (
        <Dialog title={labels[adding].create} close={close}>
          {adding === "datasources" ? (
            <NewSource
              inline={{
                close,
                choose: (id) => {
                  setIds(new Set(ids).add(id));
                  set("");
                },
              }}
            />
          ) : (
            <NewStorage inline={{ close, choose }} />
          )}
        </Dialog>
      )}
    </div>
  );
}

export function NewSource({ inline }: { inline?: InlineCreate }) {
  const t = useT();
  const { title, ...form } = useCreate("datasources", inline);
  const [provider, setProvider] = useState("");
  const [dataType, setType] = useState("");
  const nextKey = useRef(0);
  const [fields, setFields] = useState<{ id: number; key: string; value: string }[]>([]);
  const invalid =
    fields.some((f) => !f.key.trim()) || new Set(fields.map((f) => f.key.trim())).size !== fields.length;
  function submit() {
    form.write.mutate({
      provider: provider.trim(),
      dataType: dataType.trim(),
      credentials: Object.fromEntries(fields.map((f) => [f.key.trim(), f.value])),
    });
  }
  return (
    <div className="narrow">
      {!inline && <Heading title={title} />}
      <Form {...form} submit={submit} disabled={invalid || !provider.trim() || !dataType.trim()}>
        <div className="pair">
          <label>
            {t("Провайдер", "Provider")}
            <input
              autoFocus
              required
              list="providers"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              placeholder="s3"
            />
          </label>
          <datalist id="providers">
            <option>s3</option>
            <option>confluence</option>
            <option>gdrive</option>
          </datalist>
          <label>
            {t("Формат", "Format")}
            <input
              required
              list="formats"
              value={dataType}
              onChange={(e) => setType(e.target.value)}
              placeholder="html"
            />
          </label>
          <datalist id="formats">
            {["html", "markdown", "txt", "pdf"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </datalist>
        </div>
        <section className="stack-tight">
          <div className="row-split">
            <h3>{t("Параметры подключения", "Connection credentials")}</h3>
            <button
              type="button"
              className="inline-link"
              onClick={() => setFields([...fields, { id: nextKey.current++, key: "", value: "" }])}
            >
              <Plus />
              {t("Добавить поле", "Add field")}
            </button>
          </div>
          {fields.map((field, index) => {
            const update = (change: Partial<typeof field>) =>
              setFields(fields.map((f, i) => (i === index ? { ...f, ...change } : f)));
            return (
              <div key={field.id} className="credential">
                <label>
                  {t("Ключ", "Key")}
                  <input
                    required
                    value={field.key}
                    onChange={(e) => update({ key: e.target.value })}
                    placeholder="accessKey"
                    autoComplete="off"
                  />
                </label>
                <label>
                  {t("Значение", "Value")}
                  <input
                    type="password"
                    value={field.value}
                    onChange={(e) => update({ value: e.target.value })}
                    autoComplete="new-password"
                  />
                </label>
                <button
                  type="button"
                  className="icon warning"
                  title={t("Удалить поле", "Remove field")}
                  onClick={() => setFields(fields.filter((f) => f.id !== field.id))}
                >
                  <Trash2 />
                </button>
              </div>
            );
          })}
          {invalid && (
            <p>{t("Укажите уникальный ключ для каждого поля.", "Give each field a unique key.")}</p>
          )}
        </section>
      </Form>
    </div>
  );
}

export function NewStorage({ inline }: { inline?: InlineCreate }) {
  const t = useT();
  const { title, ...form } = useCreate("storages", inline);
  const [values, set] = useState({ collection: "", embeddingModel: "", dimensions: "", metric: "" });
  const input = (key: keyof typeof values) => ({
    value: values[key],
    required: true,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set({ ...values, [key]: e.target.value }),
  });
  return (
    <div className="narrow">
      {!inline && <Heading title={title} />}
      <Form
        {...form}
        disabled={Object.values(values).some((v) => !v.trim())}
        submit={() =>
          form.write.mutate(Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()])))
        }
      >
        <label>
          {t("Коллекция", "Collection")}
          <input autoFocus {...input("collection")} />
        </label>
        <label>
          {t("Модель эмбеддингов", "Embedding model")}
          <input {...input("embeddingModel")} placeholder="nomic-embed-text" />
        </label>
        <div className="pair">
          <label>
            {t("Размерность", "Dimensions")}
            <input {...input("dimensions")} type="number" min="1" step="1" placeholder="768" />
          </label>
          <label>
            {t("Метрика", "Distance metric")}
            <input {...input("metric")} placeholder="cosine" list="metrics" />
          </label>
          <datalist id="metrics">
            {["cosine", "dot", "euclid", "manhattan"].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </datalist>
        </div>
      </Form>
    </div>
  );
}
