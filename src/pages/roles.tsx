import { useState } from "react";
import { ChevronRight, KeyRound, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import type { Binding, Permission, Role } from "../types";
import { useRead, useWrite, useCards, uuidPattern } from "../lib/api";
import { useT } from "../lib/locale";
import { CopyId, Dialog, Empty, ErrorNotice, Filter, Form, Loading, Pages } from "../components/ui";
import { Tile } from "./catalog";

interface EditorProps {
  path: string;
  close: () => void;
}
const roleType = (role: Role) => role.permissions[0]?.split(".")[0];

function EditRole({ path, role, remove, close }: EditorProps & { role?: Role; remove?: boolean }) {
  const t = useT();
  const [name, setName] = useState(role?.name ?? "");
  const [selected, choose] = useState(role?.permissions ?? []);
  const [kind, setKind] = useState(role ? roleType(role) : "organization");
  const catalog = useRead<Permission[]>("access", "/permissions", !remove);
  const write = useWrite(
    "access",
    path + "/roles" + (role ? "/" + role.id : ""),
    remove ? "DELETE" : role ? "PUT" : "POST",
    close,
  );
  if (remove)
    return (
      <Dialog title={t("Удалить роль?", "Delete role?")} close={close}>
        <Form
          write={write}
          close={close}
          action={t("Удалить", "Delete")}
          danger
          submit={() => write.mutate(undefined)}
        >
          <p>
            {t("Роль", "Role")} <strong>{name}</strong>
          </p>
        </Form>
      </Dialog>
    );
  const codes = (catalog.data ?? []).filter((p) => p.code !== "organization.owner");
  const kinds = [...new Set(codes.map((p) => p.resource_type))];
  return (
    <Dialog title={role ? t("Изменить роль", "Edit role") : t("Новая роль", "New role")} close={close}>
      <Form
        write={write}
        close={close}
        action={role ? t("Сохранить", "Save") : t("Создать", "Create")}
        disabled={!name.trim() || !selected.length || !!catalog.error || !catalog.data}
        submit={() => write.mutate({ name: name.trim(), permissions: selected })}
      >
        <label>
          {t("Название", "Name")}
          <input maxLength={128} required value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          {t("Тип ресурса", "Resource type")}
          <select
            disabled={!!role}
            value={kind}
            onChange={(e) => {
              setKind(e.target.value);
              choose([]);
            }}
          >
            {kinds.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        {catalog.error ? (
          <ErrorNotice error={catalog.error} retry={catalog.refetch} />
        ) : catalog.isLoading ? (
          <Loading />
        ) : (
          <section className="stack-tight">
            <h3>
              {t("Разрешения", "Permissions")} <small>{selected.length} / 32</small>
            </h3>
            <div className="pick panel">
              {codes
                .filter((p) => p.resource_type === kind)
                .map(({ code }) => (
                  <label className="pick-item" key={code}>
                    <input
                      type="checkbox"
                      disabled={!selected.includes(code) && selected.length >= 32}
                      checked={selected.includes(code)}
                      onChange={(e) =>
                        choose(
                          e.target.checked ? [...selected, code] : selected.filter((c) => c !== code),
                        )
                      }
                    />
                    <code>{code}</code>
                  </label>
                ))}
            </div>
          </section>
        )}
      </Form>
    </Dialog>
  );
}

export function Roles({ path }: { path: string }) {
  const t = useT();
  const query = useRead<Role[]>("access", path + "/roles");
  const [q, set] = useState("");
  const [edit, open] = useState<{ role?: Role; remove?: boolean }>();
  const roles = (query.data ?? []).filter((r) =>
    [r.name, ...r.permissions].join(" ").toLocaleLowerCase().includes(q.trim().toLocaleLowerCase()),
  );
  return (
    <>
      <div className="toolbar">
        <Filter value={q} change={set} placeholder={t("Роль или разрешение", "Role or permission")} />
        <button className="btn primary" onClick={() => open({})}>
          <Plus />
          {t("Новая роль", "New role")}
        </button>
      </div>
      {query.error ? (
        <ErrorNotice error={query.error} retry={query.refetch} />
      ) : query.isLoading ? (
        <Loading />
      ) : !roles.length ? (
        <Empty icon={ShieldCheck} title={t("Роли не найдены", "No roles found")} />
      ) : (
        <div className="panel">
          {roles.map((role) => (
            <details key={role.id}>
              <summary>
                <ChevronRight size={16} />
                <Tile name={roleType(role)} icon={ShieldCheck} />
                <strong className="ell grow">{role.name}</strong>
                {role.system_role && <span className="tag">{t("Системная", "System")}</span>}
                <span className="muted">
                  {t("Разрешения", "Permissions")} · {role.permissions.length}
                </span>
              </summary>
              <div className="permissions">
                <div className="row-split">
                  <CopyId id={role.id} />
                  {!role.system_role && (
                    <div className="actions">
                      <button className="btn" onClick={() => open({ role })}>
                        <Pencil />
                        {t("Изменить", "Edit")}
                      </button>
                      <button
                        className="icon warning"
                        title={t("Удалить роль", "Delete role")}
                        onClick={() => open({ role, remove: true })}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  )}
                </div>
                <div className="pills">
                  {role.permissions.map((code) => (
                    <code className="tag" key={code}>
                      {code}
                    </code>
                  ))}
                </div>
              </div>
            </details>
          ))}
        </div>
      )}
      {edit && <EditRole path={path} {...edit} close={() => open(undefined)} />}
    </>
  );
}

type BindingProps = EditorProps & { binding?: Binding; principal?: string; remove?: boolean };
export function ChangeBinding({ path, close, binding, principal, remove }: BindingProps) {
  const t = useT();
  const roles = useRead<Role[]>("access", path + "/roles");
  const [id, set] = useState(principal ?? binding?.principal_id ?? "");
  const [role, choose] = useState(binding?.role_id ?? "");
  const orgRoles = (roles.data ?? []).filter((r) => roleType(r) === "organization");
  const selected = orgRoles.find((r) => r.id === role);
  const write = useWrite(
    "access",
    path + "/bindings" + (binding ? "/" + binding.id : ""),
    remove ? "DELETE" : binding ? "PUT" : "POST",
    close,
  );
  if (remove)
    return (
      <Dialog title={t("Отозвать роль?", "Revoke role?")} close={close}>
        <Form
          write={write}
          close={close}
          action={t("Отозвать", "Revoke")}
          danger
          submit={() => write.mutate(undefined)}
        >
          <strong>{selected?.name || role}</strong>
          <CopyId id={id} short={false} />
        </Form>
      </Dialog>
    );
  function submit() {
    write.mutate(
      binding
        ? { role_id: role }
        : {
            role_id: role,
            principal_id: id,
            resource_type: "organization",
            resource_id: path.split("/")[2],
          },
    );
  }
  const title = binding
    ? t("Изменить назначение", "Change assignment")
    : t("Назначить роль", "Assign role");
  return (
    <Dialog title={title} close={close}>
      <Form
        write={write}
        close={close}
        submit={submit}
        disabled={!id || !selected || binding?.role_id === role}
        action={binding ? t("Сохранить", "Save") : t("Назначить", "Assign")}
      >
        {principal || binding ? (
          <CopyId id={id} short={false} />
        ) : (
          <label>
            {t("ID участника", "Member ID")}
            <input
              required
              value={id}
              onChange={(e) => set(e.target.value.trim())}
              pattern={uuidPattern}
            />
          </label>
        )}
        {roles.error ? (
          <ErrorNotice error={roles.error} retry={roles.refetch} />
        ) : roles.isLoading ? (
          <Loading />
        ) : (
          <label>
            {t("Роль в организации", "Organization role")}
            <select value={role} required onChange={(e) => choose(e.target.value)}>
              <option value="">{t("Выберите роль", "Select role")}</option>
              {orgRoles.map((r) => (
                <option value={r.id} key={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {selected && (
          <div className="pills">
            {selected.permissions.map((p) => (
              <code className="tag" key={p}>
                {p}
              </code>
            ))}
          </div>
        )}
      </Form>
    </Dialog>
  );
}

export function Bindings({ path }: { path: string }) {
  const t = useT();
  const query = useRead<Binding[]>("access", path + "/bindings");
  const roles = useRead<Role[]>("access", path + "/roles");
  const [filter, set] = useState("");
  const [edit, open] = useState<{ binding?: Binding; remove?: boolean }>();
  const roleName = (b: Binding) => roles.data?.find((r) => r.id === b.role_id)?.name || b.role_id;
  const items = (query.data ?? []).filter((b) =>
    [b.principal_id, b.resource_id, b.resource_type, roleName(b)]
      .join(" ")
      .toLocaleLowerCase()
      .includes(filter.trim().toLocaleLowerCase()),
  );
  const [page, setPage] = useState(0);
  const current = Math.min(page, Math.max(0, Math.ceil(items.length / 25) - 1));
  const rows = items.slice(current * 25, current * 25 + 25);
  const cards = useCards(path, [...new Set(rows.map((row) => row.principal_id))]);
  return (
    <>
      <div className="toolbar">
        <Filter
          value={filter}
          change={(value) => {
            set(value);
            setPage(0);
          }}
          placeholder={t("Роль, ресурс или ID", "Role, resource or ID")}
        />
        <button className="btn primary" onClick={() => open({})}>
          <Plus />
          {t("Назначить роль", "Assign role")}
        </button>
      </div>
      {query.error ? (
        <ErrorNotice error={query.error} retry={query.refetch} />
      ) : query.isLoading ? (
        <Loading />
      ) : !items.length ? (
        <Empty title={t("Назначения не найдены", "No assignments found")} icon={KeyRound} />
      ) : (
        <div className="panel">
          <div className="binding table-head">
            <span>{t("Участник", "Member")}</span>
            <span>{t("Роль", "Role")}</span>
            <span>{t("Ресурс", "Resource")}</span>
          </div>
          {rows.map((b) => (
            <div key={b.id} className="binding">
              <div>
                <strong className="ell">
                  {cards?.find((c) => c.principal_id === b.principal_id)?.display_name}
                </strong>
                <CopyId id={b.principal_id} />
              </div>
              <strong className="ell" title={roleName(b)}>
                {roleName(b)}
              </strong>
              <span className="ell">
                {b.resource_type === "organization"
                  ? t("Организация", "Organization")
                  : b.resource_type + " / " + b.resource_id}
              </span>
              {b.resource_type === "organization" && (
                <div className="actions">
                  <button
                    className="icon"
                    onClick={() => open({ binding: b })}
                    title={t("Изменить назначение", "Change assignment")}
                  >
                    <Pencil />
                  </button>
                  <button
                    className="icon warning"
                    onClick={() => open({ binding: b, remove: true })}
                    title={t("Отозвать роль", "Revoke role")}
                  >
                    <Trash2 />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <Pages page={current} more={(current + 1) * 25 < items.length} set={setPage} />
      {edit && <ChangeBinding path={path} {...edit} close={() => open(undefined)} />}
    </>
  );
}
