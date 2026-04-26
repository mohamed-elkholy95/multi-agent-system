import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { MessageOut } from "@/types/api";

interface MessageTimelineProps {
  messages: MessageOut[];
  className?: string;
}

export function MessageTimeline({
  messages,
  className,
}: MessageTimelineProps): React.ReactElement {
  if (messages.length === 0) {
    return (
      <p className="text-sm text-dusk-blue">
        No messages yet — run a pipeline.
      </p>
    );
  }
  return (
    <ol className={cn("flex flex-col gap-3", className)}>
      {messages.map((message) => (
        <li
          key={message.id}
          className="rounded-md border border-alabaster-grey bg-white p-4 shadow-xs"
        >
          <header className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge variant={message.role === "user" ? "user" : "agent"}>
                {message.role}
              </Badge>
              {message.agent_name ? (
                <span className="text-xs font-medium uppercase tracking-wide text-dusty-denim-300">
                  {message.agent_name}
                </span>
              ) : null}
            </div>
            <time className="text-xs text-dusty-denim">
              {formatTimestamp(message.created_at)}
            </time>
          </header>
          <pre className="whitespace-pre-wrap text-sm text-ink-black">
            {message.content}
          </pre>
        </li>
      ))}
    </ol>
  );
}

function formatTimestamp(value: string): string {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleTimeString();
}
