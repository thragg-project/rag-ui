import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

interface SummaryCardProps {
  title: string;
  value: string;
  description: string;
}

export function SummaryCard({ title, value, description }: SummaryCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-semibold text-slate-950">{value}</div>
        <p className="mt-2 text-sm text-slate-500">{description}</p>
      </CardContent>
    </Card>
  );
}
