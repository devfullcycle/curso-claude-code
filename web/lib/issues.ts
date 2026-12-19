import type { components, paths } from "@/lib/api-schema";

type Schemas = components["schemas"];

export type IssueListItem = Schemas["IssueListItemResponseDto"];
export type WorkflowState = Schemas["WorkflowStateResponseDto"];
export type Label = Schemas["LabelResponseDto"];
export type UserSummary = Schemas["UserSummaryResponseDto"];
export type IssuePriority = Schemas["IssuePriority"];
export type WorkflowStateCategory = Schemas["WorkflowStateCategory"];
export type IssueFilters = NonNullable<
  paths["/projects/{key}/issues"]["get"]["parameters"]["query"]
>;

/** Display order and labels. `Record` keeps it in sync with the generated enum. */
export const PRIORITY_LABELS: Record<IssuePriority, string> = {
  URGENT: "Urgent",
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
  NONE: "No priority",
};

export const PRIORITIES = Object.keys(PRIORITY_LABELS) as IssuePriority[];

function isPriority(value: string): value is IssuePriority {
  // hasOwn, not `in`: `in` also accepts inherited keys like "constructor".
  return Object.hasOwn(PRIORITY_LABELS, value);
}

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string | undefined {
  const single = Array.isArray(value) ? value[0] : value;
  const trimmed = single?.trim();
  return trimmed ? trimmed : undefined;
}

/**
 * Reads the list filters from the URL. Empty values (the "All" option of a
 * select) are dropped; ids are validated by the API.
 */
export function parseIssueFilters(searchParams: SearchParams): IssueFilters {
  const priority = firstValue(searchParams.priority);
  return {
    stateId: firstValue(searchParams.stateId),
    priority: priority && isPriority(priority) ? priority : undefined,
    assigneeId: firstValue(searchParams.assigneeId),
    labelId: firstValue(searchParams.labelId),
    search: firstValue(searchParams.search),
  };
}

export function hasActiveFilters(filters: IssueFilters): boolean {
  return Object.values(filters).some((value) => value !== undefined);
}
