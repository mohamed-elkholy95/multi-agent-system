import * as React from "react";

import { AgentSelector } from "@/components/pipeline/agent-selector";
import { Button } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/input";
import type { AgentInfo, PipelineRunRequest } from "@/types/api";

interface PipelineFormProps {
  agents: AgentInfo[];
  loading: boolean;
  onSubmit: (request: PipelineRunRequest) => void;
}

export function PipelineForm({
  agents,
  loading,
  onSubmit,
}: PipelineFormProps): React.ReactElement {
  const [userInput, setUserInput] = React.useState<string>("");
  const [selected, setSelected] = React.useState<string[]>([]);

  React.useEffect(() => {
    if (selected.length === 0 && agents.length > 0) {
      setSelected(agents.map((agent) => agent.name));
    }
  }, [agents, selected.length]);

  const submitDisabled =
    loading || userInput.trim().length === 0 || selected.length === 0;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (submitDisabled) return;
    onSubmit({ user_input: userInput.trim(), agents: selected });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Label htmlFor="user-input">Task</Label>
        <Textarea
          id="user-input"
          placeholder="Describe what the agents should do…"
          value={userInput}
          onChange={(event) => setUserInput(event.target.value)}
          rows={4}
        />
      </div>
      <AgentSelector
        agents={agents}
        selected={selected}
        onChange={setSelected}
      />
      <div className="flex justify-end">
        <Button type="submit" disabled={submitDisabled}>
          {loading ? "Running…" : "Run pipeline"}
        </Button>
      </div>
    </form>
  );
}
