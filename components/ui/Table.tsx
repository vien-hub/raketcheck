import { cn } from "@/lib/utils";

// Scrolls sideways on small screens instead of squashing columns. The scroll area takes keyboard focus, so
// keyboard users can scroll it with the arrow keys (WCAG 2.1.1); `label` names it for screen readers.
export function Table({ className, label, minWidth = "min-w-[640px]", ...props }: React.TableHTMLAttributes<HTMLTableElement> & { label: string; minWidth?: string }) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="relative overflow-x-auto rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
    >
      <table className={cn("w-full border-collapse text-sm [&_td:first-child]:pl-5 sm:[&_td:first-child]:pl-6 [&_th:first-child]:pl-5 sm:[&_th:first-child]:pl-6 [&_td:last-child]:pr-5 sm:[&_td:last-child]:pr-6 [&_th:last-child]:pr-5 sm:[&_th:last-child]:pr-6", minWidth, className)} {...props} />
    </div>
  );
}
export const TableHeader = (p: React.HTMLAttributes<HTMLTableSectionElement>) => <thead className="border-b bg-muted" {...p} />;
export const TableBody = (p: React.HTMLAttributes<HTMLTableSectionElement>) => <tbody {...p} />;
export function TableRow({ className, ...p }: React.HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={cn("border-b border-border transition-colors last:border-0 hover:bg-muted", className)} {...p} />;
}
export function TableHead({ className, ...p }: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return <th scope="col" className={cn("h-11 px-3 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase", className)} {...p} />;
}
export function TableCell({ className, ...p }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn("px-3 py-3.5 align-top", className)} {...p} />;
}
export function EmptyRow({ colSpan, children }: { colSpan: number; children: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-3 py-6 text-center text-sm text-muted-foreground">
        {children}
      </td>
    </tr>
  );
}
