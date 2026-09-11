import { useOne } from "@refinedev/core";
import { useParams } from "react-router-dom";
import { PageHeader } from "../../components/page-header";
import { Badge } from "../../components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { type DataSource } from "../../types";

export function DataSourceShowPage() {
  const { id = "" } = useParams();
  const { result: record } = useOne<DataSource>({ resource: "datasources", id });

  return (
    <>
      <PageHeader
        eyebrow="Catalog"
        title={record?.provider ?? "Data Source"}
        description="Read-only view backed by the current GET endpoint."
      />
      {record ? (
        <div className="grid gap-4 md:grid-cols-[1fr_320px]">
          <Card>
            <CardHeader>
              <CardTitle>Connection details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <div className="mb-1 text-slate-500">Provider</div>
                <Badge>{record.provider}</Badge>
              </div>
              <div>
                <div className="mb-1 text-slate-500">Data type</div>
                <div>{record.dataType}</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Credentials payload</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="overflow-x-auto rounded-md bg-slate-950 p-4 text-xs text-slate-100">
                {JSON.stringify(record.credentials, null, 2)}
              </pre>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </>
  );
}
