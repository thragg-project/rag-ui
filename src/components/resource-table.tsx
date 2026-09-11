import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

interface Column<T> {
  header: string;
  render: (record: T) => ReactNode;
}

interface ResourceTableProps<T extends { id?: string | number }> {
  title: string;
  records: T[];
  columns: Column<T>[];
  basePath: string;
}

export function ResourceTable<T extends { id?: string | number }>({
  title,
  records,
  columns,
  basePath,
}: ResourceTableProps<T>) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-y-2 text-left text-sm">
            <thead>
              <tr className="text-slate-500">
                {columns.map((column) => (
                  <th key={column.header} className="px-3 py-2 font-medium">
                    {column.header}
                  </th>
                ))}
                <th className="px-3 py-2 font-medium">Details</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={String(record.id)} className="rounded-md bg-slate-50">
                  {columns.map((column) => (
                    <td key={column.header} className="px-3 py-3 text-slate-700">
                      {column.render(record)}
                    </td>
                  ))}
                  <td className="px-3 py-3">
                    <Link
                      className="font-medium text-sky-700 transition hover:text-sky-800"
                      to={`${basePath}/${record.id}`}
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {records.length === 0 ? (
            <div className="rounded-md border border-dashed p-6 text-center text-sm text-slate-500">
              No records yet.
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
