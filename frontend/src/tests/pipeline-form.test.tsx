import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { PipelineForm } from "@/components/pipeline/pipeline-form";
import type { AgentInfo } from "@/types/api";

const AGENTS: AgentInfo[] = [
  { name: "researcher", description: "Researches." },
  { name: "writer", description: "Writes." },
];

describe("PipelineForm", () => {
  it("disables submit until task and at least one agent are present", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PipelineForm agents={AGENTS} loading={false} onSubmit={onSubmit} />);

    const submit = screen.getByRole("button", { name: /run pipeline/i });
    expect(submit).toBeDisabled();

    await user.type(screen.getByLabelText(/task/i), "Outline a REST API.");
    expect(submit).toBeEnabled();
  });

  it("submits user_input + selected agents on click", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PipelineForm agents={AGENTS} loading={false} onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/task/i), "Hello world.");
    await user.click(screen.getByRole("button", { name: /run pipeline/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      user_input: "Hello world.",
      agents: ["researcher", "writer"],
    });
  });

  it("shows running label when loading is true", () => {
    render(<PipelineForm agents={AGENTS} loading onSubmit={() => undefined} />);
    expect(screen.getByRole("button", { name: /running/i })).toBeDisabled();
  });
});
