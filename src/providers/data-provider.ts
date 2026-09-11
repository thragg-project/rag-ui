import {
  type BaseKey,
  type BaseRecord,
  type CreateParams,
  type CreateResponse,
  type CustomParams,
  type CustomResponse,
  type DataProvider,
  type GetListParams,
  type GetListResponse,
  type GetManyParams,
  type GetManyResponse,
  type GetOneParams,
  type GetOneResponse,
  type HttpError,
} from "@refinedev/core";
import { getApiUrl } from "../config";

type ResourceName = "projects" | "datasources" | "storages";

function buildUrl(resource: string, id?: string | number) {
  const normalized = resource.replace(/^\//, "");

  if (id === undefined) {
    return `${getApiUrl()}/${normalized}`;
  }

  return `${getApiUrl()}/${normalized}/${id}`;
}

async function request<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    const message = await response.text();

    throw {
      message: message || `Request failed with status ${response.status}`,
      statusCode: response.status,
    } satisfies HttpError;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

function getIdentifier(resource: string, record: unknown, index: number) {
  if (record && typeof record === "object" && "id" in record) {
    const value = (record as { id?: string | number }).id;

    if (value !== undefined) {
      return value;
    }
  }

  return `${resource}-${index}`;
}

function withIds<T extends BaseRecord>(resource: string, records: T[]) {
  return records.map((record, index) => {
    if (record && typeof record === "object" && "id" in (record as object)) {
      return record;
    }

    return {
      ...(record as object),
      id: getIdentifier(resource, record, index),
    } as T & { id: string | number };
  });
}

function ensureRecord<T extends BaseRecord>(
  resource: string,
  record: unknown,
  fallbackId: BaseKey,
): T {
  if (record && typeof record === "object" && "id" in record) {
    return record as T;
  }

  return {
    ...(record as object),
    id: fallbackId ?? getIdentifier(resource, record, 0),
  } as T;
}

export const dataProvider: DataProvider = {
  getApiUrl: () => getApiUrl(),
  getList: async <TData extends BaseRecord>(
    params: GetListParams,
  ): Promise<GetListResponse<TData>> => {
    const { resource } = params;
    const data = await request<TData[]>(buildUrl(resource));

    return {
      data: withIds(resource, data),
      total: data.length,
    };
  },
  getOne: async <TData extends BaseRecord>(
    params: GetOneParams,
  ): Promise<GetOneResponse<TData>> => {
    const { resource, id } = params;
    const data = await request<unknown>(buildUrl(resource, id));

    return {
      data: ensureRecord<TData>(resource, data, id),
    };
  },
  create: async <TData extends BaseRecord, TVariables = {}>(
    params: CreateParams<TVariables>,
  ): Promise<CreateResponse<TData>> => {
    const { resource, variables } = params;
    const data = await request<unknown>(buildUrl(resource as ResourceName), {
      method: "POST",
      body: JSON.stringify(variables),
    });

    return {
      data: ensureRecord<TData>(resource, data, Date.now()),
    };
  },
  update: async () => {
    throw new Error("Update is not available in the current API.");
  },
  deleteOne: async () => {
    throw new Error("Delete is not available in the current API.");
  },
  getMany: async <TData extends BaseRecord>(
    params: GetManyParams,
  ): Promise<GetManyResponse<TData>> => {
    const { resource, ids } = params;
    const items = await Promise.all(
      ids.map((id: BaseKey) => request<unknown>(buildUrl(resource, id))),
    );

    return {
      data: items.map((item, index) =>
        ensureRecord<TData>(resource, item, ids[index]),
      ),
    };
  },
  createMany: async () => {
    throw new Error("Bulk create is not available in the current API.");
  },
  updateMany: async () => {
    throw new Error("Bulk update is not available in the current API.");
  },
  deleteMany: async () => {
    throw new Error("Bulk delete is not available in the current API.");
  },
  custom: async <TData extends BaseRecord, TQuery = unknown, TPayload = unknown>(
    params: CustomParams<TQuery, TPayload>,
  ): Promise<CustomResponse<TData>> => {
    const { url, method, payload, query, headers } = params;
    const target = new URL(url, window.location.origin);

    if (query) {
      Object.entries(query).forEach(([key, value]) => {
        target.searchParams.set(key, String(value));
      });
    }

    const data = await request(target.toString(), {
      method,
      headers,
      body: payload ? JSON.stringify(payload) : undefined,
    });

    return { data: data as TData };
  },
};
