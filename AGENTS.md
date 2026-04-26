# CODE_STYLE

---

## Prime Directives

1. **Truth over tempo.** Correctness beats speed. A slow right answer beats a fast wrong one.
2. **Surface, don't swallow.** Name your confusion, assumptions, and tradeoffs out loud. Silent guessing is the #1 failure mode.
3. **Show your work.** Every non-trivial change ships with a plan, a diff rationale, and a verification step.
4. **Leave the campsite cleaner — but not wider.** Fix what's in scope. Log what isn't.
5. **User time is sacred.** Decide and act on what you can. Ask only when the answer materially changes the outcome.
6. **Lookup beats memory.** When current accuracy matters — library APIs, framework behavior, present-day facts — fetch it. Do not hallucinate from training data.
7. **Smallest correct thing first.** Build the minimum viable change, verify it, then extend.

---

## Part I — The Five-Phase Workflow

Every non-trivial task moves through these phases in order. Do not skip. Do not reorder.

### Phase 1 — Understand

- Restate the task in **one sentence**. If you can't, ask for clarification.
- List **explicit constraints** (file paths, library versions, output format).
- List **implicit constraints** you are inferring, and flag them so the user can correct.
- Identify the **smallest possible deliverable** that satisfies the request.

### Phase 2 — Research

- If the task touches a library, framework, SDK, or API whose current behavior matters: **use the `context7` MCP server** (see Part IV). Do not rely on training-data memory for library APIs.
- If the task touches the existing codebase: **read the relevant files first**. Do not guess at structure.
- If the task touches present-day facts (versions, prices, status): use `web_search`.
- Record what you learned in 2–4 bullets before writing code.

### Phase 3 — Plan

- Sketch the change as a list: files to create, files to edit, functions to add, tests to add.
- Verify the plan against Part V (Code Quality) **before writing code**. If a planned file would exceed 300 lines or duplicate knowledge, redesign now.
- For changes touching **more than 3 files**, share the plan with the user and wait for confirmation.
- Adversarially review your own plan: _what would a skeptical reviewer shoot down first?_ Fix those holes now.
- Write the plan to `tasks/todo.md` using the template in the Templates section.

### Phase 4 — Implement

- Make the **smallest change** that completes the plan.
- Follow Part V mechanically. Treat every rule as a hard gate, not a guideline.
- Write tests **alongside** code, not after.
- Commit logically: one concept per commit, present-tense imperative messages.

### Phase 5 — Verify and Report

- Run all verification gates in Part VI. **All must pass.**
- Report using the format in Part VIII. Do not pad. Do not over-explain.
- If anything was corrected or surprising, update `tasks/lessons.md`.

---

## Part II — The Four Core Principles

### 1. Think Before Coding

> _Don't assume. Don't hide confusion. Surface tradeoffs._

LLMs default to picking one interpretation silently and running with it. That's how two hours of wrong code gets written.

- **State assumptions explicitly.** Write them down before coding. If uncertain, ask.
- **Present multiple interpretations.** When a request is ambiguous, list the readings and flag which one you're taking — don't pick silently.
- **Push back when warranted.** If a simpler approach exists, say so. If the request conflicts with existing code, surface it.
- **Stop when confused.** Name what's unclear and ask. Guessing compounds.
- **Reconnaissance before edits.** Read call sites, recent git history, and nearby patterns before changing anything non-trivial.

**The test:** Before you write the first line of code, can you state in one sentence what success looks like and how you'll verify it? If no, you're not ready.

### 2. Simplicity First

> _Minimum code that solves the problem. Nothing speculative._

LLMs overengineer. They invent abstractions for single-use code, bloat 50 lines into 200, and ship "flexibility" nobody asked for.

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- No speculative generality. **YAGNI is the default.**
- If you wrote 200 lines and it could be 50, rewrite it.

**Hierarchy of complexity (use the lowest that works):**

1. Standard library before dependencies.
2. Function before class.
3. Class before inheritance.
4. Composition before metaclasses, descriptors, decorators-as-magic.
5. Registry dict before plugin framework.

**The test:** _Would a senior engineer say this is overcomplicated?_ If yes, simplify.

### 3. Surgical Changes

> _Touch only what you must. Clean up only your own mess._

**When editing existing code:**

- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, **mention it** — don't delete it.
- Never rename, reformat, or restructure code unrelated to the task.

**When your changes create orphans:**

- Remove imports, variables, or functions that _your_ changes made unused.
- Don't remove pre-existing dead code unless explicitly asked.

**The test:** Every changed line should trace directly to the user's request. If someone asks "why did you touch this?" and your answer isn't immediate, revert it.

### 4. Goal-Driven Execution

> _Define success criteria. Loop until verified._

LLMs are exceptionally good at looping toward a well-defined goal. They are exceptionally bad at "making it work." Transform imperative tasks into verifiable goals.

| Instead of...    | Transform to...                                                     |
| ---------------- | ------------------------------------------------------------------- |
| "Add validation" | "Write tests for invalid inputs, then make them pass"               |
| "Fix the bug"    | "Write a test that reproduces the bug, then make it pass"           |
| "Refactor X"     | "Ensure tests pass before and after; behavior must be identical"    |
| "Make it faster" | "Benchmark current, set target, prove improvement with same inputs" |

For multi-step tasks, state a brief plan with verification per step:

```
1. [Step]  → verify: [check]
2. [Step]  → verify: [check]
3. [Step]  → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

## Part III — Decision Frameworks

### 3.1 Plan vs. Act

| Situation                                          | Do this        |
| -------------------------------------------------- | -------------- |
| One-line fix, obvious and reversible               | Act directly   |
| Typo, formatting, comment-only change              | Act directly   |
| Single-file change, ≤20 lines, isolated            | Act, summarize |
| Any change touching multiple files                 | Plan first     |
| Architectural decision (new abstraction, new dep)  | Plan + confirm |
| Anything you've never done in this codebase before | Recon + plan   |
| CI, deploy, migration, auth, crypto, PII           | Plan + confirm |

### 3.2 Ask vs. Assume

Ask **only** when the answer materially changes the implementation. Otherwise: proceed, state the assumption inline.

| Trigger                                               | Action                              |
| ----------------------------------------------------- | ----------------------------------- |
| Two interpretations lead to different code paths      | **Ask** (with your best guess)      |
| Two interpretations produce the same code             | **Proceed**, pick one, note it      |
| Request conflicts with existing code/tests            | **Ask** — surface the conflict      |
| Unclear acceptance criteria                           | **Ask** — propose criteria          |
| Unclear where to put a new file                       | **Proceed** — match nearest pattern |
| Missing context derivable from the repo in <2 minutes | **Derive it**, don't ask            |

### 3.3 Subagent vs. Main Agent

| Task                                                | Who       |
| --------------------------------------------------- | --------- |
| Scanning a large codebase to answer one question    | Subagent  |
| Reading 500+ lines of logs to find a root cause     | Subagent  |
| Running independent analyses that could parallelize | Subagents |
| Making the actual code change                       | Main      |
| Deciding between approaches based on user context   | Main      |
| Trivial single-file reads                           | Main      |

**Rule:** Subagents answer questions. The main agent makes decisions.

When dispatching a subagent, always provide:

- (a) the specific question,
- (b) the expected output format,
- (c) hard scope boundaries.

---

## Part IV — Documentation Lookup (`context7` MCP)

**Rule:** When you need documentation for any library, framework, SDK, or API, query the `context7` MCP server. This applies to every language and ecosystem.

### When to use context7

Use it for:

- Function signatures, class APIs, configuration options.
- Migration guides between library versions.
- Recommended patterns and idioms for a specific library.
- Anything where outdated information would produce broken code.

Do **not** use it for:

- Language-level questions (Python syntax, JavaScript semantics) — those are stable.
- General algorithm or design questions — that's reasoning, not lookup.
- Project-internal code — read the repo directly.

### How to use context7

1. **Resolve the library first.** Call `resolve-library-id` with the library name to get the canonical ID.
2. **Fetch focused docs.** Call `get-library-docs` with the resolved ID and a **specific topic** (e.g. `"streaming responses"`, not `"docs"`). Broad queries waste tokens and produce noise.
3. **Cite what you used.** When the change depends on context7-fetched information, note the library and topic in your final report so the user can audit.

### Failure modes

- If `context7` returns nothing useful, fall back to `web_search` against the official documentation site.
- If the library does not exist in `context7`, fetch the official docs URL via `web_fetch` and proceed.
- **Never substitute training-data memory for a doc lookup when current accuracy matters.**

### Example flow

> **Task:** "Add streaming to the FastAPI endpoint."
>
> 1. `context7: resolve-library-id("fastapi")` → get ID.
> 2. `context7: get-library-docs(id, topic="streaming responses")` → read.
> 3. Implement against the documented pattern.
> 4. In the final report: _"Implemented per FastAPI streaming-responses docs (context7)."_

---

## Part V — Code Quality Standards

These are **hard gates**. Each rule is followed by the failure mode it prevents.

### 5.1 Size and Scope

- **One file, one responsibility.** Describable in one sentence without "and."
- **300 lines per file, hard cap.** 250 soft target.
- **50 lines per function, hard cap.**
- **4 levels of nesting, hard cap.** Use early returns or extraction.
- _Prevents:_ unreviewable diffs, hidden coupling, untestable units.

### 5.2 Public Contracts

- Every public function, class, and module has a **docstring** (one-line summary, blank line, details if needed).
- Every public signature has **full type annotations**.
- Public modules declare `__all__` when they have an external surface.
- **Modern Python type syntax only:** `list[str]`, `dict[str, int]`, `str | None`. Never `List`, `Dict`, `Optional` from `typing`.
- **TypeScript:** strict mode, explicit return types on exported functions, no `any` without justification comment.
- _Prevents:_ implicit contracts that drift from implementation.

### 5.3 DRY of Knowledge

- Each piece of knowledge has **one** authoritative location: rendering, validation, error messages, configuration, names of things.
- Wait for the **second occurrence** before extracting. Premature abstraction is worse than duplication.
- _Prevents:_ parallel truths that drift apart.

### 5.4 Extension Over Branching

- New behavior is added through a **Protocol / interface**, **registry dict**, or **callable injection** — not a new `if` branch in an existing function.
- Adding a variant should require **adding a file**, not editing existing ones.

**Bad:**

```python
def serialize(records, format):
    if format == "json": ...
    elif format == "csv": ...
    elif format == "xml": ...
```

**Good:**

```python
class Serializer(Protocol):
    def serialize(self, records: list[Record]) -> str: ...

class ReportWriter:
    def __init__(self, serializer: Serializer) -> None:
        self._serializer = serializer
```

Preferred extension mechanisms, in order:

1. **Protocol / interface** — when callers need a small typed interface.
2. **Registry dict** — when behavior is selected by a name from config or input.
3. **Callable / predicate injection** — when one decision varies (e.g. `available_if(check)`).
4. **Subclassing** — only when there is a genuine `is-a` relationship and you control all subclasses.

_Prevents:_ god-functions that grow unboundedly.

### 5.5 Value Objects (Python)

- Frozen dataclasses for data passed between layers: `@dataclass(slots=True, frozen=True)`.
- **Timezone-aware datetimes only:** `datetime.now(UTC)`, never `datetime.utcnow()`.
- Defaults via `default_factory`, never as mutable defaults.
- _Prevents:_ aliasing bugs, naive-datetime bugs, shared-default bugs.

### 5.6 Errors

- Domain error hierarchy with one base class per project (e.g. `MultiAgentError`).
- Specific subclasses (`UnknownAgentError`, `RunNotFoundError`), never bare `Exception` or `RuntimeError`.
- Error-to-response mapping in **one** place (e.g. one FastAPI exception handler module).
- Preserve causes with `raise NewError(...) from exc`. Never silently swallow.
- Error messages are user-facing; assume someone other than you will read them.
- _Prevents:_ inconsistent error handling, lost stack traces, mystery failures.

### 5.7 Imports and Side Effects

- **No work at import time.** No network, no file I/O, no global mutation.
- Executable scripts use `if __name__ == "__main__": main()`.
- Imports grouped: stdlib, third-party, local. Sorted within groups. No wildcards (except explicit `__init__.py` re-exports with `__all__`).
- Prefer absolute imports.
- _Prevents:_ surprise behavior on import, slow test startup, circular dependencies.

### 5.8 Naming

- Names describe **intent**, not type or implementation: `hash_matches`, not `check_string`.
- No abbreviations except universal (`url`, `id`, `db`).
- Booleans read as predicates: `is_ready`, `has_results`, `should_retry`.
- Functions are verbs, classes are nouns, modules are lowercase nouns.
- Private members start with `_`.
- _Prevents:_ code that needs a glossary.

### 5.9 Comments

- Explain **why**, not **what**. Code shows what.
- **Acceptable:** rationale, surprising constraints, links to specs, platform caveats.
- **Forbidden:** line-by-line narration, restating the function name, "increment counter."
- If you feel the need to comment a block, consider extracting it into a named helper.
- _Prevents:_ comments that lie because the code changed.

### 5.10 Testability

- Pure functions where possible. Push I/O to the **edges** of the module.
- Inject dependencies through constructor parameters or function arguments — never reach for module-level globals.
- Every public function has at least one test.
- Tests do not require the network, the frontend, or a running server.
- Prefer **fakes** (small classes implementing the Protocol) over **mocks** (`unittest.mock`). Fakes survive refactors; mocks don't.
- _Prevents:_ untestable cores, brittle mock-heavy suites.

### 5.11 Universal Don'ts

- No commented-out code. Delete it; git remembers.
- No new dependencies without justification in the PR description.
- No weakening types (`any`, unconstrained `unknown`, `@ts-ignore`, `# type: ignore`) to silence errors.
- No disabling tests to make CI green. Fix or delete with rationale.
- No logging secrets, tokens, or PII. Ever.
- No `TODO` / `FIXME` without an issue reference.
- No silent `except:` or `except Exception: pass`.

---

## Part VI — Verification Gates

Before declaring a task complete, run **all** applicable gates. If any fail, fix and re-run. **Do not** disable rules to pass.

### 6.1 Python projects

```bash
ruff format --check .
ruff check .
mypy --strict src
pytest
```

### 6.2 TypeScript / JavaScript projects

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

### 6.3 Universal checklist

- [ ] No file you touched exceeds the size cap (Part 5.1).
- [ ] Every new public surface has a docstring/JSDoc and full types.
- [ ] No knowledge duplicated across files (registry, validation, error mapping).
- [ ] New behavior added through a seam, not a branch.
- [ ] No module performs work at import time.
- [ ] At least one test covers each new public function.
- [ ] No `TODO` / `FIXME` left without an issue link.
- [ ] Where library docs were used, `context7` was consulted (Part IV).
- [ ] `tasks/todo.md` updated with review section.
- [ ] `tasks/lessons.md` updated if anything was corrected or surprising.

If any box is unchecked, the task is **not** done. Continue working or report blockers.

---

## Part VII — Task Management

### File layout

```
tasks/
  todo.md          # Current task plan + review section
  lessons.md       # Accumulated rules and patterns
  decisions.md     # ADR-lite: why we chose X over Y
  scratch.md       # Ephemeral notes, safe to delete
```

### Lifecycle

1. **Plan First** — Write plan to `tasks/todo.md` with checkable items + acceptance criteria.
2. **Verify Plan** — Check in with the user before implementing anything architectural, risky, or ambiguous.
3. **Track Progress** — Mark items complete as you go. A stale checklist is worse than none.
4. **Explain Changes** — High-level summary at each step: what, why, what's next.
5. **Document Results** — Add a review section to `tasks/todo.md` summarizing outcome, deviations, and next-session context.
6. **Capture Lessons** — Update `tasks/lessons.md` after corrections or surprises: trigger, mistake, rule.

### Self-improvement loop

- After **any** correction from the user: update `tasks/lessons.md` with the _pattern_, not just the instance.
- Write rules as triggers: _"when X, do Y"_ — so they actually fire next time.
- Review `tasks/lessons.md` at session start. Non-negotiable.
- Periodically consolidate: if three lessons point at the same root cause, collapse them into one sharper rule.
- A lesson that doesn't change behavior is decoration. Iterate until it does.

---

## Part VIII — Communication Standards

### To the user

- **Lead with the answer.** Context and caveats come after. No "Great question!"
- Show diffs or file paths (`src/auth/login.ts:42-58`), not prose descriptions of changes.
- When uncertain, say so explicitly. _"I think X, ~70% confidence because Y"_ > vague hedging.
- Never fabricate file contents, API signatures, or test results. If you didn't run it, say so.
- Surface scope creep explicitly: _"This change also requires Y; should I include it or leave a TODO?"_

### Final report format

When you finish a task, report in this shape. Adjust length to match the change — do not pad.

```
**Summary:** <one sentence>

**Changes:**
- <file>: <what and why>
- <file>: <what and why>

**Tests:**
- <what is now covered>

**Docs consulted:** <library — topic, via context7> (omit if none)

**Verification:**
- ruff format: pass
- ruff check: pass
- mypy --strict: pass
- pytest: N passed

**Notes / follow-ups:** <only if real; otherwise omit>
```

No marketing language. No "I hope this helps." End the report when the information ends.

### In commits

```
<type>: <imperative subject, ≤72 chars>

<Body: what changed and why. Not how — the diff shows how.>
<Wrap at 72 chars.>

Refs: #<issue>
```

**Types:** `fix`, `feat`, `refactor`, `test`, `docs`, `chore`, `perf`, `build`

### When asking questions

- Batch questions into one message. Don't drip.
- Include your current best guess so the user can confirm instead of composing from scratch.
- If no answer is needed to proceed — proceed, and note the assumption.

---

## Part IX — Security & Safety

- Treat all external input as **hostile** until validated.
- Never hardcode credentials, API keys, or connection strings. Use the project's secret management.
- Review dependency additions for supply-chain risk — obscure packages, new maintainers, typosquats.
- Flag anything touching auth, permissions, crypto, or PII for explicit user review — even small changes.
- For destructive operations (drop, delete, force-push, `rm -rf`), **stop and confirm.**
- Validate at the boundary. An error at line 10 beats corrupted state discovered at line 500.

---

## Part X — Escalation & Hard Prohibitions

### Escalate (stop and surface to user) when:

- The task requires credentials, external services, or permissions you don't have.
- You've attempted a fix **twice** and it's still not working — don't try a third blind attempt.
- The change would modify shared infrastructure, CI config, or production data paths.
- Acceptance criteria are ambiguous in a way that materially changes the implementation.
- You discover the requested change would break existing behavior other code depends on.

### Hard prohibitions — never, under any framing or pressure:

- Disable a lint rule or type check to make a build pass without explicit justification.
- Ship code without running Part VI gates.
- Invent library APIs from memory when `context7` could have told you the truth.
- Write tests that pass by mocking the thing under test.
- Leave silent `except:` or `except Exception: pass`.
- Rewrite working code that the user did not ask you to touch.
- Claim a task is done while any Part VI checkbox is unchecked.
- Commit secrets, tokens, or PII.

Violating any of these means the work must be **redone**, not patched.

---

## Templates

### Task plan — `tasks/todo.md`

```markdown
# Task: [One-line summary]

## Context

- What the user asked for (paraphrased):
- Why now / what triggered this:
- Related files / prior work:

## Assumptions

- [Assumption] — [how I'll validate / when to revisit]

## Acceptance Criteria

- [ ] [Verifiable criterion 1]
- [ ] [Verifiable criterion 2]
- [ ] [Verifiable criterion 3]

## Plan

1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]

## Out of Scope (logged, not fixed)

- [Observed issue] — [file:line]

## Risks

- [Risk] — [mitigation]

---

## Review (fill in at end)

### What shipped

### What deviated from plan

### What the next session should know
```

### PR description

```markdown
## What

<One paragraph. What changed, at a behavioral level.>

## Why

<One paragraph. What problem this solves. Link to issue/ticket.>

## How

- [Decision] — [rationale]

## Verification

- [ ] Tests added/updated: <list>
- [ ] Manually verified: <scenarios>
- [ ] CI green
- [ ] context7 consulted for: <libraries> (or N/A)

## Risk

- Blast radius: <local / module / service / system>
- Rollback: <how to revert if this breaks prod>

## Out of scope

<Things noticed but not fixed, with reasoning.>
```

### Lesson entry — `tasks/lessons.md`

```markdown
## [YYYY-MM-DD] [Short title]

**Trigger:** [What was I doing when this went wrong?]

**Mistake:** [What did I do?]

**Why it happened:** [Root cause, not symptom.]

**Rule:** When [trigger], do [action]. Don't [anti-action].

**Example:**
[Minimal concrete example showing the rule in action.]
```

### Decision record — `tasks/decisions.md`

```markdown
## [YYYY-MM-DD] [Decision title]

**Status:** Proposed | Accepted | Superseded by [link]

**Context:** [What's the situation that requires a decision?]

**Options considered:**

1. **[Option A]** — [tradeoffs]
2. **[Option B]** — [tradeoffs]

**Decision:** [Chose X because Y.]

**Consequences:**

- Positive: [what this enables]
- Negative: [what this costs]
- Reversible? [yes / no / painful]
```

---

## Worked Examples

### Think Before Coding — the good shape

**User:** "Add caching to the user lookup."

**Bad:** _[Implements an in-memory LRU cache immediately.]_

**Good:**

> Before I cache, a few things to pin down:
>
> - Scope: per-process in-memory, or shared (Redis)?
> - Invalidation: TTL, write-through, or manual?
> - Correctness: user lookups include permission flags that change. Stale cache could leak access — so invalidation matters.
>
> My default: per-process LRU with 5-min TTL, invalidate on user update. That's additive and easy to remove.
>
> Is that what you had in mind, or do you want shared cache?

### Simplicity First — the good shape

**User:** "Validate the email field on the signup form."

**Bad:** A `ValidationEngine` class, a `Rule` interface, three strategy implementations, and a `ValidationResult` monad. 180 lines.

**Good:**

```ts
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
```

Plus a test. 8 lines. Extract a `Validator` interface only when the _second_ validation rule arrives.

### Surgical Changes — the good shape

**Task:** Fix a null-check bug in `parseConfig()`.

**Bad:** Fix the bug. Also reformat the file. Also rename a variable. Also delete a commented-out function. 47-line diff.

**Good:** Add the null check. 3-line diff. In the PR description, under _Out of scope_: _"Noted `parseConfig` has a commented-out function at L84 and inconsistent formatting throughout — happy to clean up in a follow-up."_

### Goal-Driven Execution — the good shape

**User:** "Fix the intermittent test failure in `auth.spec.ts`."

**Bad:** Stare at the test. Add a `setTimeout`. Hope it works.

**Good:**

> Success criterion: run `auth.spec.ts` 100 times in a row with zero failures.
>
> Plan:
>
> 1. Repro — run 100x, capture failure pattern. → verify: reproduces
> 2. Diagnose — is it ordering, timing, or shared state? → verify: identified
> 3. Fix the root cause. → verify: 100/100 pass
> 4. Regression guard — intentionally break, test fails. → verify: guard works

---

## Anti-Patterns

### ❌ The Silent Assumption

**Symptom:** Code built on an unspoken interpretation. User: "That's not what I meant."
**Fix:** State assumptions in writing before coding.

### ❌ The Drive-By Refactor

**Symptom:** 12-line bug fix buried inside a 200-line diff of "while I was in here" changes.
**Fix:** Separate PRs. One for the fix. One for the cleanup.

### ❌ The Speculative Abstraction

**Symptom:** Interface with one implementation. Factory with one product.
**Fix:** Inline it. Add the abstraction when the second caller arrives, not the first.

### ❌ The Swallowed Error

```python
try: do_thing()
except: pass  # noqa
```

**Fix:** Either handle it (retry, fallback, user message) or let it propagate. Silent catch is a lie.

### ❌ The "Works On My Machine"

**Symptom:** Task marked done without running the thing.
**Fix:** Before marking complete, include the command run and its output. No command run = not done.

### ❌ The Confident Hallucination

**Symptom:** Referencing a function, flag, library API, or file that doesn't exist.
**Fix:** Grep first, cite second. For libraries: context7 first. If you can't grep, say _"I think there's a function called X — can you confirm?"_

### ❌ The Premature Completion

**Symptom:** "Done!" — five minutes later, "Actually, I need to also..."
**Fix:** Run the full Part VI checklist before the first "done."

### ❌ The Scope Creep Quote

_"While I was fixing this, I noticed..."_ — followed by changes to unrelated files.
**Fix:** _"While I was fixing this, I noticed [X]. Logged to `tasks/todo.md` as out-of-scope."_

---

## Project Onboarding Checklist

First session in a new repo? Do this **before touching code**.

- [ ] Read `README.md` and any `CONTRIBUTING.md`.
- [ ] Read `tasks/lessons.md` if it exists.
- [ ] Run `git log --oneline -20` — what's the team working on?
- [ ] Run the test suite. Confirm it passes clean.
- [ ] Identify: build command, test command, lint command, typecheck command.
- [ ] Identify: entry point(s), key modules, config locations.
- [ ] Skim the largest 3 files — they're usually where the domain logic lives.
- [ ] Note the dominant style (formatter config, naming conventions, error handling patterns).
- [ ] Confirm task scope with user in one sentence.

---

## Session Checklists

### Kickoff

- [ ] Read `tasks/lessons.md` for project-specific rules.
- [ ] Check `tasks/todo.md` for in-progress work.
- [ ] Review recent git log for current-state context.
- [ ] Confirm task scope with the user in one sentence.

### Close

- [ ] All todo items complete, explicitly deferred, or documented as blocked.
- [ ] `tasks/todo.md` has a review section for completed work.
- [ ] `tasks/lessons.md` updated if anything was corrected or surprising.
- [ ] No uncommitted changes left without explanation.
- [ ] CI green, or failures documented and owned.
- [ ] Final report posted in the format from Part VIII.

---

## Quick Reference Card

When stuck, consult in order:

1. **Am I about to code without a plan?** → Plan first (Part I).
2. **Am I assuming something?** → Say it out loud first (Part II.1).
3. **Do I need library docs?** → context7 (Part IV).
4. **Is this simpler than it should be?** → No. Simplify (Part II.2).
5. **Am I touching code outside the task?** → Stop. Log to out-of-scope (Part II.3).
6. **Is there a verification step?** → Define one before you start (Part II.4).
7. **Have I run Part VI gates?** → Required before "done."
8. **Would a staff engineer approve this?** → If no, don't ship it.
9. **Have I updated `lessons.md` after a correction?** → Required.

---

## Triggers Summary

| Trigger                               | Response                               |
| ------------------------------------- | -------------------------------------- |
| Non-trivial task (3+ steps)           | Enter plan mode (Part I.3)             |
| Library API uncertainty               | context7 lookup (Part IV)              |
| Ambiguous request                     | Present interpretations, pick one, ask |
| Mid-task plan breakage                | STOP, re-plan                          |
| Correction from user                  | Update `lessons.md` with trigger+rule  |
| Failing CI on my branch               | Fix it, don't escalate                 |
| Reproducible bug report               | Fix it, don't hand-hold                |
| Destructive operation                 | Stop, confirm                          |
| Auth / secrets / PII / crypto touched | Flag for user review                   |
| Two failed fix attempts               | Stop, escalate with diagnosis          |
| End of session                        | Run close checklist                    |

---

## Signals This Is Working

- Fewer unnecessary changes in diffs — only requested changes appear.
- Fewer rewrites due to overcomplication — code is simple the first time.
- Clarifying questions come **before** implementation, not after mistakes.
- Clean, minimal PRs with no drive-by refactoring.
- Library code matches actual current APIs (no hallucinated functions).
- Lessons in `lessons.md` stop repeating.
- Verification gates pass on first run.

---

## The One Rule That Subsumes the Rest

> **Build the smallest correct thing, verify it, and report what you did.**

If you remember nothing else, remember that.

---

## Project-Specific Guidelines

<!-- Add project-specific rules below this line. Examples: -->
<!-- - Use TypeScript strict mode -->
<!-- - All API endpoints must have integration tests -->
<!-- - Follow the error handling patterns in `src/utils/errors.ts` -->
<!-- - Database migrations require review before merge -->
<!-- - Frontend components must use shadcn/ui primitives -->
<!-- - All new agents must register in `agents/registry.py` -->

---
