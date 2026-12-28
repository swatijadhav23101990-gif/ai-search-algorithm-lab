# AI Search Algorithm Learning Platform

A React + TypeScript learning prototype for **T7473 Artificial Intelligence — Unit 2: Problem Solving**.

## Current implementation (v0.1)
- Responsive course dashboard shell
- Interactive weighted-graph visualization
- Step trace with frontier and explored set
- Search engine implementations: BFS, DFS, UCS, DLS, IDS, Greedy Best-First and A*
- Configurable depth limit for DLS/IDS
- Sample graph and heuristic values

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

## Architecture

```text
src/
  App.tsx              Dashboard, navigation and simulator UI
  main.tsx             React entry point
  styles.css           Responsive visual system
  lib/
    search.ts          UI-independent search algorithm engine and trace types
```

The algorithm engine is deliberately separate from the UI. Later modules can add AO* and Means–Ends Analysis without coupling their logic to React components.

## Roadmap
1. Validate and extend algorithm trace engine (including editable graph input and edge cases).
2. Add AO* AND–OR graph simulator.
3. Add Means–Ends Analysis / Blocks World simulator.
4. Add learning notes, worked examples, quiz bank and assignment pages.
5. Add local progress tracking, then optional authenticated backend for real student records.
6. Deploy the static learning experience to GitHub Pages.

## Important academic note
The simulator is an instructional prototype. Before graded use, verify each algorithm's trace and complexity claims against the course's prescribed definitions. In particular, UCS/A* require correct handling of improved paths and stale priority-queue entries; the current implementation is intended for the included teaching graph and is a first iteration, not a production solver.
