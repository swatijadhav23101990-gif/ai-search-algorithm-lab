import { useMemo, useState } from 'react';
import { runSearch, sampleGraph } from './lib/search';
import type { Algorithm, TraceStep } from './lib/search';

const algorithms: { id: Algorithm; label: string; family: string; description: string }[] = [
  { id: 'BFS', label: 'Breadth-First Search', family: 'Uninformed', description: 'Explores the shallowest frontier node first using a FIFO queue.' },
  { id: 'DFS', label: 'Depth-First Search', family: 'Uninformed', description: 'Explores the deepest available node first using a LIFO stack.' },
  { id: 'UCS', label: 'Uniform-Cost Search', family: 'Uninformed', description: 'Expands the node with the lowest accumulated path cost g(n).' },
  { id: 'DLS', label: 'Depth-Limited Search', family: 'Uninformed', description: 'Runs depth-first search with a maximum depth boundary.' },
  { id: 'IDS', label: 'Iterative Deepening Search', family: 'Uninformed', description: 'Repeats depth-limited search with progressively larger limits.' },
  { id: 'GREEDY', label: 'Greedy Best-First Search', family: 'Informed', description: 'Chooses the frontier node with the smallest heuristic h(n).' },
  { id: 'ASTAR', label: 'A* Search', family: 'Informed', description: 'Balances path cost and heuristic estimate: f(n) = g(n) + h(n).' }
];
const positions: Record<string, [number, number]> = { S: [70, 150], A: [220, 70], B: [220, 235], C: [390, 70], D: [390, 235], G: [555, 150] };
const navItems = ['Overview', 'Algorithm Lab', 'Learning Notes', 'Practice Quiz', 'Assignments'];

function GraphView({ step, path }: { step?: TraceStep; path: string[] }) {
  const explored = new Set(step?.explored ?? []); const frontier = new Set(step?.frontier ?? []); const pathSet = new Set(path);
  return <svg className="graph" viewBox="0 0 625 300" role="img" aria-label="Weighted search graph from S to G">
    {sampleGraph.edges.map((e, i) => { const a = positions[e.from], b = positions[e.to]; const chosen = path.includes(e.from) && path.includes(e.to) && path.indexOf(e.to) === path.indexOf(e.from) + 1; return <g key={i}><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className={chosen ? 'edge chosen' : 'edge'} /><text x={(a[0]+b[0])/2} y={(a[1]+b[1])/2-9} className="edge-label">{e.cost}</text></g>; })}
    {sampleGraph.nodes.map(n => { const [x,y] = positions[n]; const state = pathSet.has(n) ? 'chosen' : explored.has(n) ? 'explored' : frontier.has(n) ? 'frontier' : ''; return <g key={n}><circle cx={x} cy={y} r="25" className={`node ${state} ${n==='G'?'goal':''}`} /><text x={x} y={y+5} className="node-label">{n}</text><text x={x} y={y+43} className="heuristic">h={sampleGraph.heuristic[n]}</text></g>; })}
  </svg>;
}
function App() {
  const [active, setActive] = useState('Algorithm Lab');
  const [algorithm, setAlgorithm] = useState<Algorithm>('ASTAR');
  const [depth, setDepth] = useState(3);
  const [stepIndex, setStepIndex] = useState(0);
  const result = useMemo(() => runSearch(sampleGraph, algorithm, 'S', 'G', depth), [algorithm, depth]);
  const step = result.steps[Math.min(stepIndex, Math.max(0, result.steps.length-1))];
  const current = algorithms.find(a => a.id === algorithm)!;
  const reset = () => setStepIndex(0);
  const next = () => setStepIndex(i => Math.min(i+1, result.steps.length-1));
  const runAll = () => setStepIndex(Math.max(0, result.steps.length-1));
  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><div className="brand-mark">AI</div><div><b>Search Lab</b><small>T7473 · Artificial Intelligence</small></div></div>
      <div className="course-pill">UNIT 02 <span>PROBLEM SOLVING</span></div>
      <nav>{navItems.map((item, i) => <button key={item} className={`nav-item ${active===item?'active':''}`} onClick={()=>setActive(item)}><span>{['▦','⌘','▤','✓','▱'][i]}</span>{item}</button>)}</nav>
      <div className="sidebar-bottom"><div className="progress-label"><span>Unit progress</span><b>35%</b></div><div className="progress"><i /></div><small>7 algorithm foundations available</small></div>
    </aside>
    <main className="main"><header className="topbar"><div><div className="eyebrow">LEARNING SPACE / UNIT 2</div><h1>{active === 'Algorithm Lab' ? 'Interactive Algorithm Lab' : active}</h1></div><div className="top-actions"><span className="status-dot"/> <span>Student preview</span><div className="avatar">ST</div></div></header>
      {active === 'Algorithm Lab' ? <>
        <section className="welcome"><div><div className="eyebrow light">EXPERIMENT · VISUALIZE · UNDERSTAND</div><h2>See how AI finds<br/>a solution.</h2><p>Choose a search strategy, step through node expansion and inspect how the frontier changes.</p></div><div className="welcome-art"><div className="orbit o1"/><div className="orbit o2"/><div className="orbit-node n1">S</div><div className="orbit-node n2">A</div><div className="orbit-node n3">G</div><div className="orbit-core">✦</div></div></section>
        <section className="stat-grid"><div className="stat-card"><span>ALGORITHM FAMILY</span><b>{current.family}</b><small>Selected search strategy</small></div><div className="stat-card"><span>NODES EXPANDED</span><b>{result.expanded}</b><small>In the current execution</small></div><div className="stat-card"><span>SOLUTION COST</span><b>{result.cost ?? '—'}</b><small>{result.found ? 'Total accumulated edge cost' : 'No solution found yet'}</small></div><div className="stat-card"><span>EXECUTION STEPS</span><b>{result.steps.length}</b><small>Recorded trace states</small></div></section>
        <section className="lab-grid"><div className="panel graph-panel"><div className="panel-heading"><div><span className="eyebrow">LIVE VISUALIZATION</span><h3>Search graph</h3></div><span className="legend"><i className="lg explored"/> Explored <i className="lg frontier"/> Frontier <i className="lg chosen"/> Path</span></div><GraphView step={step} path={result.found && stepIndex===result.steps.length-1 ? result.path : []}/><div className="graph-caption"><span><b>Start:</b> S</span><span><b>Goal:</b> G</span><span><b>Weighted edges:</b> 7</span></div></div>
          <div className="panel control-panel"><div className="eyebrow">CONFIGURATION</div><h3>Choose algorithm</h3><label className="field-label">Search strategy</label><select value={algorithm} onChange={e=>{setAlgorithm(e.target.value as Algorithm);setStepIndex(0)}}>{algorithms.map(a=><option key={a.id} value={a.id}>{a.label}</option>)}</select><p className="algorithm-description">{current.description}</p><label className="field-label">Depth limit <b>{depth}</b></label><input type="range" min="1" max="6" value={depth} onChange={e=>{setDepth(Number(e.target.value));setStepIndex(0)}}/><div className="range-labels"><span>1</span><span>6</span></div><div className="formula-box">{algorithm==='ASTAR'?'f(n) = g(n) + h(n)':algorithm==='GREEDY'?'f(n) = h(n)':algorithm==='UCS'?'f(n) = g(n)':algorithm==='BFS'?'FIFO queue':algorithm==='DFS'?'LIFO stack':'Depth boundary = ℓ'}</div><div className="control-buttons"><button className="btn secondary" onClick={reset}>↺ Reset</button><button className="btn secondary" onClick={next} disabled={stepIndex>=result.steps.length-1}>Step →</button><button className="btn primary" onClick={runAll}>Run all ↗</button></div></div></section>
        <section className="detail-grid"><div className="panel trace-panel"><div className="panel-heading"><div><span className="eyebrow">EXECUTION TRACE</span><h3>Step-by-step reasoning</h3></div><span className="step-chip">STEP {Math.min(stepIndex+1,result.steps.length)} / {result.steps.length}</span></div><div className="trace-message">{step?.explanation ?? 'Press Step to begin the search.'}</div><div className="trace-columns"><div><label>FRONTIER</label><div className="token-list">{step?.frontier.map(n=><span className="token blue" key={n}>{n}</span>) ?? '—'}</div></div><div><label>EXPLORED SET</label><div className="token-list">{step?.explored.map(n=><span className="token green" key={n}>{n}</span>) ?? '—'}</div></div></div><div className="table-wrap"><table><thead><tr><th>Node</th><th>g(n)</th><th>h(n)</th><th>f(n)</th></tr></thead><tbody>{sampleGraph.nodes.map(n=><tr key={n}><td><b>{n}</b></td><td>{step?.g[n] ?? '—'}</td><td>{sampleGraph.heuristic[n]}</td><td>{step?.f[n] ?? '—'}</td></tr>)}</tbody></table></div></div>
          <div className="panel insight-panel"><span className="eyebrow">LEARNING INSIGHT</span><h3>What to observe</h3><ul><li>How the algorithm selects the next node.</li><li>How the frontier changes after expansion.</li><li>How heuristic values influence informed search.</li><li>Why different strategies can expand different nodes.</li></ul><div className="result-box"><span>RESULT</span><b>{result.found ? result.path.join(' → ') : 'Continue stepping'}</b><small>{result.found ? `Path cost: ${result.cost}` : result.note}</small></div></div></section>
      </> : <section className="panel placeholder"><div className="placeholder-icon">✦</div><h2>{active}</h2><p>This learning area is part of the platform roadmap. The first working release focuses on the interactive search simulator.</p><button className="btn primary" onClick={()=>setActive('Algorithm Lab')}>Open Algorithm Lab</button></section>}
      <footer>AI Search Algorithm Learning Platform <span>·</span> T7473 Artificial Intelligence <span>·</span> Unit 2 prototype v0.1</footer>
    </main>
  </div>;
}
export default App;
