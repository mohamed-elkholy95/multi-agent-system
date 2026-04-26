import * as React from "react";

import type { AgentInfo } from "@/types/api";

interface AgentSelectorProps {
  agents: AgentInfo[];
  selected: string[];
  onChange: (next: string[]) => void;
}

export function AgentSelector({
  agents,
  selected,
  onChange,
}: AgentSelectorProps): React.ReactElement {
  const toggle = (name: string): void => {
    if (selected.includes(name)) {
      onChange(selected.filter((entry) => entry !== name));
    } else {
      onChange([...selected, name]);
    }
  };

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-medium text-prussian-blue">Agents</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {agents.map((agent) => {
          const isSelected = selected.includes(agent.name);
          return (
            <label
              key={agent.name}
              className="flex cursor-pointer items-start gap-3 rounded-md border border-alabaster-grey bg-white p-3 hover:border-dusk-blue"
            >
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border-dusty-denim-700 text-dusk-blue focus:ring-dusk-blue"
                checked={isSelected}
                onChange={() => toggle(agent.name)}
                aria-label={`Toggle ${agent.name}`}
              />
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium capitalize text-ink-black">
                  {agent.name}
                </span>
                <span className="text-xs text-dusty-denim-300">
                  {agent.description}
                </span>
              </div>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
