# multi-agent-python

A small multi-agent system, kept minimal so it stays easy to learn.

[![CI](https://img.shields.io/github/actions/workflow/status/mohamed-elkholy95/multi-agent-system/ci.yml?branch=master&label=CI&logo=github&style=flat-square)](https://github.com/mohamed-elkholy95/multi-agent-system/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

[![Python 3.13](https://img.shields.io/badge/Python-3.13-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![OpenAI](https://img.shields.io/badge/OpenAI-API-412991?style=flat-square&logo=openai&logoColor=white)](https://platform.openai.com/)
[![uv](https://img.shields.io/badge/uv-managed-DE5FE9?style=flat-square&logo=astral&logoColor=white)](https://docs.astral.sh/uv/)
[![Pydantic](https://img.shields.io/badge/Pydantic-v2-E92063?style=flat-square&logo=pydantic&logoColor=white)](https://docs.pydantic.dev/)

[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind v4](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Bun](https://img.shields.io/badge/Bun-1.x-000000?style=flat-square&logo=bun&logoColor=white)](https://bun.sh/)

[![Ruff](https://img.shields.io/badge/Ruff-clean-FCC624?style=flat-square&logo=ruff&logoColor=black)](https://docs.astral.sh/ruff/)
[![Mypy strict](https://img.shields.io/badge/mypy-strict-2A6DB2?style=flat-square)](http://mypy-lang.org/)
[![Pytest](https://img.shields.io/badge/Pytest-passing-0A9EDC?style=flat-square&logo=pytest&logoColor=white)](https://docs.pytest.org/)
[![Vitest](https://img.shields.io/badge/Vitest-passing-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)

---

## What it is

Four LLM-powered agents — Researcher, Writer, Coder, Reviewer — composed into a sequential pipeline, exposed over a FastAPI HTTP surface, with a React + Vite + Tailwind frontend that lets you run a pipeline and watch each agent's reply appear.

Designed as a **learning artifact**: every concept fits in one screen, every file is reviewable in one sitting, and the package follows a strict style guide (frozen value objects, Protocol-based dependency injection, no work at import time, modern Python type syntax, full mypy strict).

## Architecture

```
┌─ Frontend (React 19 · Vite · Tailwind v4) ─────────────────────────────┐
│   Dashboard · Run Pipeline · Agents                                    │
└────────────────────┬───────────────────────────────────────────────────┘
                     │  HTTP/JSON  (Vite proxies /api → :8000)
┌────────────────────▼───────────────────────────────────────────────────┐
│  FastAPI app  (src/multi_agent/app.py)                                 │
│    GET  /health        GET /agents       POST /pipelines/run           │
└────────────────────┬───────────────────────────────────────────────────┘
                     │
┌────────────────────▼───────────────────────────────────────────────────┐
│  pipeline.py · agent.py · messages.py · llm.py                         │
│      run_pipeline()                                                    │
│        ├─ AGENT_REGISTRY → Researcher · Writer · Coder · Reviewer      │
│        └─ each agent.process() ──► LLMClient                           │
│                                      ├─ OpenAIClient (real)            │
│                                      └─ StubLLMClient (no API key)    │
└────────────────────────────────────────────────────────────────────────┘
```

## Backend layout

Five small files under `src/multi_agent/`:

| File | Responsibility | LOC |
|---|---|---|
| `messages.py` | `AgentMessage` frozen dataclass | 24 |
| `llm.py` | `LLMClient` Protocol + OpenAI + Stub | 58 |
| `agent.py` | `BaseAgent` + 4 agents + `AGENT_REGISTRY` | 95 |
| `pipeline.py` | `run_pipeline(user_input, names, llm)` | 37 |
| `app.py` | FastAPI app, all 3 routes inline | 110 |

Total: **324 lines of source** + 144 lines of tests.

## Quick start

```bash
# Backend
uv sync --extra dev
uv run pytest                                                # 14 tests
uv run uvicorn multi_agent.app:create_app --factory --reload # http://127.0.0.1:8000

# Frontend
cd frontend
bun install
bun run dev                                                  # http://localhost:5173
```

The frontend's Vite dev server proxies `/api/*` to `127.0.0.1:8000`, so just open `http://localhost:5173` and run a pipeline.

## Configuration

| Env var | Default | Notes |
|---|---|---|
| `OPENAI_API_KEY` | _(unset)_ | If unset, the app falls back to `StubLLMClient` and stays fully runnable with no external calls. |
| `OPENAI_MODEL` | `gpt-5.4-nano` | Any chat-completions model your key supports. |

Copy `.env.example` to `.env` to get started.

## API

```http
GET  /health
GET  /agents
POST /pipelines/run    { "user_input": "...", "agents": ["researcher", "writer"] }
```

Example:

```bash
curl -s -X POST http://localhost:8000/pipelines/run \
  -H 'Content-Type: application/json' \
  -d '{"user_input":"Outline a REST endpoint.","agents":["researcher","writer","coder","reviewer"]}'
```

## Quality gates (all green in CI)

```bash
# Backend
ruff format --check .
ruff check .
mypy --strict src tests
pytest

# Frontend
bun run lint
bun run typecheck
bun run test
bun run build
```

## Adding an agent

The whole point of the registry pattern: extension is mechanical.

1. Add a class to `src/multi_agent/agent.py`:
   ```python
   class CriticAgent(BaseAgent):
       name = "critic"
       description = "Pokes holes in everything."
       system_prompt = "You are the Critic. Identify weak spots in the conversation."
   ```
2. Add it to `AGENT_REGISTRY` in the same file.
3. Add a test.

No edits to routes, services, factory, or workflow code — there is none.

## License

MIT
