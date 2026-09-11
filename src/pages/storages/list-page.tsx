import { useList } from "@refinedev/core";
import { Link } from "react-router-dom";
import { PageHeader } from "../../components/page-header";
import { ResourceTable } from "../../components/resource-table";
import { Button } from "../../components/ui/button";
import { type Storage } from "../../types";

export function StorageListPage() {
  const { result } = useList<Storage>({ resource: "storages" });

  return (
    <>
      <PageHeader
        eyebrow="Catalog"
        title="Storages"
        description="Define reusable vector storage settings and embedding constraints."
        actions={
          <Link to="/storages/create">
            <Button>New storage</Button>
          </Link>
        }
      />
      <ResourceTable
        title="Storage profiles"
        basePath="/storages"
        records={result?.data ?? []}
        columns={[
          { header: "Collection", render: (record) => record.collection },
          { header: "Embedding model", render: (record) => record.embeddingModel },
          { header: "Dimensions", render: (record) => record.dimensions },
          { header: "Metric", render: (record) => record.metric },
        ]}
      />
    </>
  );
}
