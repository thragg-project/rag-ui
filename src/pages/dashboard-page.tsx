import { useList } from "@refinedev/core";
import { PageHeader } from "../components/page-header";
import { SummaryCard } from "../components/summary-card";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";

export function DashboardPage() {
  const { result: projects } = useList({ resource: "projects" });
  const { result: datasources } = useList({ resource: "datasources" });
  const { result: storages } = useList({ resource: "storages" });

  return (
    <>
      <PageHeader
        eyebrow="Control Plane"
        title="Knowledge Base Operations"
        description="Manage source registration, storage strategies, and project-level composition against the current MCP-facing backend."
      />
      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard
          title="Projects"
          value={String(projects?.total ?? 0)}
          description="Composed units that bind data sources to one storage target."
        />
        <SummaryCard
          title="Data Sources"
          value={String(datasources?.total ?? 0)}
          description="Registered ingestion endpoints and provider credentials."
        />
        <SummaryCard
          title="Storages"
          value={String(storages?.total ?? 0)}
          description="Embedding and collection configurations ready for reuse."
        />
      </div>
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Current API coverage</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-slate-600">
          <p>The UI is scaffolded around the current OpenAPI surface: list, create, and show.</p>
          <p>Users, RBAC, edit, and delete flows are intentionally left out until the backend exposes them.</p>
        </CardContent>
      </Card>
    </>
  );
}
