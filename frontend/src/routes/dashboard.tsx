import * as React from "react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAgents } from "@/hooks/use-agents";

export function DashboardRoute(): React.ReactElement {
  const { agents, loading, error } = useAgents();

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink-black">
          Dashboard
        </h1>
        <p className="text-sm text-dusk-blue">
          Compose four built-in agents over a sequential pipeline.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Agents</CardTitle>
            <CardDescription>From the backend registry.</CardDescription>
          </CardHeader>
          <CardContent>
            <span className="text-3xl font-semibold tabular-nums text-ink-black">
              {loading ? "…" : agents.length}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
            <CardDescription>Backend reachability.</CardDescription>
          </CardHeader>
          <CardContent>
            <span
              className={
                error
                  ? "text-sm font-medium text-red-700"
                  : "text-sm font-medium text-emerald-700"
              }
            >
              {error
                ? `Error: ${error.detail}`
                : loading
                  ? "Checking…"
                  : "Ready"}
            </span>
          </CardContent>
        </Card>
      </div>

      <div>
        <Link to="/run">
          <Button>Run a pipeline</Button>
        </Link>
      </div>
    </section>
  );
}
