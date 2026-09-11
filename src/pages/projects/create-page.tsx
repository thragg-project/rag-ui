import { useCreate, useList } from "@refinedev/core";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FormField } from "../../components/form-field";
import { PageHeader } from "../../components/page-header";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Select } from "../../components/ui/select";
import { type DataSource, type Project, type Storage } from "../../types";

interface ProjectFormState {
  name: string;
  dataSourceIds: string[];
  storageId: string;
}

const initialState: ProjectFormState = {
  name: "",
  dataSourceIds: [],
  storageId: "",
};

export function ProjectCreatePage() {
  const navigate = useNavigate();
  const { result: dataSources } = useList<DataSource>({ resource: "datasources" });
  const { result: storages } = useList<Storage>({ resource: "storages" });
  const { mutate } = useCreate<Project>();
  const [value, setValue] = useState<ProjectFormState>(initialState);

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const selectedSources = (dataSources?.data ?? []).filter((item: DataSource) =>
      value.dataSourceIds.includes(String(item.id)),
    );
    const selectedStorage = (storages?.data ?? []).find(
      (item: Storage) => String(item.id) === value.storageId,
    );

    if (!selectedStorage) {
      return;
    }

    mutate(
      {
        resource: "projects",
        values: {
          name: value.name,
          dataSources: selectedSources.map(({ id, ...rest }: DataSource) => rest),
          storage: (() => {
            const { id, ...rest } = selectedStorage;
            return rest;
          })(),
        },
      },
      {
        onSuccess: () => navigate("/projects"),
      },
    );
  };

  return (
    <>
      <PageHeader
        eyebrow="Composition"
        title="New Project"
        description="Projects are assembled from existing data sources and one storage profile, matching the nested API payload."
      />
      <Card>
        <CardContent className="pt-6">
          <form className="space-y-6" onSubmit={onSubmit}>
            <FormField label="Name">
              <Input
                value={value.name}
                onChange={(event) =>
                  setValue((current) => ({ ...current, name: event.target.value }))
                }
                required
              />
            </FormField>
            <FormField
              label="Data sources"
              hint="Multi-select is backed by the browser control to keep the scaffold minimal."
            >
              <Select
                multiple
                className="h-40"
                value={value.dataSourceIds}
                onChange={(event) => {
                  const next = Array.from(event.target.selectedOptions, (option) => option.value);
                  setValue((current) => ({ ...current, dataSourceIds: next }));
                }}
                required
              >
                {(dataSources?.data ?? []).map((item: DataSource) => (
                  <option key={String(item.id)} value={String(item.id)}>
                    {item.provider} / {item.dataType}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Storage">
              <Select
                value={value.storageId}
                onChange={(event) =>
                  setValue((current) => ({ ...current, storageId: event.target.value }))
                }
                required
              >
                <option value="">Select storage</option>
                {(storages?.data ?? []).map((item: Storage) => (
                  <option key={String(item.id)} value={String(item.id)}>
                    {item.collection} / {item.embeddingModel}
                  </option>
                ))}
              </Select>
            </FormField>
            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={
                  (dataSources?.data ?? []).length === 0 ||
                  (storages?.data ?? []).length === 0
                }
              >
                Create project
              </Button>
              <Button type="button" variant="secondary" onClick={() => navigate("/projects")}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
