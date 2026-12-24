import { useRead } from "./api";
import { useT } from "./locale";
import { Database, Folders, Waypoints } from "lucide-react";
import type { Project, Storage, DataSource } from "../types";

export const kinds = ["projects", "datasources", "storages"] as const;
export type Kind = (typeof kinds)[number];
export type CatalogItem = Project | Storage | DataSource;

export function useLabels() {
  const t = useT();
  return {
    projects: {
      label: t("Проекты", "Projects"),
      icon: Folders,
      create: t("Новый проект", "New project"),
      empty: t("Проектов пока нет", "No projects yet"),
    },
    datasources: {
      label: t("Источники", "Data sources"),
      icon: Waypoints,
      create: t("Новый источник", "New source"),
      empty: t("Нет источников данных", "No data sources yet"),
    },
    storages: {
      label: t("Хранилища", "Storages"),
      icon: Database,
      create: t("Новое хранилище", "New storage"),
      empty: t("Нет хранилищ", "No storages yet"),
    },
  };
}
export function useCatalog() {
  const projects = useRead<Project[]>("rag", "/projects");
  const datasources = useRead<DataSource[]>("rag", "/datasources");
  const storages = useRead<Storage[]>("rag", "/storages");
  return { projects, datasources, storages };
}
export function nameOf(item: CatalogItem) {
  if ("name" in item) return item.name;
  if ("collection" in item) return item.collection;
  return item.provider + " · " + item.dataType.toUpperCase();
}
export function matches(item: CatalogItem, query: string) {
  const fields =
    "name" in item
      ? [
          item.storage?.collection,
          item.storage?.embeddingModel,
          ...(item.dataSources ?? []).flatMap((ds) => [ds.provider, ds.dataType]),
        ]
      : "collection" in item
        ? [item.embeddingModel, item.metric, item.dimensions]
        : [];
  return [nameOf(item), item.id, ...fields]
    .join(" ")
    .toLocaleLowerCase()
    .includes(query.trim().toLocaleLowerCase());
}
