import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MessageTimeline } from "@/components/pipeline/message-timeline";
import type { MessageOut } from "@/types/api";

const SAMPLE: MessageOut[] = [
  {
    id: "msg_1",
    role: "user",
    content: "Hello",
    agent_name: "",
    created_at: "2026-01-01T12:00:00Z",
  },
  {
    id: "msg_2",
    role: "agent",
    content: "Greetings.",
    agent_name: "writer",
    created_at: "2026-01-01T12:00:01Z",
  },
];

describe("MessageTimeline", () => {
  it("renders each message with role and content", () => {
    render(<MessageTimeline messages={SAMPLE} />);
    expect(screen.getByText("Hello")).toBeInTheDocument();
    expect(screen.getByText("Greetings.")).toBeInTheDocument();
    expect(screen.getByText("writer")).toBeInTheDocument();
  });

  it("shows an empty-state message when there are no messages", () => {
    render(<MessageTimeline messages={[]} />);
    expect(
      screen.getByText(/No messages yet/i),
    ).toBeInTheDocument();
  });
});
