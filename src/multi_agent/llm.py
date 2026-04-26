"""Language-model client: a tiny Protocol with two implementations.

- :class:`OpenAIClient` calls OpenAI's chat-completions API.
- :class:`StubLLMClient` returns a deterministic placeholder so the app
  is runnable without an API key (useful for tests and demos).

Agents depend on the Protocol, never on the concrete class — that is the
educational point of this module.
"""

from __future__ import annotations

from typing import Protocol

from openai import OpenAI

__all__ = ["LLMClient", "OpenAIClient", "StubLLMClient"]


class LLMClient(Protocol):
    """Single-method protocol every agent talks to."""

    def complete(self, system_prompt: str, user_input: str) -> str:
        """Return the assistant's reply for ``user_input``."""


class OpenAIClient:
    """Wraps the official OpenAI SDK with a one-method surface."""

    def __init__(
        self,
        *,
        api_key: str | None = None,
        model: str = "gpt-5.4-nano",
    ) -> None:
        """Build a client; falls back to ``OPENAI_API_KEY`` env var."""
        self._client = OpenAI(api_key=api_key) if api_key else OpenAI()
        self._model = model

    def complete(self, system_prompt: str, user_input: str) -> str:
        """Send the prompt + user input and return the assistant text."""
        response = self._client.chat.completions.create(
            model=self._model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_input},
            ],
        )
        return response.choices[0].message.content or ""


class StubLLMClient:
    """Echoes the system prompt label and the user input. No network calls."""

    def complete(self, system_prompt: str, user_input: str) -> str:
        """Return a deterministic transformation of the inputs."""
        label = system_prompt.split("\n", 1)[0][:40] or "(no system prompt)"
        return f"[stub: {label}] {user_input}"
