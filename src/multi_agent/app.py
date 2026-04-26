"""FastAPI app — three routes, all defined inline.

``GET  /health``         — liveness check.
``GET  /agents``         — list registered agents.
``POST /pipelines/run``  — run a pipeline over a user task.
"""

from __future__ import annotations

import os
from datetime import datetime
from functools import lru_cache

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from multi_agent.agent import AGENT_REGISTRY
from multi_agent.llm import LLMClient, OpenAIClient, StubLLMClient
from multi_agent.pipeline import run_pipeline

__all__ = ["create_app"]


class AgentInfo(BaseModel):
    """One row in ``GET /agents``."""

    name: str
    description: str


class MessageOut(BaseModel):
    """Wire shape of an :class:`AgentMessage`."""

    id: str
    role: str
    content: str
    agent_name: str
    created_at: datetime


class PipelineRunRequest(BaseModel):
    """Body of ``POST /pipelines/run``."""

    user_input: str = Field(min_length=1)
    agents: list[str] = Field(min_length=1)


class PipelineRunResponse(BaseModel):
    """Response from ``POST /pipelines/run``."""

    user_input: str
    agent_names: list[str]
    messages: list[MessageOut]


@lru_cache(maxsize=1)
def _llm() -> LLMClient:
    """Return :class:`OpenAIClient` if ``OPENAI_API_KEY`` is set, else stub."""
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        return StubLLMClient()
    return OpenAIClient(api_key=api_key, model=os.environ.get("OPENAI_MODEL", "gpt-5.4-nano"))


def create_app() -> FastAPI:
    """Build and return the FastAPI app."""
    app = FastAPI(title="multi-agent-python", version="0.1.0")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/health")
    def health() -> dict[str, str]:
        """Return a static liveness response."""
        return {"status": "ok"}

    @app.get("/agents", response_model=list[AgentInfo])
    def list_agents() -> list[AgentInfo]:
        """Return the registered agents."""
        return [
            AgentInfo(name=cls.name, description=cls.description) for cls in AGENT_REGISTRY.values()
        ]

    @app.post("/pipelines/run", response_model=PipelineRunResponse)
    def run(body: PipelineRunRequest) -> PipelineRunResponse:
        """Run the named agents over the user input, in order."""
        try:
            messages = run_pipeline(body.user_input, body.agents, _llm())
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        return PipelineRunResponse(
            user_input=body.user_input,
            agent_names=body.agents,
            messages=[
                MessageOut(
                    id=m.id,
                    role=m.role,
                    content=m.content,
                    agent_name=m.agent_name,
                    created_at=m.created_at,
                )
                for m in messages
            ],
        )

    return app
