"""The sequential pipeline runner — one function, no class."""

from __future__ import annotations

from typing import TYPE_CHECKING

from multi_agent.agent import AGENT_REGISTRY
from multi_agent.messages import AgentMessage

if TYPE_CHECKING:
    from multi_agent.llm import LLMClient

__all__ = ["run_pipeline"]


def run_pipeline(
    user_input: str,
    agent_names: list[str],
    llm: LLMClient,
) -> list[AgentMessage]:
    """Run the named agents in order; return the user message + every reply.

    Raises:
        ValueError: If ``agent_names`` is empty or contains an unknown name.
    """
    if not agent_names:
        raise ValueError("agent_names must not be empty")
    unknown = [name for name in agent_names if name not in AGENT_REGISTRY]
    if unknown:
        known = ", ".join(AGENT_REGISTRY)
        raise ValueError(f"Unknown agents: {unknown}. Known: {known}.")

    messages: list[AgentMessage] = [AgentMessage(role="user", content=user_input)]
    for name in agent_names:
        agent = AGENT_REGISTRY[name](llm)
        messages.append(agent.process(user_input))
    return messages
