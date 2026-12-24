import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Fingerprint, LoaderCircle, Moon, Monitor, Sun } from "lucide-react";
import { Avatar, CopyId, ErrorNotice, Heading, Loading } from "../components/ui";
import { useT } from "../lib/locale";
import { useMe, useWrite, uuidPattern } from "../lib/api";
import type { Me, Preferences } from "../types";

const zoneList =
  (Intl as typeof Intl & { supportedValuesOf?: (key: string) => string[] }).supportedValuesOf?.(
    "timeZone",
  ) ?? [];
function PreferenceForm({ initial }: { initial: Preferences }) {
  const t = useT();
  const [options, set] = useState(initial);
  const client = useQueryClient();
  const write = useWrite<Preferences>("user", "/users/me/preferences", "PATCH", (prefs) => {
    client.setQueryData<Me>(["user", "/users/me"], (me) => me && { ...me, preferences: prefs });
    set(prefs);
  });
  const dirty =
    options.locale !== initial.locale ||
    options.timezone !== initial.timezone ||
    options.theme !== initial.theme;
  const themes = [
    { value: "system", icon: Monitor, label: t("Системная", "System") },
    { value: "light", icon: Sun, label: t("Светлая", "Light") },
    { value: "dark", icon: Moon, label: t("Тёмная", "Dark") },
  ] as const;
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        write.mutate(options);
      }}
    >
      <h2>{t("Интерфейс", "Interface")}</h2>
      <fieldset>
        <legend>{t("Тема", "Theme")}</legend>
        <div className="themes">
          {themes.map(({ value, icon: Icon, label }) => (
            <button
              type="button"
              key={value}
              className="btn"
              aria-pressed={options.theme === value}
              onClick={() => set({ ...options, theme: value })}
            >
              <Icon />
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <label>
        {t("Язык", "Language")}
        <select
          value={options.locale}
          onChange={(e) => set({ ...options, locale: e.target.value as Preferences["locale"] })}
        >
          <option value="auto">{t("Язык браузера", "Browser language")}</option>
          <option value="en">English</option>
          <option value="ru">Русский</option>
        </select>
      </label>
      <label>
        {t("Часовой пояс", "Time zone")}
        <select value={options.timezone} onChange={(e) => set({ ...options, timezone: e.target.value })}>
          <option value="auto">
            {t("Автоматически", "Automatic")} · {Intl.DateTimeFormat().resolvedOptions().timeZone}
          </option>
          {[...new Set(["UTC", ...zoneList, initial.timezone])]
            .filter((v) => v !== "auto")
            .map((zone) => (
              <option key={zone}>{zone}</option>
            ))}
        </select>
      </label>
      <ErrorNotice error={write.error} />
      <footer>
        {write.isSuccess && !dirty && (
          <span className="hints" role="status">
            <Check size={16} />
            {t("Сохранено", "Saved")}
          </span>
        )}
        <button className="btn primary" disabled={!dirty || write.isPending}>
          {write.isPending && <LoaderCircle className="spin" />}
          {t("Сохранить", "Save")}
        </button>
      </footer>
    </form>
  );
}

export function Settings() {
  const me = useMe();
  const t = useT();
  const data = me.data;
  const name =
    data?.profile?.display_name || data?.profile?.verified_email || t("Мой профиль", "My profile");
  return (
    <div className="narrow">
      <Heading title={t("Настройки", "Settings")} />
      {me.error ? (
        <ErrorNotice error={me.error} retry={me.refetch} />
      ) : !data ? (
        <Loading />
      ) : (
        <div className="stack">
          <div className="panel inset row-title account">
            <Avatar name={name} url={data.profile?.avatar_url} />
            <div className="grow">
              <h2>{name}</h2>
              {data.profile?.display_name && <p>{data.profile.verified_email}</p>}
              <CopyId id={data.principal_id} short={false} />
            </div>
          </div>
          {data.kind === "human" && (
            <PreferenceForm
              initial={data.preferences ?? { theme: "system", locale: "auto", timezone: "auto" }}
            />
          )}
        </div>
      )}
    </div>
  );
}

type Principal = {
  id: string;
  kind: string;
  identity_source: string;
  external_subject: string;
  enabled: boolean;
};

export function Principals() {
  const t = useT();
  const me = useMe();
  const [result, setResult] = useState<Principal>();
  const [id, setId] = useState("");
  const register = useWrite<Principal>("user", "/principals", "POST", (p) => {
    setResult(p);
    setId(p.id);
  });
  const status = useWrite<Principal>(
    "user",
    "/principals/" + encodeURIComponent(id),
    "PATCH",
    setResult,
  );
  const disabled = !id || me.data?.principal_id === id || status.isPending;
  if (me.isLoading) return <Loading />;
  if (me.error) return <ErrorNotice error={me.error} retry={me.refetch} />;
  if (!me.data?.platform_admin)
    return (
      <p>{t("Нужны права администратора платформы.", "Platform administrator access required.")}</p>
    );
  return (
    <div className="narrow">
      <Heading title={t("Субъекты доступа", "Principals")} />
      <div className="stack">
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const body = new FormData(e.currentTarget);
            register.mutate(Object.fromEntries(body));
          }}
        >
          <h2>{t("Предварительная регистрация", "Register principal")}</h2>
          <label>
            {t("Источник идентичности", "Identity source")}
            <input name="identity_source" maxLength={128} required />
          </label>
          <label>
            {t("Внешний идентификатор", "External subject")}
            <input name="external_subject" maxLength={512} required />
          </label>
          <label>
            {t("Тип", "Kind")}
            <select name="kind">
              <option value="human">{t("Пользователь", "Human")}</option>
              <option value="machine">{t("Сервисный аккаунт", "Machine")}</option>
            </select>
          </label>
          <ErrorNotice error={register.error} />
          <footer>
            <button className="btn primary" disabled={register.isPending}>
              <Fingerprint />
              {t("Зарегистрировать", "Register")}
            </button>
          </footer>
        </form>
        {result && (
          <div className="stack-tight panel inset" role="status">
            <strong>
              {result.identity_source} / {result.external_subject}
            </strong>
            <CopyId id={result.id} short={false} />
            <span>{result.enabled ? t("Активен", "Enabled") : t("Отключён", "Disabled")}</span>
          </div>
        )}
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const enabled = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "enable";
            const answer = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
            if (
              !disabled &&
              answer &&
              (enabled ||
                window.confirm(
                  t(
                    "Отключить доступ во всех организациях?",
                    "Disable access across all organizations?",
                  ),
                ))
            )
              status.mutate({ enabled });
          }}
        >
          <h2>{t("Глобальный доступ", "Global access")}</h2>
          <label>
            {t("ID субъекта доступа", "Principal ID")}
            <input
              required
              value={id}
              pattern={uuidPattern}
              onChange={(e) => {
                setId(e.target.value.trim());
                status.reset();
                setResult(undefined);
              }}
            />
          </label>
          <ErrorNotice error={status.error} />
          <footer>
            <button className="btn" value="enable" disabled={disabled}>
              {t("Включить", "Enable")}
            </button>
            <button className="btn danger" value="disable" disabled={disabled}>
              {t("Отключить", "Disable")}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
