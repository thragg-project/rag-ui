export type Service = "rag" | "access" | "user";

declare global {
  interface Window {
    __APP_CONFIG__?: Partial<Record<`${Service}ManagerApiUrl` | `${Service}ManagerApiPrefix`, string>>;
  }
}

export function getApiUrl(service: Service) {
  const config = window.__APP_CONFIG__;
  const base = config?.[`${service}ManagerApiUrl`] || "";
  const prefix = config?.[`${service}ManagerApiPrefix`] ?? "/api/v1";
  return [base.replace(/\/+$/, ""), prefix.replace(/^\/+|\/+$/g, "")].join("/").replace(/\/+$/, "");
}
