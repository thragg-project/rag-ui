import { useList } from "@refinedev/core";
import { Link } from "react-router-dom";
import { PageHeader } from "../../components/page-header";
import { ResourceTable } from "../../components/resource-table";
import { Button } from "../../components/ui/button";
import { type Project } from "../../types";

export function ProjectListPage() {
  const { result } = useList<Project>({ resource: "projects" });

  return (
    <>
      <PageHeader
        eyebrow="Composition"
        title="Projects"
        description="Bind knowledge sources to one storage contract and expose them as a reusable MCP-facing unit."
        actions={
          <Link to="/projects/create">
            <Button>New project</Button>
          </Link>
        }
      />
      <ResourceTable
        title="Configured projects"
        basePath="/projects"
        records={result?.data ?? []}
        columns={[
          { header: "Name", render: (record) => record.name },
          {
            header: "Sources",
            render: (record) => `${record.dataSources?.length ?? 0} linked`,
          },
          {
            header: "Storage",
            render: (record) => record.storage?.collection ?? "Not set",
          },
        ]}
      />
    </>
  );
}
