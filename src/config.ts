declare global {
  interface Window {
    __APP_CONFIG__?: {
      ragManagerApiUrl?: string;
      ragManagerApiPrefix?: string;
    };
  }
}

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

function trimEdgeSlashes(value: string) {
  return value.replace(/^\/+|\/+$/g, "");
}

export function getApiUrl() {
  const baseUrl = window.__APP_CONFIG__?.ragManagerApiUrl ?? "";
  const prefix = window.__APP_CONFIG__?.ragManagerApiPrefix ?? "/api/v1";
  const normalizedPrefix = trimEdgeSlashes(prefix);

  if (!baseUrl) {
    return `/${normalizedPrefix}`;
  }

  return `${trimTrailingSlash(baseUrl)}/${normalizedPrefix}`;
}
