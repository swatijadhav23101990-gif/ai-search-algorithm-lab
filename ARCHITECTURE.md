# Architecture — AI Search Algorithm Learning Platform

## Product layers

1. **Learning experience (React UI)** — dashboard, navigation, simulator controls, trace tables, notes, quizzes and assignment views.
2. **Visualization layer** — graph canvas, node/edge states, search tree and execution trace rendering.
3. **Algorithm engine (TypeScript)** — pure search functions that accept a graph and return deterministic trace steps. This layer must not depend on React.
4. **Course content layer** — syllabus-aligned explanations, worked examples, glossary, quiz questions and assignment rubrics.
5. **Persistence layer (later)** — browser-local progress for the static version; optional API/database for authenticated cohorts and faculty reporting.

## Unit 2 module map

| Syllabus topic | Planned module | Current status |
|---|---|---|
| Problem formulation and state space | Problem setup / graph editor | Sample graph available; editor planned |
| BFS, DFS, UCS, DLS, IDS | Uninformed search lab | First implementation included |
| Heuristic search and heuristic functions | Heuristic explorer | Basic heuristic display included |
| Best-First and Greedy Best-First | Informed search lab | Greedy Best-First included |
| Means–Ends Analysis | Blocks World lab | Planned |
| A* | A* pathfinding lab | First implementation included |
| AO* | AND–OR graph lab | Planned |
| Algorithm analysis | Comparison and experiment report | Planned |
| Notes, quizzes, assignments | LMS layer | Navigation placeholders included |

## Core execution contract

`runSearch(graph, algorithm, start, goal, depthLimit)` returns a `SearchResult` with:
- `steps`: ordered snapshots of current node, frontier, explored set, path and cost estimates;
- `found`, `path`, `cost` and `expanded` summary values;
- `note`: a human-readable result message.

The UI consumes these snapshots to support reset, step-forward and run-to-completion controls. The engine can be tested independently from the visual interface.

## Deployment

The repository includes a GitHub Actions workflow that builds the Vite app and deploys `dist/` to GitHub Pages when code is pushed to `main`. In the GitHub repository, enable **Settings → Pages → Build and deployment → GitHub Actions**.

## Academic validation

Before student assessment use, add automated test cases for each algorithm and verify completeness, optimality, complexity and edge cases. The first prototype is an instructional foundation, not yet a validated grading engine.
