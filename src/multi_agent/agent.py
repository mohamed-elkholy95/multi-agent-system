""":class:`BaseAgent` and the four built-in agents.

Every agent is a name + description + system prompt + an :class:`LLMClient`.
:class:`BaseAgent.process` calls the client; subclasses only customize
``name``, ``description``, and ``system_prompt``.
"""

from __future__ import annotations

from typing import TYPE_CHECKING

from multi_agent.messages import AgentMessage

if TYPE_CHECKING:
    from multi_agent.llm import LLMClient

__all__ = [
    "AGENT_REGISTRY",
    "BaseAgent",
    "CoderAgent",
    "ResearcherAgent",
    "ReviewerAgent",
    "WriterAgent",
]


class BaseAgent:
    """Base class for every agent. Subclasses set the three class attrs."""

    name: str = ""
    description: str = ""
    system_prompt: str = ""

    def __init__(self, llm: LLMClient) -> None:
        """Bind the agent to an :class:`LLMClient`."""
        self._llm = llm

    def process(self, user_input: str) -> AgentMessage:
        """Return this agent's reply to ``user_input`` as an :class:`AgentMessage`."""
        content = self._llm.complete(self.system_prompt, user_input)
        return AgentMessage(role="agent", content=content, agent_name=self.name)


class ResearcherAgent(BaseAgent):
    """Gathers background context for the user task.

    The Researcher is usually the first agent in a pipeline. Its job is to
    understand the request, surface the relevant facts and constraints,
    and hand a structured briefing to the agents that come after it.

    Why have a dedicated researcher rather than letting the writer figure
    things out? Specialization. Asking one agent to research *and* write
    *and* review tends to produce mushy output. A separate researcher gives
    the LLM a single narrow goal: list what matters, then stop.
    """

    name = "researcher"
    description = "Gathers background context for the requested task."
    system_prompt = (
        "You are the Researcher. Given a task, list the key facts, "
        "constraints, and useful context as concise bullet points."
    )


class WriterAgent(BaseAgent):
    """Drafts a prose response for the user task.

    The Writer turns the Researcher's briefing into something a human can
    read. Its system prompt focuses on clarity and structure rather than
    on gathering new facts — the Researcher already did that.

    Pipelining matters here: the Writer can produce a clean response
    because it isn't also doing research, and a downstream Reviewer will
    catch the gaps it leaves.
    """

    name = "writer"
    description = "Drafts the user-facing response."
    system_prompt = (
        "You are the Writer. Produce a clear, well-structured prose "
        "response that addresses the user's task directly."
    )


class CoderAgent(BaseAgent):
    """Produces a code snippet for the user task.

    The Coder narrows the LLM's output to one concrete artifact: a fenced
    Python block, no surrounding prose. That constraint makes the result
    easy to lift into a file or a test, and easy for a downstream agent
    (or a human) to evaluate.
    """

    name = "coder"
    description = "Produces an example code snippet implementing the task."
    system_prompt = (
        "You are the Coder. Produce one self-contained Python snippet "
        "wrapped in a ```python``` fenced block. No prose outside the fence."
    )


class ReviewerAgent(BaseAgent):
    """Reviews the user task and reports findings.

    The Reviewer closes the loop. It looks at whatever earlier agents
    produced and gives a verdict the user can act on. Splitting reviewing
    out from writing is what gives the pipeline its self-correcting
    quality: the reviewer hasn't written the draft, so it can be honest.
    """

    name = "reviewer"
    description = "Reviews the user task and reports findings."
    system_prompt = (
        "You are the Reviewer. Report strengths, risks, and a clear "
        "verdict: approve / approve with notes / reject."
    )


# Single source of truth for which agents exist. Adding one means
# writing a class and dropping it in this dict.
AGENT_REGISTRY: dict[str, type[BaseAgent]] = {
    ResearcherAgent.name: ResearcherAgent,
    WriterAgent.name: WriterAgent,
    CoderAgent.name: CoderAgent,
    ReviewerAgent.name: ReviewerAgent,
}
