import { Suspense } from "react";
import { redirect } from "next/navigation";
import { logout } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/api";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col gap-4 p-8">
      <h1 className="text-2xl font-semibold">FullCycle Jira</h1>
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <Session />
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
