import { useCreate } from "@refinedev/core";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FormField } from "../../components/form-field";
import { PageHeader } from "../../components/page-header";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { type Storage } from "../../types";

const initialState: Storage = {
  collection: "",
  embeddingModel: "",
  dimensions: "",
  metric: "",
};

export function StorageCreatePage() {
  const navigate = useNavigate();
  const { mutate } = useCreate<Storage>();
  const [value, setValue] = useState<Storage>(initialState);

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutate(
      {
        resource: "storages",
        values: value,
      },
      {
        onSuccess: () => navigate("/storages"),
      },
    );
  };

  return (
    <>
      <PageHeader
        eyebrow="Catalog"
        title="New Storage"
        description="Capture the vector collection contract used by project configurations."
      />
      <Card>
        <CardContent className="pt-6">
          <form className="space-y-6" onSubmit={onSubmit}>
            <FormField label="Collection">
              <Input
                value={value.collection}
                onChange={(event) =>
                  setValue((current) => ({ ...current, collection: event.target.value }))
                }
                required
              />
            </FormField>
            <FormField label="Embedding model">
              <Input
                value={value.embeddingModel}
                onChange={(event) =>
                  setValue((current) => ({
                    ...current,
                    embeddingModel: event.target.value,
                  }))
                }
                required
              />
            </FormField>
            <div className="grid gap-6 md:grid-cols-2">
              <FormField label="Dimensions">
                <Input
                  value={value.dimensions}
                  onChange={(event) =>
                    setValue((current) => ({ ...current, dimensions: event.target.value }))
                  }
                  required
                />
              </FormField>
              <FormField label="Metric">
                <Input
                  value={value.metric}
                  onChange={(event) =>
                    setValue((current) => ({ ...current, metric: event.target.value }))
                  }
                  required
                />
              </FormField>
            </div>
            <div className="flex gap-3">
              <Button type="submit">
                Create storage
              </Button>
              <Button type="button" variant="secondary" onClick={() => navigate("/storages")}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
