import { useOne } from "@refinedev/core";
import { useParams } from "react-router-dom";
import { PageHeader } from "../../components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { type Storage } from "../../types";

export function StorageShowPage() {
  const { id = "" } = useParams();
  const { result: record } = useOne<Storage>({ resource: "storages", id });

  return (
    <>
      <PageHeader
        eyebrow="Catalog"
        title={record?.collection ?? "Storage"}
        description="Read-only storage profile details."
      />
      {record ? (
        <Card>
          <CardHeader>
            <CardTitle>Storage configuration</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div>
              <div className="mb-1 text-sm text-slate-500">Collection</div>
              <div>{record.collection}</div>
            </div>
            <div>
              <div className="mb-1 text-sm text-slate-500">Embedding model</div>
              <div>{record.embeddingModel}</div>
            </div>
            <div>
              <div className="mb-1 text-sm text-slate-500">Dimensions</div>
              <div>{record.dimensions}</div>
            </div>
            <div>
              <div className="mb-1 text-sm text-slate-500">Metric</div>
              <div>{record.metric}</div>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </>
  );
}
