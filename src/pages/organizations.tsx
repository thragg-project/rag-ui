import { useState } from "react";
import { Link, NavLink, useNavigate, useParams } from "react-router-dom";
import {
  Building2,
  ChevronRight,
  KeyRound,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { CopyId, Dialog, Empty, ErrorNotice, Form, Heading, Loading } from "../components/ui";
import { useOrgs, useRead, useWrite } from "../lib/api";
import { useT } from "../lib/locale";
import type { Org } from "../types";
import { Tile } from "./catalog";
import { Members } from "./members";
import { Roles, Bindings } from "./roles";

function EditOrganization({ org, close }: { org?: Org; close: () => void }) {
  const t = useT();
  const go = useNavigate();
  const [name, set] = useState(org?.name ?? "");
  const write = useWrite<Org>(
    "access",
    org ? "/organizations/" + org.id : "/organizations",
    org ? "PATCH" : "POST",
    (data) => {
      close();
      if (!org) go("/organizations/" + data.id);
    },
  );
  return (
    <Dialog
      title={
        org
          ? t("Переименовать организацию", "Rename organization")
          : t("Новая организация", "New organization")
      }
      close={close}
    >
      <Form
        write={write}
        close={close}
        action={org ? t("Сохранить", "Save") : t("Создать", "Create")}
        disabled={!name.trim() || name.trim() === org?.name}
        submit={() => write.mutate({ name: name.trim() })}
      >
        <label>
          {t("Название", "Name")}
          <input maxLength={128} required value={name} onChange={(e) => set(e.target.value)} />
        </label>
      </Form>
    </Dialog>
  );
}
function DeleteOrganization({ org, close }: { org: Org; close: () => void }) {
  const t = useT();
  const go = useNavigate();
  const [name, set] = useState("");
  const write = useWrite("access", "/organizations/" + org.id, "DELETE", () =>
    go("/organizations", { replace: true }),
  );
  return (
    <Dialog title={t("Удалить организацию?", "Delete organization?")} close={close}>
      <Form
        danger
        write={write}
        close={close}
        action={t("Удалить", "Delete")}
        disabled={name !== org.name}
        submit={() => write.mutate(undefined)}
      >
        <p>
          {t(
            "Участники потеряют доступ. Роли и назначения организации будут удалены.",
            "Members will lose access. Organization roles and assignments will be deleted.",
          )}
        </p>
        <label>
          {t("Введите название для подтверждения", "Type the name to confirm")}
          <b>{org.name}</b>
          <input required value={name} onChange={(e) => set(e.target.value)} />
        </label>
      </Form>
    </Dialog>
  );
}

export function Organizations() {
  const t = useT();
  const query = useOrgs();
  const [open, set] = useState(false);
  const title = t("Организации", "Organizations");
  return (
    <>
      <Heading title={title} refresh>
        <button className="btn primary" onClick={() => set(true)}>
          <Plus />
          {t("Новая организация", "New organization")}
        </button>
      </Heading>
      {query.error ? (
        <ErrorNotice error={query.error} retry={query.refetch} />
      ) : query.isLoading ? (
        <Loading />
      ) : query.data?.length ? (
        <div className="panel">
          {query.data.map((org) => (
            <Link key={org.id} to={"/organizations/" + org.id} className="org-link">
              <Tile icon={Building2} name={org.name} />
              <strong className="ell">{org.name}</strong>
              <code>{org.id.slice(0, 8)}</code>
              <ChevronRight size={16} />
            </Link>
          ))}
        </div>
      ) : (
        <Empty icon={Building2} title={t("Нет доступных организаций", "No organizations available")} />
      )}
      {open && <EditOrganization close={() => set(false)} />}
    </>
  );
}

export function Organization() {
  const t = useT();
  const { orgId: id, tab = "members" } = useParams();
  const path = "/organizations/" + encodeURIComponent(id!);
  const query = useRead<Org>("access", path);
  const org = query.data;
  const [mode, set] = useState<"rename" | "remove">();
  const close = () => set(undefined);
  if (query.error) return <ErrorNotice error={query.error} retry={query.refetch} />;
  if (!org) return <Loading />;
  return (
    <>
      <Heading title={org.name} refresh>
        <div className="actions">
          <CopyId id={org.id} />
          <button className="icon" title={t("Переименовать", "Rename")} onClick={() => set("rename")}>
            <Pencil />
          </button>
          <button
            className="icon warning"
            title={t("Удалить организацию", "Delete organization")}
            onClick={() => set("remove")}
          >
            <Trash2 />
          </button>
        </div>
      </Heading>
      <nav className="tabs">
        <NavLink to={path} end>
          <Users />
          {t("Участники", "Members")}
        </NavLink>
        <NavLink to={path + "/roles"}>
          <ShieldCheck />
          {t("Роли", "Roles")}
        </NavLink>
        <NavLink to={path + "/bindings"}>
          <KeyRound />
          {t("Назначения", "Assignments")}
        </NavLink>
      </nav>
      {tab === "roles" ? (
        <Roles path={path} />
      ) : tab === "bindings" ? (
        <Bindings path={path} />
      ) : (
        <Members path={path} />
      )}
      {mode === "rename" && <EditOrganization org={org} close={close} />}
      {mode === "remove" && <DeleteOrganization org={org} close={close} />}
    </>
  );
}
