import { useEffect, useId, useRef, useState, type ReactNode, type FormEvent } from "react";
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  LoaderCircle,
  RefreshCw,
  Search,
  X,
  type LucideIcon,
} from "lucide-react";
import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { useT } from "../lib/locale";
import { RequestError } from "../lib/api";

export function Heading({
  title,
  children,
  refresh = false,
}: {
  title: string;
  children?: ReactNode;
  refresh?: boolean;
}) {
  const t = useT();
  const client = useQueryClient();
  const fetching = useIsFetching() > 0;
  useEffect(() => {
    document.title = title + " · Thragg";
  }, [title]);
  return (
    <div className="heading">
      <div className="title-line">
        <h1>{title}</h1>
        {refresh && (
          <button
            title={t("Обновить", "Refresh")}
            className="icon"
            onClick={() => client.invalidateQueries()}
            disabled={fetching}
          >
            <RefreshCw className={fetching ? "spin" : ""} />
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

export function ErrorNotice({ error, retry }: { error: unknown; retry?: () => void }) {
  const t = useT();
  if (!error) return null;
  const messages: Record<number, string> = {
    400: t("Проверьте введённые данные.", "Check the form values."),
    401: t("Сессия истекла. Обновите страницу, чтобы войти.", "Session expired. Reload to sign in."),
    403: t("Нет прав на это действие.", "You do not have permission to do this."),
    404: t("Запись не найдена.", "Record not found."),
    409: t(
      "Изменение невозможно. Проверьте дубликаты и действующие назначения.",
      "Change conflicts with existing records or assignments.",
    ),
  };
  const status = error instanceof RequestError ? error.status : 0;
  return (
    <div className="notice" role="alert">
      <AlertCircle size={17} />
      <span>{messages[status] ?? t("Не удалось получить ответ сервиса.", "Service unavailable.")}</span>
      {status === 401 ? (
        <button onClick={() => location.reload()} type="button">
          {t("Войти", "Sign in")}
        </button>
      ) : (
        retry && (
          <button type="button" onClick={retry}>
            {t("Повторить", "Retry")}
          </button>
        )
      )}
    </div>
  );
}

export function Loading() {
  const t = useT();
  return (
    <div className="loading" role="status">
      <LoaderCircle size={18} className="spin" />
      {t("Загрузка…", "Loading…")}
    </div>
  );
}
export function Empty({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty">
      <Icon size={26} />
      <h3>{title}</h3>
      {children}
    </div>
  );
}
export function Filter({
  value,
  change,
  placeholder,
}: {
  value: string;
  change: (q: string) => void;
  placeholder: string;
}) {
  const t = useT();
  return (
    <div className="filter">
      <Search size={16} />
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
      {value && (
        <button type="button" className="icon" title={t("Очистить", "Clear")} onClick={() => change("")}>
          <X />
        </button>
      )}
    </div>
  );
}

export function CopyId({ id, short = true }: { id: string; short?: boolean }) {
  const [copied, set] = useState(false);
  const t = useT();
  const hint = copied ? t("Скопировано", "Copied") : t("Скопировать ID", "Copy ID");
  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => set(false), 1500);
      return () => clearTimeout(timer);
    }
  }, [copied]);
  return (
    <button
      className="copy"
      type="button"
      title={hint + " · " + id}
      aria-label={hint + " " + id}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(id);
          set(true);
        } catch {
          window.prompt(hint, id);
        }
      }}
    >
      <code>{short ? id.slice(0, 8) : id}</code>
      {copied ? <Check /> : <Copy />}
    </button>
  );
}

export function Avatar({ name, url }: { name: string; url?: string }) {
  const [failed, set] = useState("");
  if (url && url !== failed && /^https:\/\//i.test(url))
    return (
      <img
        className="avatar"
        src={url}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => set(url)}
        alt=""
      />
    );
  const parts = name.trim().split(/\s+/);
  return (
    <span className="avatar" aria-hidden="true">
      {parts.length > 1
        ? parts
            .slice(0, 2)
            .map((s) => s[0])
            .join("")
        : name.slice(0, 2)}
    </span>
  );
}
export function Pages({ page, set, more }: { page: number; set: (p: number) => void; more: boolean }) {
  const t = useT();
  if (page === 0 && !more) return null;
  return (
    <div className="pagination">
      <button
        type="button"
        className="icon"
        disabled={!page}
        onClick={() => set(page - 1)}
        aria-label={t("Назад", "Previous")}
      >
        <ChevronLeft />
      </button>
      {t("Страница", "Page")} {page + 1}
      <button
        type="button"
        className="icon"
        disabled={!more}
        onClick={() => set(page + 1)}
        aria-label={t("Вперёд", "Next")}
      >
        <ChevronRight />
      </button>
    </div>
  );
}
export function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const t = useT();
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    d.querySelector<HTMLElement>('input:not([type="checkbox"]),select')?.focus();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={heading}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <h2 id={heading}>{title}</h2>
        <button type="button" className="icon" title={t("Закрыть", "Close")} onClick={close}>
          <X />
        </button>
      </header>
      {children}
    </dialog>
  );
}

type Write = { isPending: boolean; error: unknown };
export function Form({
  children,
  submit,
  close,
  action,
  write,
  danger,
  disabled,
}: {
  children: ReactNode;
  submit: () => void;
  close: () => void;
  action: string;
  write: Write;
  danger?: boolean;
  disabled?: boolean;
}) {
  const t = useT();
  function save(e: FormEvent) {
    e.preventDefault();
    if (!disabled && !write.isPending) submit();
  }
  return (
    <form onSubmit={save} className="stack">
      {children}
      <ErrorNotice error={write.error} />
      <footer>
        <button disabled={write.isPending} className="btn" type="button" onClick={close}>
          {t("Отмена", "Cancel")}
        </button>
        <button
          className={"btn " + (danger ? "danger" : "primary")}
          disabled={disabled || write.isPending}
        >
          {write.isPending && <LoaderCircle className="spin" />}
          {action}
        </button>
      </footer>
    </form>
  );
}
