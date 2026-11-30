import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatBDT } from "@/lib/format";
import type { TopRow } from "./summary";

/** A "top 5" table (sellers or products) for the admin and seller reports. */
export function TopTable({ title, rows, nameLabel }: { title: string; rows: TopRow[]; nameLabel: string }) {
  return (
    <section aria-label={title} className="space-y-3">
      <h2 className="text-2xl">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-ink-soft">No sales in this period.</p>
      ) : (
        <div className="rounded-md border border-line-strong">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{nameLabel}</TableHead>
                <TableHead className="text-right">Items</TableHead>
                <TableHead className="text-right">Sales</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.name}>
                  <TableCell className="font-medium">{r.name}</TableCell>
                  <TableCell className="text-right tabular-nums">{r.items}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatBDT(r.sales)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}
