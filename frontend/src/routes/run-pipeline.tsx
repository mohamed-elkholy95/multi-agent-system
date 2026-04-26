import * as React from "react";

import { MessageTimeline } from "@/components/pipeline/message-timeline";
import { PipelineForm } from "@/components/pipeline/pipeline-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAgents } from "@/hooks/use-agents";
import { useRunPipeline } from "@/hooks/use-run-pipeline";

export function RunPipelineRoute(): React.ReactElement {
  const { agents, loading: loadingAgents, error: agentsError } = useAgents();
  const { run, result, loading: running, error: runError } = useRunPipeline();

  return (
    <section className="grid gap-8 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Run pipeline</CardTitle>
          <CardDescription>
            Pick agents and describe the task; messages appear on the right.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadingAgents ? (
            <p className="text-sm text-dusk-blue">Loading agents…</p>
          ) : agentsError ? (
            <p className="text-sm text-red-700">{agentsError.detail}</p>
          ) : (
            <PipelineForm
              agents={agents}
              loading={running}
              onSubmit={(request) => {
                void run(request);
              }}
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Timeline</CardTitle>
          <CardDescription>
            {result ? `${result.agent_names.length} agents` : "Awaiting your first run."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {runError ? (
            <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {runError.detail}
            </p>
          ) : null}
          <MessageTimeline messages={result?.messages ?? []} />
        </CardContent>
      </Card>
    </section>
  );
}
