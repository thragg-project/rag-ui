import { useList } from "@refinedev/core";
import { Link } from "react-router-dom";
import { PageHeader } from "../../components/page-header";
import { ResourceTable } from "../../components/resource-table";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { type DataSource } from "../../types";

export function DataSourceListPage() {
  const { result } = useList<DataSource>({ resource: "datasources" });

  return (
    <>
      <PageHeader
        eyebrow="Catalog"
        title="Data Sources"
        description="Register upstream systems and the credentials shape needed for ingestion."
        actions={
          <Link to="/datasources/create">
            <Button>New source</Button>
          </Link>
        }
      />
      <ResourceTable
        title="Registered sources"
        basePath="/datasources"
        records={result?.data ?? []}
        columns={[
          { header: "Provider", render: (record) => <Badge>{record.provider}</Badge> },
          { header: "Data type", render: (record) => record.dataType },
          {
            header: "Credentials",
            render: (record) => `${Object.keys(record.credentials ?? {}).length} fields`,
          },
        ]}
      />
    </>
  );
}
