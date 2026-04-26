"""A small multi-agent system, kept minimal so it stays easy to learn.

Read the modules in this order:

1. :mod:`messages` — the value object every agent passes around.
2. :mod:`llm`      — the language-model seam (OpenAI + a deterministic stub).
3. :mod:`agent`    — :class:`BaseAgent` and the four built-in agents.
4. :mod:`pipeline` — runs a list of agents over a user task.
5. :mod:`app`      — wraps it all in a FastAPI app.
"""

__all__ = ["__version__"]

__version__ = "0.1.0"
