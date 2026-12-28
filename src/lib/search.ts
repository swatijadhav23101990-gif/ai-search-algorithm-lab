export type Algorithm = 'BFS' | 'DFS' | 'UCS' | 'DLS' | 'IDS' | 'GREEDY' | 'ASTAR';
export type Edge = { from: string; to: string; cost: number; undirected?: boolean };
export type Graph = { nodes: string[]; edges: Edge[]; heuristic: Record<string, number> };
export type TraceStep = {
  index: number; current: string | null; frontier: string[]; explored: string[];
  path: string[]; pathCost: number | null; explanation: string;
  g: Record<string, number>; h: Record<string, number>; f: Record<string, number>;
};
export type SearchResult = { algorithm: Algorithm; steps: TraceStep[]; found: boolean; path: string[]; cost: number | null; expanded: number; note: string };

type Entry = { node: string; path: string[]; cost: number; depth: number };
function neighbors(graph: Graph, node: string) {
  const out: { node: string; cost: number }[] = [];
  for (const e of graph.edges) {
    if (e.from === node) out.push({ node: e.to, cost: e.cost });
    if (e.undirected && e.to === node) out.push({ node: e.from, cost: e.cost });
  }
  return out;
}
function makeStep(index: number, current: string | null, frontier: Entry[], explored: string[], entry: Entry | null, graph: Graph, explanation: string): TraceStep {
  const g: Record<string, number> = {}, h: Record<string, number> = {}, f: Record<string, number> = {};
  for (const x of frontier) { g[x.node] = x.cost; h[x.node] = graph.heuristic[x.node] ?? 0; f[x.node] = g[x.node] + h[x.node]; }
  return { index, current, frontier: frontier.map(x => x.node), explored: [...explored], path: entry?.path ?? [], pathCost: entry?.cost ?? null, explanation, g, h, f };
}

export function runSearch(graph: Graph, algorithm: Algorithm, start: string, goal: string, depthLimit = 3): SearchResult {
  const steps: TraceStep[] = [];
  let expanded = 0;
  const h = (n: string) => graph.heuristic[n] ?? 0;
  const finish = (entry: Entry | null, note: string): SearchResult => ({ algorithm, steps, found: !!entry, path: entry?.path ?? [], cost: entry?.cost ?? null, expanded, note });

  if (algorithm === 'IDS') {
    for (let limit = 0; limit <= depthLimit; limit++) {
      const part = runSearch(graph, 'DLS', start, goal, limit);
      const offset = steps.length;
      steps.push(...part.steps.map((s, i) => ({ ...s, index: offset + i, explanation: `IDS depth limit ${limit}: ${s.explanation}` })));
      expanded += part.expanded;
      if (part.found) return { algorithm, steps, found: true, path: part.path, cost: part.cost, expanded, note: `Goal found at depth limit ${limit}. IDS repeats depth-limited search with increasing limits.` };
    }
    return finish(null, 'Goal not found within the configured iterative-deepening bound.');
  }

  const frontier: Entry[] = [{ node: start, path: [start], cost: 0, depth: 0 }];
  const explored = new Set<string>();
  const bestCost = new Map<string, number>([[start, 0]]);
  steps.push(makeStep(0, null, frontier, [], null, graph, `Initialize frontier with start node ${start}.`));
  let iteration = 0;
  while (frontier.length) {
    let index = 0;
    if (algorithm === 'UCS') index = frontier.reduce((best, x, i) => x.cost < frontier[best].cost ? i : best, 0);
    if (algorithm === 'GREEDY') index = frontier.reduce((best, x, i) => h(x.node) < h(frontier[best].node) ? i : best, 0);
    if (algorithm === 'ASTAR') index = frontier.reduce((best, x, i) => (x.cost + h(x.node)) < (frontier[best].cost + h(frontier[best].node)) ? i : best, 0);
    if (algorithm === 'DFS' || algorithm === 'DLS') index = frontier.length - 1;
    const current = frontier.splice(index, 1)[0];
    if (algorithm !== 'DLS' && explored.has(current.node)) continue;
    if (algorithm === 'DLS' && current.depth > depthLimit) continue;
    if (current.node === goal) {
      steps.push(makeStep(++iteration, current.node, frontier, [...explored, current.node], current, graph, `Goal ${goal} selected. Search terminates.`));
      return finish(current, 'Solution found.');
    }
    if (algorithm === 'DLS' && current.depth === depthLimit) {
      steps.push(makeStep(++iteration, current.node, frontier, [...explored], current, graph, `Depth limit ${depthLimit} reached at ${current.node}.`));
      continue;
    }
    explored.add(current.node); expanded++;
    const next = neighbors(graph, current.node);
    for (const n of next) {
      const newCost = current.cost + n.cost;
      if (algorithm === 'DLS' && current.depth + 1 > depthLimit) continue;
      if (algorithm === 'DLS') {
        if (!current.path.includes(n.node)) frontier.push({node:n.node,path:[...current.path,n.node],cost:newCost,depth:current.depth+1});
      } else if (algorithm === 'BFS' || algorithm === 'DFS') {
        if (!explored.has(n.node) && !frontier.some(x => x.node === n.node)) frontier.push({ node: n.node, path: [...current.path, n.node], cost: newCost, depth: current.depth + 1 });
      } else if ((algorithm === 'ASTAR' || !explored.has(n.node)) && newCost < (bestCost.get(n.node) ?? Infinity)) {
        if (algorithm === 'ASTAR') explored.delete(n.node);
        bestCost.set(n.node, newCost);
        const old = frontier.findIndex(x => x.node === n.node);
        const entry = { node: n.node, path: [...current.path, n.node], cost: newCost, depth: current.depth + 1 };
        if (old >= 0) frontier.splice(old, 1);
        frontier.push(entry);
      }
    }
    steps.push(makeStep(++iteration, current.node, frontier, [...explored], current, graph,
      `Expand ${current.node}; generate ${next.length} successor(s). ${frontier.length} node(s) remain in the frontier.`));
  }
  return finish(null, 'Frontier became empty; no solution was found.');
}

export const sampleGraph: Graph = {
  nodes: ['S', 'A', 'B', 'C', 'D', 'G'],
  edges: [
    { from: 'S', to: 'A', cost: 2 }, { from: 'S', to: 'B', cost: 4 },
    { from: 'A', to: 'C', cost: 2 }, { from: 'A', to: 'D', cost: 5 },
    { from: 'B', to: 'D', cost: 1 }, { from: 'C', to: 'G', cost: 4 }, { from: 'D', to: 'G', cost: 3 }
  ],
  heuristic: { S: 7, A: 5, B: 4, C: 3, D: 3, G: 0 }
};
