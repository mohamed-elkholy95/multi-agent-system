"""Tests for the whole package — kept in one file to match the small scope."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from multi_agent.agent import (
    AGENT_REGISTRY,
    BaseAgent,
    ResearcherAgent,
    WriterAgent,
)
from multi_agent.app import _llm, create_app
from multi_agent.llm import StubLLMClient
from multi_agent.messages import AgentMessage
from multi_agent.pipeline import run_pipeline

# --- messages ----------------------------------------------------------------


def test_agent_message_assigns_id_and_timestamp() -> None:
    msg = AgentMessage(role="user", content="hi")
    assert msg.id.startswith("msg_")
    assert msg.created_at.tzinfo is not None


def test_agent_message_is_frozen() -> None:
    msg = AgentMessage(role="user", content="hi")
    with pytest.raises(Exception):  # noqa: B017 — frozen dataclass
        msg.content = "mutated"  # type: ignore[misc]


def test_agent_message_metadata_defaults_empty_and_unshared() -> None:
    a = AgentMessage(role="user", content="hi")
    b = AgentMessage(role="user", content="hi")
    assert a.metadata == {}
    # default_factory must not return a shared instance
    assert a.metadata is not b.metadata


def test_agent_message_accepts_metadata() -> None:
    msg = AgentMessage(
        role="agent",
        content="ok",
        agent_name="writer",
        metadata={"confidence": 0.92, "latency_ms": 134},
    )
    assert msg.metadata["confidence"] == 0.92
    assert msg.metadata["latency_ms"] == 134


# --- llm + agents ------------------------------------------------------------


class _RecordingLLM:
    """Captures the prompt + input and returns a canned reply."""

    def __init__(self, reply: str = "ok") -> None:
        self.reply = reply
        self.last_prompt: str | None = None
        self.last_input: str | None = None

    def complete(self, system_prompt: str, user_input: str) -> str:
        self.last_prompt = system_prompt
        self.last_input = user_input
        return self.reply


def test_registry_lists_four_agents() -> None:
    assert set(AGENT_REGISTRY) == {"researcher", "writer", "coder", "reviewer"}


def test_each_agent_passes_its_system_prompt() -> None:
    for cls in AGENT_REGISTRY.values():
        llm = _RecordingLLM()
        cls(llm).process("Outline a REST endpoint.")
        assert llm.last_prompt == cls.system_prompt
        assert llm.last_input == "Outline a REST endpoint."


def test_process_returns_agent_message_with_name() -> None:
    msg = WriterAgent(_RecordingLLM("hello")).process("hi")
    assert msg.role == "agent"
    assert msg.agent_name == "writer"
    assert msg.content == "hello"


def test_stub_client_round_trip() -> None:
    msg = ResearcherAgent(StubLLMClient()).process("Outline a REST endpoint.")
    assert "Outline a REST endpoint." in msg.content


# --- pipeline ----------------------------------------------------------------


def test_run_pipeline_returns_user_then_agent_messages() -> None:
    messages = run_pipeline("hi", ["researcher", "writer"], StubLLMClient())
    assert [m.role for m in messages] == ["user", "agent", "agent"]
    assert [m.agent_name for m in messages] == ["", "researcher", "writer"]


def test_run_pipeline_rejects_empty_agents() -> None:
    with pytest.raises(ValueError, match="must not be empty"):
        run_pipeline("hi", [], StubLLMClient())


def test_run_pipeline_rejects_unknown_agent() -> None:
    with pytest.raises(ValueError, match="Unknown agents"):
        run_pipeline("hi", ["bogus"], StubLLMClient())


# --- HTTP API ----------------------------------------------------------------


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    """A fresh TestClient with no API key (so the app uses the stub)."""
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    _llm.cache_clear()
    return TestClient(create_app())


def test_health(client: TestClient) -> None:
    assert client.get("/health").json() == {"status": "ok"}


def test_list_agents_returns_four(client: TestClient) -> None:
    payload = client.get("/agents").json()
    assert {entry["name"] for entry in payload} == {
        "researcher",
        "writer",
        "coder",
        "reviewer",
    }


def test_run_pipeline_endpoint(client: TestClient) -> None:
    response = client.post(
        "/pipelines/run",
        json={"user_input": "hi", "agents": ["writer"]},
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["user_input"] == "hi"
    assert payload["agent_names"] == ["writer"]
    # 1 user + 1 agent
    assert len(payload["messages"]) == 2


def test_run_pipeline_endpoint_rejects_unknown_agent(client: TestClient) -> None:
    response = client.post(
        "/pipelines/run",
        json={"user_input": "hi", "agents": ["bogus"]},
    )
    assert response.status_code == 400
    assert "Unknown agents" in response.json()["detail"]


def test_base_agent_has_empty_default_attributes() -> None:
    assert BaseAgent.name == ""
    assert BaseAgent.description == ""
    assert BaseAgent.system_prompt == ""
