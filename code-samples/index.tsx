import { SignInButton, SignUpButton } from "@lovable.dev/lovable-auth-js";
import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import poster from "@/assets/duezilla-poster.webp.asset.json";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";

const TITLE = "Duezilla | Student planner for assignments and exams";
const DESCRIPTION =
  "Keep every assignment, test, midterm and exam in one place, sorted by course, with warnings as due dates get close.";

export const Route = createFileRoute("/")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { error?: string; error_description?: string } => {
    const error = search["error"];
    const description = search["error_description"];
    return {
      ...(typeof error === "string" ? { error } : {}),
      ...(typeof description === "string" ? { error_description: description } : {}),
    };
  },
  beforeLoad: ({ context }) => {
    if (context.session) throw redirect({ to: "/courses" });
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const router = useRouter();
  const search = Route.useSearch();
  const { data: session } = lovable.auth.useSession();
  const [error, setError] = useState<string | null>(null);
  const userId = session?.user.id;
  const refresh = () => {
    void router.invalidate();
  };

  // Signed in after this page loaded: rerun the guard above, which opens the planner.
  useEffect(() => {
    if (userId) void router.invalidate();
  }, [userId, router]);

  const message =
    error ??
    (search.error
      ? ["Logging in did not finish.", search.error_description, "Please try again."]
          .filter(Boolean)
          .join(" ")
      : null);

  const authProps = {
    client: lovable.auth,
    callbackURL: "/courses",
    errorCallbackURL: "/",
    locale: "en",
    onSignedIn: refresh,
    onError: (problem: { message: string }) => setError(problem.message),
  };

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-between gap-12 p-6 sm:p-10 lg:p-14">
        <Brand />
        <div>
          <h1 className="max-w-xl text-balance font-display text-4xl leading-[1.08] sm:text-5xl xl:text-6xl">
            See due dates coming from miles away.
          </h1>
          <p className="mt-5 max-w-md text-lg">
            Keep every assignment, test, midterm and exam in one planner, sorted by course.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <SignUpButton {...authProps}>
              <Button size="lg" className="h-12 text-base">
                Create account
              </Button>
            </SignUpButton>
            <SignInButton {...authProps}>
              <Button size="lg" variant="outline" className="h-12 bg-card text-base">
                Log in
              </Button>
            </SignInButton>
          </div>
          {message && (
            <p role="alert" className="mt-4 max-w-md font-medium text-destructive">
              {message}
            </p>
          )}
        </div>
        <dl className="grid max-w-md gap-2 text-sm">
          <Legend tone="bg-warn-red" term="Red" meaning="3 days or less to go" />
          <Legend tone="bg-warn-orange" term="Orange" meaning="4 to 7 days to go" />
          <Legend tone="bg-warn-yellow" term="Yellow" meaning="overdue" />
          <Legend tone="bg-done" term="Green" meaning="done" />
        </dl>
      </div>
      <img
        src={poster.url}
        alt="A big blue monster with plum spikes holding a calendar page above a city of books"
        width={1000}
        height={1000}
        fetchPriority="high"
        className="size-full max-h-[70vh] object-cover lg:max-h-none"
      />
    </main>
  );
}

function Legend({ tone, term, meaning }: { tone: string; term: string; meaning: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span aria-hidden className={`plate h-4 w-5 shrink-0 ${tone}`} />
      <dt className="font-bold">{term}</dt>
      <dd>{meaning}</dd>
    </div>
  );
}
