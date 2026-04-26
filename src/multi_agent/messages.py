"""The :class:`AgentMessage` value object every agent reads and writes."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import UTC, datetime
from uuid import uuid4

__all__ = ["AgentMessage"]


@dataclass(slots=True, frozen=True)
class AgentMessage:
    """A single message in an agent conversation.

    ``role`` is one of ``"user"`` or ``"agent"``. ``agent_name`` is empty
    for user messages.
    """

    role: str
    content: str
    agent_name: str = ""
    id: str = field(default_factory=lambda: f"msg_{uuid4().hex}")
    created_at: datetime = field(default_factory=lambda: datetime.now(UTC))
