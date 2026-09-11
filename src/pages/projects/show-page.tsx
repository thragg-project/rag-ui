import { useOne } from "@refinedev/core";
import { useParams } from "react-router-dom";
import { PageHeader } from "../../components/page-header";
import { Badge } from "../../components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { type Project } from "../../types";

export function ProjectShowPage() {
  const { id = "" } = useParams();
  const { result: record } = useOne<Project>({ resource: "projects", id });

  return (
    <>
      <PageHeader
        eyebrow="Composition"
        title={record?.name ?? "Project"}
        description="Read-only project composition with nested sources and storage payload."
      />
      {record ? (
        <div className="grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
          <Card>
            <CardHeader>
              <CardTitle>Linked data sources</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {record.dataSources.map((source, index) => (
                <div
                  key={`${source.provider}-${index}`}
                  className="rounded-md border bg-slate-50 p-4"
                >
                  <div className="flex items-center gap-2">
                    <Badge>{source.provider}</Badge>
                    <span className="text-sm text-slate-500">{source.dataType}</span>
                  </div>
                  <pre className="mt-3 overflow-x-auto rounded-md bg-slate-950 p-3 text-xs text-slate-100">
                    {JSON.stringify(source.credentials, null, 2)}
                  </pre>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Storage binding</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <div className="mb-1 text-slate-500">Collection</div>
                <div>{record.storage.collection}</div>
              </div>
              <div>
                <div className="mb-1 text-slate-500">Embedding model</div>
                <div>{record.storage.embeddingModel}</div>
              </div>
              <div>
                <div className="mb-1 text-slate-500">Dimensions</div>
                <div>{record.storage.dimensions}</div>
              </div>
              <div>
                <div className="mb-1 text-slate-500">Metric</div>
                <div>{record.storage.metric}</div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </>
  );
}
