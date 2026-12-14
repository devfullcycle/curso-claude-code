import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { getApi, getCurrentUser } from "@/lib/api";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col gap-4 p-8">
      <h1 className="text-2xl font-semibold">FullCycle Jira</h1>
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <Session />
      </Suspense>
      <Suspense fallback={<p className="text-muted-foreground">Loading projects…</p>}>
        <Projects />
      </Suspense>
    </main>
  );
}

async function Session() {
  // The proxy only checks that a cookie exists; the API validates the token.
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="flex items-center justify-between">
      <p className="text-muted-foreground">You are signed in as {user.email}.</p>
      <form action={logout}>
        <Button type="submit" variant="outline">
          Sign out ({user.name})
        </Button>
      </form>
    </div>
  );
}

async function Projects() {
  const api = await getApi();
  const { data: projects } = await api.GET("/projects");
  if (!projects) return null;

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-medium">Projects</h2>
      {projects.length === 0 ? (
        <p className="text-sm text-muted-foreground">No projects yet.</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {projects.map((project) => (
            <li key={project.id}>
              <Link
                href={`/projects/${project.key}/issues`}
                className="hover:underline"
              >
                <span className="font-mono text-sm text-muted-foreground">
                  {project.key}
                </span>{" "}
                {project.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
