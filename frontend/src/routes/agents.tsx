import * as React from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAgents } from "@/hooks/use-agents";

export function AgentsRoute(): React.ReactElement {
  const { agents, loading, error } = useAgents();

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink-black">
          Agents
        </h1>
        <p className="text-sm text-dusk-blue">
          Registered with the backend. Adding one means writing a class and
          registering it (see plan §7).
        </p>
      </header>

      {loading ? (
        <p className="text-sm text-dusk-blue">Loading…</p>
      ) : error ? (
        <p className="text-sm text-red-700">{error.detail}</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {agents.map((agent) => (
            <Card key={agent.name}>
              <CardHeader>
                <CardTitle className="capitalize">{agent.name}</CardTitle>
                <CardDescription>{agent.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <code className="text-xs text-dusty-denim-300">
                  {agent.name}
                </code>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
