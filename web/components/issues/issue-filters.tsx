import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  PRIORITIES,
  PRIORITY_LABELS,
  type IssueFilters as Filters,
  type Label as LabelOption,
  type UserSummary,
  type WorkflowState,
} from "@/lib/issues";

interface IssueFiltersProps {
  projectKey: string;
  filters: Filters;
  filtered: boolean;
  states: WorkflowState[];
  labels: LabelOption[];
  users: UserSummary[];
}

/**
 * Plain GET form: filters live in the URL, so the page stays a Server
 * Component and filtered views can be shared as links.
 */
export function IssueFilters({
  projectKey,
  filters,
  filtered,
  states,
  labels,
  users,
}: IssueFiltersProps) {
  return (
    <form
      // defaultValue only applies on mount: remount when the URL filters change
      // (Clear link, back/forward) so the fields match the list.
      key={JSON.stringify(filters)}
      method="get"
      role="search"
      aria-label="Filter issues"
      className="flex flex-wrap items-end gap-3"
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="search">Title</Label>
        <Input
          id="search"
          name="search"
          type="search"
          placeholder="Search title…"
          defaultValue={filters.search ?? ""}
          maxLength={200}
          className="w-56"
        />
      </div>

      <FilterSelect
        id="stateId"
        label="Status"
        value={filters.stateId}
        options={states.map((state) => ({ value: state.id, label: state.name }))}
      />
      <FilterSelect
        id="priority"
        label="Priority"
        value={filters.priority}
        options={PRIORITIES.map((priority) => ({
          value: priority,
          label: PRIORITY_LABELS[priority],
        }))}
      />
      <FilterSelect
        id="assigneeId"
        label="Assignee"
        value={filters.assigneeId}
        options={users.map((user) => ({ value: user.id, label: user.name }))}
      />
      <FilterSelect
        id="labelId"
        label="Label"
        value={filters.labelId}
        options={labels.map((label) => ({ value: label.id, label: label.name }))}
      />

      <div className="flex gap-2">
        <Button type="submit">Apply</Button>
        {filtered && (
          <Link
            href={`/projects/${projectKey}/issues`}
            className={buttonVariants({ variant: "ghost" })}
          >
            Clear
          </Link>
        )}
      </div>
    </form>
  );
}

interface FilterSelectProps {
  id: keyof Filters;
  label: string;
  value: string | undefined;
  options: { value: string; label: string }[];
}

function FilterSelect({ id, label, value, options }: FilterSelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect id={id} name={id} defaultValue={value ?? ""} className="w-44">
        <NativeSelectOption value="">All</NativeSelectOption>
        {options.map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
}
