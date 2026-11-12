import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface Column<TData> {
  accessorKey: keyof TData;
  header: string;
  cell?: (value: unknown, row: TData) => React.ReactNode;
}

export interface DataTableProps<TData> {
  columns: Column<TData>[];
  data: TData[];
  pageSize?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
}

export function DataTable<TData>({
  columns,
  data,
  pageSize = 10,
  totalCount,
  onPageChange,
}: DataTableProps<TData>) {
  const [page, setPage] = React.useState(0);

  const pageCount = Math.ceil((totalCount ?? data.length) / pageSize);
  const start = page * pageSize;
  const pageData =
    (totalCount ?? data.length) > data.length ? data : data.slice(start, start + pageSize);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-2">
        <Input placeholder="Search..." className="w-64" onChange={() => {}} />
        {totalCount !== undefined && (
          <span className="text-xs text-muted-foreground">{totalCount} results</span>
        )}
      </div>

      <div className="rounded-md border overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={String(column.accessorKey)}
                  className="border-b border-border bg-muted p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-b border-border">
                {columns.map((column) => {
                  const value = row[column.accessorKey];
                  const cell =
                    column.cell?.(value, row) ??
                    (typeof value === 'string' || typeof value === 'number' ? String(value) : '');
                  return (
                    <td key={String(column.accessorKey)} className="p-3 align-middle">
                      {cell}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-border pt-2">
        <div className="text-xs text-muted-foreground">
          Page {page + 1} of {pageCount}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 0}
            onClick={() => onPageChange?.(page - 1) ?? setPage(page - 1)}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= pageCount - 1}
            onClick={() => onPageChange?.(page + 1) ?? setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
