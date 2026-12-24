import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { KeyRound, Mail, Pause, Play, Plus, SearchX, Trash2, Users, X } from "lucide-react";
import { Avatar, CopyId, Dialog, Empty, ErrorNotice, Form, Loading, Pages } from "../components/ui";
import { request, useRead, useWrite, useCards, uuidPattern } from "../lib/api";
import { useT } from "../lib/locale";
import type { Card, Member } from "../types";
import { ChangeBinding } from "./roles";

function NewMember({ path, close }: { path: string; close: () => void }) {
  const t = useT();
  const [id, set] = useState("");
  const write = useWrite("access", path + "/members", "POST", close);
  return (
    <Dialog title={t("Добавить участника", "Add member")} close={close}>
      <Form
        write={write}
        close={close}
        action={t("Добавить", "Add")}
        submit={() => write.mutate({ principal_id: id.trim() })}
      >
        <label>
          {t("ID субъекта доступа", "Principal ID")}
          <input
            pattern={uuidPattern}
            placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            value={id}
            onChange={(e) => set(e.target.value.trim())}
            required
          />
        </label>
        <p>
          {t(
            "Пользователь может скопировать свой ID в настройках. Права назначаются отдельно.",
            "Users can copy their ID from Settings. Assign roles separately.",
          )}
        </p>
      </Form>
    </Dialog>
  );
}

type Action = { action: "status" | "remove" | "assign"; member: Member; name?: string };
function MemberAction({ path, change, close }: { path: string; change: Action; close: () => void }) {
  const t = useT();
  const { member, name, action } = change;
  const remove = action === "remove";
  const write = useWrite(
    "access",
    path + "/members/" + member.principal_id,
    remove ? "DELETE" : "PATCH",
    close,
  );
  const title = remove
    ? t("Удалить участника", "Remove member")
    : member.enabled
      ? t("Приостановить членство", "Suspend membership")
      : t("Возобновить членство", "Resume membership");
  if (action === "assign")
    return <ChangeBinding path={path} principal={member.principal_id} close={close} />;
  return (
    <Dialog title={title} close={close}>
      <Form
        write={write}
        close={close}
        danger={remove || member.enabled}
        action={title}
        submit={() => write.mutate(remove ? undefined : { enabled: !member.enabled })}
      >
        <div>
          {name && <strong>{name}</strong>} <CopyId id={member.principal_id} short={false} />
        </div>
        <p>
          {remove
            ? t(
                "Все назначения этого участника в организации будут удалены.",
                "All role assignments for this member in this organization will be removed.",
              )
            : member.enabled
              ? t(
                  "Доступ будет приостановлен только в этой организации. Назначения сохранятся.",
                  "Access will be suspended only in this organization. Assignments will be retained.",
                )
              : t(
                  "Сохранённые назначения снова вступят в силу.",
                  "Existing role assignments will take effect again.",
                )}
        </p>
      </Form>
    </Dialog>
  );
}

const pageSize = 25;
export function Members({ path }: { path: string }) {
  const t = useT();
  const [page, setPage] = useState(0);
  const [adding, add] = useState(false);
  const [change, select] = useState<Action>();
  const [email, setEmail] = useState("");
  const search = useMutation({
    mutationFn: (value: string) =>
      request<Card[]>("user", path + "/users/search", "POST", { email: value }),
  });
  const searching = !search.isIdle;
  const list = useRead<Member[]>(
    "access",
    path + "/members?limit=" + (pageSize + 1) + "&offset=" + page * pageSize,
    !searching,
  );
  const rows = (list.data ?? []).slice(0, pageSize);
  const ids = rows.filter((m) => m.enabled).map((m) => m.principal_id);
  const cards = useCards(path, searching ? [] : ids);
  const visible = searching
    ? (search.data ?? []).map((c) => ({
        principal_id: c.principal_id,
        enabled: true,
        organization_id: path.split("/")[2],
      }))
    : rows;
  const profiles = searching ? search.data : cards;
  const error = searching ? search.error : list.error;
  function clearSearch() {
    setEmail("");
    search.reset();
  }
  function refresh() {
    select(undefined);
    clearSearch();
    setPage(0);
  }
  return (
    <>
      <div className="toolbar">
        <form
          className="email-search"
          onSubmit={(e) => {
            e.preventDefault();
            search.mutate(email.trim());
          }}
        >
          <div className="filter">
            <Mail size={16} />
            <input
              type="email"
              required
              maxLength={254}
              aria-label="Email"
              placeholder={t("Точный email участника", "Exact member email")}
              value={email}
              onChange={(e) => {
                search.reset();
                setEmail(e.target.value);
              }}
            />
            {email && (
              <button
                type="button"
                className="icon"
                title={t("Очистить", "Clear")}
                onClick={clearSearch}
              >
                <X />
              </button>
            )}
          </div>
          <button className="btn" disabled={search.isPending || !email.trim()}>
            {t("Найти", "Search")}
          </button>
        </form>
        <button className="btn primary" onClick={() => add(true)}>
          <Plus />
          {t("Добавить участника", "Add member")}
        </button>
      </div>
      {error ? (
        <ErrorNotice
          error={error}
          retry={searching ? () => search.mutate(email.trim()) : list.refetch}
        />
      ) : (searching ? search.isPending : list.isLoading) ? (
        <Loading />
      ) : !visible.length ? (
        <Empty
          icon={searching ? SearchX : Users}
          title={
            searching ? t("Участник не найден", "Member not found") : t("Нет участников", "No members")
          }
        >
          {searching && (
            <button className="btn" onClick={clearSearch}>
              {t("Все участники", "All members")}
            </button>
          )}
        </Empty>
      ) : (
        <div className="panel">
          {visible.map((member) => {
            const id = member.principal_id;
            const card = profiles?.find((c) => c.principal_id === id);
            const name = card?.display_name;
            return (
              <div className="member-row" key={id}>
                <Avatar name={name || id} url={card?.avatar_url} />
                <div className="grow">
                  {name && <strong className="ell">{name}</strong>}
                  <CopyId id={id} short={!!name} />
                </div>
                <span className={"state " + (member.enabled ? "enabled" : "")}>
                  {member.enabled ? t("Активно", "Active") : t("Приостановлено", "Suspended")}
                </span>
                <div className="actions">
                  {member.enabled && (
                    <button
                      className="icon"
                      title={t("Назначить роль", "Assign role")}
                      onClick={() => select({ action: "assign", member, name })}
                    >
                      <KeyRound />
                    </button>
                  )}
                  <button
                    className="icon"
                    title={
                      member.enabled
                        ? t("Приостановить членство", "Suspend membership")
                        : t("Возобновить членство", "Resume membership")
                    }
                    onClick={() => select({ action: "status", member, name })}
                  >
                    {member.enabled ? <Pause /> : <Play />}
                  </button>
                  <button
                    className="icon warning"
                    title={t("Удалить участника", "Remove member")}
                    onClick={() => select({ action: "remove", member, name })}
                  >
                    <Trash2 />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {!searching && <Pages page={page} set={setPage} more={(list.data?.length ?? 0) > pageSize} />}
      {adding && (
        <NewMember
          path={path}
          close={() => {
            add(false);
            clearSearch();
            setPage(0);
          }}
        />
      )}
      {change && <MemberAction change={change} path={path} close={refresh} />}
    </>
  );
}
