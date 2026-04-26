"""The :class:`AgentMessage` value object every agent reads and writes."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import UTC, datetime
from typing import Any
from uuid import uuid4

__all__ = ["AgentMessage"]


@dataclass(slots=True, frozen=True)
class AgentMessage:
    """A single message in an agent conversation.

    Attributes:
        role: Either ``"user"`` or ``"agent"``.
        content: The message body.
        agent_name: Producing agent's registry name; empty for user messages.
        id: Unique identifier; auto-assigned.
        created_at: UTC creation time; auto-assigned.
        metadata: Optional structured context attached to the message
            (e.g. confidence scores, latency, topics). Useful when you want
            to inspect runs without parsing ``content``. Default: ``{}``.
    """

    role: str
    content: str
    agent_name: str = ""
    id: str = field(default_factory=lambda: f"msg_{uuid4().hex}")
    created_at: datetime = field(default_factory=lambda: datetime.now(UTC))
    metadata: dict[str, Any] = field(default_factory=dict)
