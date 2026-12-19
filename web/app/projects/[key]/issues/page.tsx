import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { IssueFilters } from "@/components/issues/issue-filters";
import { IssueList } from "@/components/issues/issue-list";
import { getApi } from "@/lib/api";
import { hasActiveFilters, parseIssueFilters } from "@/lib/issues";

export default function ProjectIssuesPage({
  params,
  searchParams,
}: PageProps<"/projects/[key]/issues">) {
  return (
    <main className="flex flex-1 flex-col gap-6 p-8">
      <Link href="/" className="text-sm text-muted-foreground hover:underline">
        ← Projects
      </Link>
      <Suspense fallback={<p className="text-muted-foreground">Loading issues…</p>}>
        <ProjectIssues params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function ProjectIssues({
  params,
  searchParams,
}: PageProps<"/projects/[key]/issues">) {
  const { key } = await params;
  const filters = parseIssueFilters(await searchParams);
  const filtered = hasActiveFilters(filters);
  const path = { key };
  const api = await getApi();

  const [project, states, labels, users, issues] = await Promise.all([
    api.GET("/projects/{key}", { params: { path } }),
    api.GET("/projects/{key}/workflow-states", { params: { path } }),
    api.GET("/projects/{key}/labels", { params: { path } }),
    api.GET("/users"),
    api.GET("/projects/{key}/issues", { params: { path, query: filters } }),
  ]);

  // The proxy only checks that a cookie exists; the API validates the token.
  if (project.response.status === 401) redirect("/login");
  if (project.response.status === 404) notFound();
  if (!project.data || !states.data || !labels.data || !users.data) {
    throw new Error(`Failed to load project ${key}`);
  }

  return (
    <>
      <header className="flex flex-col gap-1">
        <p className="font-mono text-sm text-muted-foreground">{project.data.key}</p>
        <h1 className="text-2xl font-semibold">{project.data.name}</h1>
      </header>

      <IssueFilters
        projectKey={project.data.key}
        filters={filters}
        filtered={filtered}
        states={states.data}
        labels={labels.data}
        users={users.data}
      />

      {issues.data ? (
        <IssueList issues={issues.data} filtered={filtered} />
      ) : issues.response.status === 400 ? (
        <p role="alert" className="text-sm text-destructive">
          Some filters in the URL are invalid. Clear them and try again.
        </p>
      ) : (
        <p role="alert" className="text-sm text-destructive">
          Could not load the issues. Try again in a moment.
        </p>
      )}
    </>
  );
}
