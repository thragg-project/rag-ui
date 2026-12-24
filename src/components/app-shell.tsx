import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  Building2,
  ArrowLeft,
  Fingerprint,
  Menu,
  PanelLeft,
  Search,
  Settings2,
  UserRound,
  X,
} from "lucide-react";
import { useMe, useOrgs } from "../lib/api";
import { kinds, matches, nameOf, useCatalog, useLabels } from "../lib/catalog";
import { useT } from "../lib/locale";
import { Avatar, Dialog, Filter } from "./ui";

function Finder({ close }: { close: () => void }) {
  const t = useT();
  const [q, set] = useState("");
  const catalogs = useCatalog();
  const labels = useLabels();
  const orgs = useOrgs();
  const groups = [
    ...kinds.map((k) => ({
      title: labels[k].label,
      rows: (catalogs[k].data ?? [])
        .filter((row) => row.id != null && matches(row, q))
        .map((row) => ({ href: "/" + k + "/" + row.id, title: nameOf(row), id: "#" + row.id })),
    })),
    {
      title: t("Организации", "Organizations"),
      rows: (orgs.data ?? [])
        .filter((org) => org.name.toLocaleLowerCase().includes(q.trim().toLocaleLowerCase()))
        .map((org) => ({ href: "/organizations/" + org.id, title: org.name, id: org.id.slice(0, 8) })),
    },
  ];
  return (
    <Dialog title={t("Поиск в консоли", "Search console")} close={close}>
      <Filter
        value={q}
        change={set}
        placeholder={t("Проект, источник, хранилище…", "Project, source, storage…")}
      />
      <div className="finder">
        {groups.every((group) => !group.rows.length) && <p>{t("Нет совпадений", "No results")}</p>}
        {groups
          .filter((group) => group.rows.length)
          .map((group) => (
            <section key={group.title}>
              <h3>{group.title}</h3>
              {group.rows.slice(0, 10).map((row) => (
                <Link to={row.href} key={row.href} onClick={close}>
                  <span className="ell">{row.title}</span>
                  <code>{row.id}</code>
                  <ArrowUpRight size={15} />
                </Link>
              ))}
            </section>
          ))}
      </div>
    </Dialog>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const t = useT();
  const [collapsed, toggle] = useState(() => localStorage.getItem("thragg.sidebar") === "compact");
  const [mobile, openMobile] = useState(false);
  const [search, openSearch] = useState(false);
  const { pathname } = useLocation();
  const me = useMe().data;
  const orgs = useOrgs();
  const catalog = useCatalog();
  const labels = useLabels();
  const orgTitle = t("Организации", "Organizations");
  const profileTitle = t("Настройки", "Settings");
  const adminTitle = t("Субъекты доступа", "Principals");
  const name = me?.profile?.display_name || me?.profile?.verified_email || profileTitle;
  useEffect(() => {
    window.scrollTo(0, 0);
    openMobile(false);
  }, [pathname]);
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if (e.key === "Escape") openMobile(false);
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        openSearch(true);
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const section = kinds.find((k) => pathname.startsWith("/" + k)) ?? "projects";
  const organisation = pathname.startsWith("/organizations");
  const account = pathname === "/settings" || pathname === "/principals";
  const current = organisation
    ? orgTitle
    : account
      ? pathname === "/settings"
        ? profileTitle
        : adminTitle
      : labels[section].label;
  const parent = organisation ? "/organizations" : account ? pathname : "/" + section;
  const nested = pathname.startsWith(parent + "/");
  const menuTitle = t("Меню", "Menu");
  const searchTitle = t("Поиск в консоли", "Search console");
  const finder = (
    <button
      className="find"
      title={searchTitle}
      aria-label={searchTitle}
      onClick={() => {
        openMobile(false);
        openSearch(true);
      }}
    >
      <Search />
      <span>{t("Перейти", "Go to")}</span>
      <kbd>{navigator.platform.startsWith("Mac") ? "⌘" : "Ctrl"} K</kbd>
    </button>
  );
  return (
    <div className={"shell" + (collapsed ? " compact" : "") + (mobile ? " opened" : "")}>
      {mobile && (
        <button className="scrim" aria-label={t("Закрыть", "Close")} onClick={() => openMobile(false)} />
      )}
      <aside>
        <div className="brand-line">
          <Link aria-label="Thragg" to="/" className="brand">
            <img src="/mark.svg" width={29} height={29} alt="" />
            <span>Thragg</span>
          </Link>
          <button
            title={menuTitle}
            className="icon desktop"
            aria-expanded={!collapsed}
            onClick={() => {
              toggle(!collapsed);
              localStorage.setItem("thragg.sidebar", collapsed ? "wide" : "compact");
            }}
          >
            <PanelLeft />
          </button>
          <button
            type="button"
            title={menuTitle}
            className="icon mobile"
            onClick={() => openMobile(false)}
          >
            <X />
          </button>
        </div>
        <div className="finder-trigger">{finder}</div>
        <nav aria-label={menuTitle} onClick={() => openMobile(false)}>
          <div className="nav-label">{t("База знаний", "Knowledge base")}</div>
          {kinds.map((k) => {
            const Icon = labels[k].icon;
            const count = catalog[k].data;
            return (
              <NavLink
                to={"/" + k}
                key={k}
                title={labels[k].label}
                className={(state) =>
                  state.isActive || (pathname === "/" && k === "projects") ? "active" : ""
                }
              >
                <Icon />
                <span>{labels[k].label}</span>
                {count !== undefined && <small>{count?.length ?? 0}</small>}
              </NavLink>
            );
          })}
          <div className="nav-label">{t("Управление", "Administration")}</div>
          <NavLink to="/organizations" title={orgTitle}>
            <Building2 />
            <span>{orgTitle}</span>
            {orgs.data && <small>{orgs.data.length}</small>}
          </NavLink>
          {me?.platform_admin && (
            <NavLink to="/principals" title={adminTitle}>
              <Fingerprint />
              <span>{adminTitle}</span>
            </NavLink>
          )}
        </nav>
        <NavLink to="/settings" className="personal" title={profileTitle} aria-label={profileTitle}>
          {me ? <Avatar name={name} url={me.profile?.avatar_url} /> : <UserRound />}
          <span className="ell">
            <strong className="ell">{name}</strong>
            <small className="ell">
              {(me?.profile?.display_name && me.profile.verified_email) || me?.principal_id?.slice(0, 8)}
            </small>
          </span>
          <Settings2 size={16} />
        </NavLink>
      </aside>
      <div className="page">
        <div className="top">
          <button title={menuTitle} className="icon mobile" onClick={() => openMobile(true)}>
            <Menu />
          </button>
          <Link to="/" className="brand">
            Thragg
          </Link>
          {finder}
        </div>
        <main key={pathname}>
          {nested && (
            <Link to={parent} className="back">
              <ArrowLeft size={15} />
              {current}
            </Link>
          )}
          {children}
        </main>
      </div>
      {search && <Finder close={() => openSearch(false)} />}
    </div>
  );
}
