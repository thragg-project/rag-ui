export type StringMap = Record<string, string>;

export interface DataSource {
  id?: number | string;
  provider: string;
  credentials: StringMap;
  dataType: string;
}

export interface Storage {
  id?: number | string;
  collection: string;
  embeddingModel: string;
  dimensions: string;
  metric: string;
}

export interface Project {
  id?: number | string;
  name: string;
  dataSources: DataSource[];
  storage: Storage;
}
