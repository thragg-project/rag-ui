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

export interface Preferences {
  locale: "auto" | "ru" | "en";
  timezone: string;
  theme: "system" | "dark" | "light";
}
export interface Profile {
  display_name?: string;
  avatar_url?: string;
  verified_email?: string;
}
export interface Me {
  principal_id: string;
  kind: "machine" | "human";
  platform_admin: boolean;
  profile?: Profile;
  preferences?: Preferences;
}
export type Card = Omit<Profile, "verified_email"> & { principal_id: string };
export interface Org {
  id: string;
  name: string;
}
export interface Member {
  principal_id: string;
  organization_id: string;
  enabled: boolean;
}
export interface Permission {
  code: string;
  resource_type: string;
}
export interface Role {
  id: string;
  name: string;
  organization_id: string;
  system_role: boolean;
  permissions: string[];
}
export interface Binding {
  id: string;
  principal_id: string;
  organization_id: string;
  role_id: string;
  resource_type: string;
  resource_id: string;
}
