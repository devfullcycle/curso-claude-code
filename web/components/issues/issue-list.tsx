import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  PRIORITY_LABELS,
  type IssueListItem,
  type WorkflowStateCategory,
} from "@/lib/issues";
import { cn } from "@/lib/utils";

const CATEGORY_DOT: Record<WorkflowStateCategory, string> = {
  UNSTARTED: "bg-muted-foreground/40",
  STARTED: "bg-amber-500",
  COMPLETED: "bg-emerald-500",
  CANCELED: "bg-muted-foreground",
};

export function IssueList({
  issues,
  filtered,
}: {
  issues: IssueListItem[];
  filtered: boolean;
}) {
  if (issues.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        {filtered
          ? "No issues match these filters."
          : "This project has no issues yet."}
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-24">ID</TableHead>
          <TableHead>Title</TableHead>
          <TableHead className="w-40">Status</TableHead>
          <TableHead className="w-28">Priority</TableHead>
          <TableHead className="w-40">Assignee</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {issues.map((issue) => (
          <TableRow key={issue.id}>
            <TableCell className="font-mono text-xs text-muted-foreground">
              {issue.identifier}
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{issue.title}</span>
                {issue.labels.map((label) => (
                  <Badge key={label.id} variant="outline" className="gap-1.5">
                    <span
                      aria-hidden="true"
                      className="size-2 rounded-full"
                      style={{ backgroundColor: label.color }}
                    />
                    {label.name}
                  </Badge>
                ))}
              </div>
            </TableCell>
            <TableCell>
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cn("size-2 rounded-full", CATEGORY_DOT[issue.state.category])}
                />
                {issue.state.name}
              </span>
            </TableCell>
            <TableCell className="text-muted-foreground">
              {PRIORITY_LABELS[issue.priority]}
            </TableCell>
            <TableCell className="text-muted-foreground">
              {issue.assignee?.name ?? "Unassigned"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
