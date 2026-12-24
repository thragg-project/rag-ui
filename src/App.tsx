import { Link, Route, Routes } from "react-router-dom";
import { FileQuestion } from "lucide-react";
import { AppShell } from "./components/app-shell";
import { Empty } from "./components/ui";
import { useT } from "./lib/locale";
import { kinds } from "./lib/catalog";
import { Catalog, Details } from "./pages/catalog";
import { NewProject, NewSource, NewStorage } from "./pages/create";
import { Organizations, Organization } from "./pages/organizations";
import { Settings, Principals } from "./pages/settings";

export function App() {
  const t = useT();
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Catalog kind="projects" />} />
        {kinds.map((kind) => (
          <Route key={kind} path={kind}>
            <Route index element={<Catalog kind={kind} />} />
            <Route path=":id" element={<Details kind={kind} />} />
          </Route>
        ))}
        <Route path="projects/create" element={<NewProject />} />
        <Route path="datasources/create" element={<NewSource />} />
        <Route path="storages/create" element={<NewStorage />} />
        <Route path="settings" element={<Settings />} />
        <Route path="principals" element={<Principals />} />
        <Route path="organizations" element={<Organizations />} />
        <Route path="organizations/:orgId/:tab?" element={<Organization />} />
        <Route
          path="*"
          element={
            <Empty title={t("Страница не найдена", "Page not found")} icon={FileQuestion}>
              <Link className="btn" to="/">
                {t("К проектам", "Go to projects")}
              </Link>
            </Empty>
          }
        />
      </Routes>
    </AppShell>
  );
}
