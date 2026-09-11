import { Route, Routes } from "react-router-dom";
import { AppShell } from "./components/app-shell";
import { DashboardPage } from "./pages/dashboard-page";
import { DataSourceCreatePage } from "./pages/datasources/create-page";
import { DataSourceListPage } from "./pages/datasources/list-page";
import { DataSourceShowPage } from "./pages/datasources/show-page";
import { ProjectCreatePage } from "./pages/projects/create-page";
import { ProjectListPage } from "./pages/projects/list-page";
import { ProjectShowPage } from "./pages/projects/show-page";
import { StorageCreatePage } from "./pages/storages/create-page";
import { StorageListPage } from "./pages/storages/list-page";
import { StorageShowPage } from "./pages/storages/show-page";

export function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/projects" element={<ProjectListPage />} />
        <Route path="/projects/create" element={<ProjectCreatePage />} />
        <Route path="/projects/:id" element={<ProjectShowPage />} />
        <Route path="/datasources" element={<DataSourceListPage />} />
        <Route path="/datasources/create" element={<DataSourceCreatePage />} />
        <Route path="/datasources/:id" element={<DataSourceShowPage />} />
        <Route path="/storages" element={<StorageListPage />} />
        <Route path="/storages/create" element={<StorageCreatePage />} />
        <Route path="/storages/:id" element={<StorageShowPage />} />
      </Routes>
    </AppShell>
  );
}
