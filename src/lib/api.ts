import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getApiUrl, type Service } from "../config";
import type { Card, Me, Org } from "../types";

export class RequestError extends Error {
  constructor(public status: number) {
    super(String(status));
  }
}

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export async function request<T>(
  service: Service,
  path: string,
  method: Method = "GET",
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const res = await fetch(getApiUrl(service) + path, {
    method,
    signal,
    cache: "no-store",
    headers:
      body === undefined
        ? { Accept: "application/json" }
        : { Accept: "application/json", "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new RequestError(res.status);
  if (res.status === 204) return undefined as T;
  // A gateway without this service may return the SPA fallback. Never treat it as data.
  if (!res.headers.get("content-type")?.includes("application/json")) throw new RequestError(502);
  return res.json();
}

export function useRead<T>(service: Service, path: string, enabled = true) {
  return useQuery({
    queryKey: [service, path],
    enabled,
    queryFn: ({ signal }) => request<T>(service, path, "GET", undefined, signal),
  });
}

export function useWrite<T = void>(
  service: Service,
  path: string,
  method: Exclude<Method, "GET">,
  onSuccess: (data: T) => void,
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: unknown) => request<T>(service, path, method, body),
    onSuccess: (data) => {
      void client.invalidateQueries({
        queryKey: [service],
        // Do not refetch a detail page during navigation away from a deleted record.
        predicate: (query) =>
          method !== "DELETE" ||
          typeof query.queryKey[1] !== "string" ||
          !(query.queryKey[1] === path || query.queryKey[1].startsWith(path + "/")),
      });
      if (service === "access") void client.invalidateQueries({ queryKey: ["cards"] });
      onSuccess(data);
    },
  });
}

export const useMe = () => useRead<Me>("user", "/users/me");
export const useOrgs = () => useRead<Org[]>("access", "/organizations");

// The cards API is optional for a membership view. Missing permissions, disabled
// accounts and machines must all keep working with just the principal UUID.
export function useCards(path: string, ids: string[]) {
  const query = useQuery({
    queryKey: ["cards", path, ids],
    enabled: ids.length > 0,
    queryFn: ({ signal }) =>
      request<Card[]>("user", path + "/users/batch", "POST", { principal_ids: ids }, signal),
  });
  return query.isSuccess ? query.data : undefined;
}

export const uuidPattern = "[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}";
