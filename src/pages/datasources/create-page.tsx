import { useCreate } from "@refinedev/core";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CredentialsEditor } from "../../components/credentials-editor";
import { FormField } from "../../components/form-field";
import { PageHeader } from "../../components/page-header";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { type DataSource } from "../../types";

const initialState: DataSource = {
  provider: "",
  credentials: {},
  dataType: "",
};

export function DataSourceCreatePage() {
  const navigate = useNavigate();
  const { mutate } = useCreate<DataSource>();
  const [value, setValue] = useState<DataSource>(initialState);

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutate(
      {
        resource: "datasources",
        values: value,
      },
      {
        onSuccess: () => navigate("/datasources"),
      },
    );
  };

  return (
    <>
      <PageHeader
        eyebrow="Catalog"
        title="New Data Source"
        description="Capture only the fields the current API accepts. Provider-specific configuration stays inside credentials."
      />
      <Card>
        <CardContent className="pt-6">
          <form className="space-y-6" onSubmit={onSubmit}>
            <FormField label="Provider" hint="Examples: s3, gdrive, confluence">
              <Input
                value={value.provider}
                onChange={(event) =>
                  setValue((current) => ({ ...current, provider: event.target.value }))
                }
                required
              />
            </FormField>
            <FormField label="Data type" hint="Examples: html, pdf, markdown">
              <Input
                value={value.dataType}
                onChange={(event) =>
                  setValue((current) => ({ ...current, dataType: event.target.value }))
                }
                required
              />
            </FormField>
            <FormField label="Credentials" hint="Stored and sent as a string-to-string map.">
              <CredentialsEditor
                value={value.credentials}
                onChange={(credentials) =>
                  setValue((current) => ({ ...current, credentials }))
                }
              />
            </FormField>
            <div className="flex gap-3">
              <Button type="submit">
                Create source
              </Button>
              <Button type="button" variant="secondary" onClick={() => navigate("/datasources")}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
