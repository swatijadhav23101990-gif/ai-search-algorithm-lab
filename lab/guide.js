(function(root){
'use strict';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Short, beginner-first explanations are shared by the simulation and PPT examples.
const guides={
 BFS:{
  name:'Breadth-First Search (BFS)',definition:'BFS explores all states one move away, then two moves away, then three. It searches level by level using a FIFO queue (first in, first out).',
  analogy:'To find a person in a social network, check direct friends first, then friends of friends.',
  steps:['Put the start state in the queue (OPEN).','Remove the first state and check the goal. If not the goal, add undiscovered neighbours at the end.','Repeat until the goal is found or the queue is empty.'],
  example:'If A has children B and C, and B has child D, the visit order is A → B → C → D.',
  watch:'Watch the first row of OPEN: the oldest waiting state is selected. Depth increases level by level.',
  use:'Unweighted shortest paths, friend networks, minimum number of moves.',limit:'Finds a minimum-depth solution when every move has equal cost; may use substantial memory.'
 },
 DFS:{
  name:'Depth-First Search (DFS)',definition:'DFS follows one branch as deeply as possible before trying another branch. It uses a LIFO stack (last in, first out).',
  analogy:'Explore one corridor of a maze to its end. If it is a dead end, backtrack and try another corridor.',
  steps:['Put the start state on the stack (OPEN).','Remove the top state, check the goal, then put undiscovered neighbours on the stack.','Continue along a branch; when it ends, return to another waiting state.'],
  example:'For A with children B and C, and B with child D, visiting B first gives A → B → D → C.',
  watch:'Watch the top of the stack and the highlighted branch. DFS does not choose a state using g or h.',
  use:'Maze exploration, checking reachability, backtracking problems.',limit:'With a visited set on a finite graph it terminates, but it need not return the shortest path.'
 },
 UCS:{
  name:'Uniform-Cost Search (UCS)',definition:'UCS chooses the waiting state whose total path cost from the start, g(n), is smallest. It uses a priority queue, not a normal FIFO queue.',
  analogy:'To find an inexpensive route, prioritize the candidate whose journey so far has the lowest total cost.',
  steps:['Start with g(start) = 0.','Choose the OPEN entry with the lowest g. Add each legal edge cost to g to obtain the neighbour’s new cost.','Keep or update the cheaper route to each state. Stop when the goal is selected.'],
  example:'A direct route costing 8 loses to a two-edge route costing 2 + 3 = 5. UCS prefers the total cost 5.',
  watch:'Compare the g column, not depth or h. The first row has the lowest known cost from the start.',
  use:'Least-cost routes, transport planning, networks with different nonnegative edge costs.',limit:'Optimal on finite graphs with nonnegative edge costs; may explore many states.'
 },
 DLS:{
  name:'Depth-Limited Search (DLS)',definition:'DLS is DFS with a maximum allowed depth L. At the limit it checks the goal but does not generate deeper states.',
  analogy:'Search a folder tree only up to three levels deep; do not enter a fourth level.',
  steps:['Set the depth limit L and put the start at depth 0.','Follow DFS using a stack. Test the goal before expanding.','If current depth equals L, cut off that branch and try another; never descend below the limit.'],
  example:'At L = 2, a goal at depth 3 cannot be found in that run. Raise the limit to explore deeper.',
  watch:'Observe the Depth column and messages about the limit. A cutoff is not proof that no goal exists.',
  use:'Bounded-depth exploration when a reasonable search limit is known.',limit:'May miss a solution deeper than the selected limit; not generally optimal.'
 },
 IDS:{
  name:'Iterative Deepening Search (IDS)',definition:'IDS repeats depth-limited DFS with limits 0, 1, 2, 3 and so on. It combines level-by-level solution depth with depth-first memory use.',
  analogy:'First search only the starting state, then up to one move, then two moves, increasing the limit each time.',
  steps:['Run DLS with limit 0.','If the goal is not found, clear the current pass and run DLS again with limit 1, then 2, and so on.','Stop on finding the goal or reaching the maximum limit set for this lab.'],
  example:'A goal two moves away is not found at limits 0 and 1, but is found at limit 2 if the search covers that depth.',
  watch:'The Depth limit indicator increases and some states appear again. Repetition is intentional.',
  use:'Unknown solution depth when memory is limited.',limit:'Finds a shallowest goal if allowed to reach it under finite branching; repeated work can be costly.'
 },
 GREEDY:{
  name:'Greedy Best-First Search',definition:'Greedy search uses a heuristic h(n), an estimate of how far a state is from the goal. It expands the state with the smallest h.',
  analogy:'Choose the route that appears closest to the destination, even if the journey may ultimately cost more.',
  steps:['Estimate h for each candidate state.','Choose the OPEN entry with the smallest h and expand it.','Repeat until the goal is selected or the frontier is empty.'],
  example:'If B has g = 8 and h = 1, while C has g = 2 and h = 3, Greedy picks B because 1 < 3.',
  watch:'Only h determines priority. The displayed g and f values are for comparison, not Greedy’s selection rule.',
  use:'Fast goal-directed exploration, navigation with a useful heuristic.',limit:'Can find a nonoptimal route because it ignores the cost already travelled.'
 },
 ASTAR:{
  name:'A* Search',definition:'A* combines the actual cost from the start, g(n), and the estimated remaining cost, h(n). It selects the smallest f(n) = g(n) + h(n).',
  analogy:'Compare routes by adding the travel cost already incurred to the estimated remaining travel cost.',
  steps:['Set g(start) = 0, estimate h, and calculate f = g + h.','Choose the OPEN entry with minimum f. For each neighbour, calculate new g, h and f.','Update a state if a cheaper path is found. Test the goal when the state is selected.'],
  example:'For B, g = 8 and h = 1 gives f = 9. For C, g = 2 and h = 3 gives f = 5. A* picks C even though its h is larger.',
  watch:'Read g, h and f in the table. The highlighted first row is the next candidate; ties use the implemented discovery order.',
  use:'Pathfinding in games, map routes, warehouse robots.',limit:'Optimal under suitable cost and heuristic conditions (e.g. admissible h with reopening). Overestimating h can produce a suboptimal route.'
 },
 AO:{
  name:'AO* Search (AND–OR Search)',definition:'AO* searches problems that have alternative ways to solve a goal (OR) and sets of subproblems that must all be solved (AND).',
  analogy:'Repairing a computer may require both hardware and software repairs (AND), or replacing it may be an alternative (OR).',
  steps:['Start with estimated costs for the subproblems.','For an AND alternative, add required child costs and action costs. For OR, compare alternatives and select the minimum.','Expand an unsolved part of the marked solution, revise costs back to the root, and repeat until the marked solution is solved.'],
  example:'One plan needs two tasks costing 3 and 4: AND = 7. An alternative plan costs 9: OR chooses 7, assuming no extra action costs.',
  watch:'Match the marked alternatives on the left with updated H values on the right. Observe how the root value changes.',
  use:'Planning, diagnosis, and decomposing a goal into multiple required tasks.',limit:'The displayed examples use finite acyclic AND–OR graphs and specified additive costs.'
 },
 MEA:{
  name:'Means–Ends Analysis (MEA)',definition:'MEA compares the current state with the desired goal, identifies a difference, and chooses an action to reduce that difference. If necessary, it creates subgoals first.',
  analogy:'To stack B on C when A is on B, first remove A from B. Clearing B is a subgoal.',
  steps:['Compare current state with the goal and identify a difference.','Choose an operator that helps reduce the difference. If its preconditions are not satisfied, make a subgoal.','Complete the subgoal, apply the operator, and repeat until the goal is achieved.'],
  example:'To put B on C, first clear A from B. Then move B onto C and finally place A back on B.',
  watch:'Watch the current arrangement, subgoal, and changing goal difference. A temporary step may increase a numeric difference to make progress possible.',
  use:'Planning, blocks-world tasks, robot action sequencing.',limit:'A planning heuristic, not a guarantee of a shortest or optimal plan.'
 }
};
function render(key){
 const g=guides[key];if(!g)return '';
 return '<div class="algorithm-guide" data-algorithm="'+escape(key)+'"><h3>Understand '+escape(g.name)+'</h3><p class="algorithm-definition">'+escape(g.definition)+'</p><p class="algorithm-analogy"><b>Real-life analogy:</b> '+escape(g.analogy)+'</p><details class="algorithm-guide-details"><summary>How it works · example, steps and limitations</summary><div class="algorithm-guide-body"><div><h4>How it works</h4><ol>'+g.steps.map(x=>'<li>'+escape(x)+'</li>').join('')+'</ol></div><div><h4>Simple example</h4><p>'+escape(g.example)+'</p><h4>What to observe in the simulation</h4><p>'+escape(g.watch)+'</p></div><div><h4>Where to use it</h4><p>'+escape(g.use)+'</p><h4>Important limitation</h4><p>'+escape(g.limit)+'</p></div></div></details></div>';
}
// Explain the existing stable priority queue, without changing the search order.
function priorityReason(mode,frontier,format=n=>n){
 const label={GREEDY:'h',UCS:'g',ASTAR:'f'}[mode];
 if(!label||!frontier?.length)return '';
 const score=x=>mode==='GREEDY'?x.h:mode==='UCS'?(x.g??x.cost):x.f;
 const first=frontier[0],value=score(first),name=x=>String(format(x.node));
 const display=v=>String(Number(v.toFixed(2)));
 const tied=frontier.filter(x=>score(x)===value);
 if(tied.length>1){
  const names=tied.slice(0,3).map(name).join(' and ')+(tied.length>3?' and others':'');
  return 'Tie: '+names+' have the same '+label+' = '+display(value)+'. Select '+name(first)+' because its entry was added to OPEN first among the tied candidates (insertion order).';
 }
 if(frontier.length===1)return 'Only one state is waiting in OPEN: '+label+' = '+display(value)+'.';
 const second=frontier[1],other=score(second);
 if(display(value)===display(other))return 'Select '+name(first)+' because its unrounded '+label+' ('+value+') is smaller than '+name(second)+' ('+other+'). The table rounds these values.';
 return 'Select '+name(first)+' because '+label+' = '+display(value)+' is smaller than '+name(second)+' ('+label+' = '+display(other)+').';
}
// Explain selection, generated moves and stopping conditions from actual trace entries.
function selectionReason(mode,frontier,format=n=>n,depthLimit){
 if(!frontier?.length)return '';
 const priority=priorityReason(mode,frontier,format);if(priority){const x=frontier[0],g=x.g??x.cost;return priority+(mode==='ASTAR'?' A* uses f = g + h (g = '+Number(g.toFixed(2))+', h = '+Number(x.h.toFixed(2))+', f = '+Number(x.f.toFixed(2))+', rounded if needed).':mode==='GREEDY'?' Greedy uses h only, not the cost already travelled.':' UCS uses g only, not the remaining estimate.');}
 const first=frontier[0],name=String(format(first.node)),depth=first.path.length-1;
 if(mode==='BFS')return 'Select '+name+' at depth '+depth+' because it is first in the FIFO queue (earliest added). '+(frontier.length>1?'Other waiting states stay in the queue.':'It is the only waiting state.');
 if(['DFS','DLS','IDS'].includes(mode)){
  return 'Select '+name+' at depth '+depth+' because it is on top of the LIFO stack (last pushed). '+(mode==='DFS'?'Continue this branch before returning to other waiting branches.':'This pass is restricted to depth '+depthLimit+'; the goal is checked before expanding children.');
 }
 return '';
}
function movePanel(rows){return '<div class="move-justification"><h4>Understand this move</h4>'+rows.filter(r=>r[1]).map(([label,body])=>'<p><b>'+escape(label)+':</b> '+escape(body)+'</p>').join('')+'</div>';}
function graphMove(mode,s,prev,next,format=n=>n,depthLimit,options={}){
 const key=v=>typeof v==='object'&&v!==null?v.node:v;
 const current=key(s.current),present=current!==null&&current!==undefined;
 const name=x=>String(format(x)),limit=s.iteration??depthLimit;
 const passChanged=mode==='IDS'&&prev&&prev.iteration!==s.iteration;
 const prior=prev?.frontier||[];
 let why=present&&prior.length&&prior[0].node===current&&!passChanged?selectionReason(mode,prior,format,limit):'';
 if(!why&&present)why='Inspect '+name(current)+' as the selected search state.';
 if(!present&&s.frontier.length)why=passChanged?'Start a fresh depth-limited pass with limit '+limit+'. Reset OPEN to the start; the earlier pass did not find the goal.':'Put the start state in OPEN. No search move has been made yet.';
 if(!present&&!s.frontier.length)why=options.capped?'The teaching expansion cap was reached; no outcome is claimed.':options.complete?'All reachable waiting states have been processed.':'The waiting list is empty; this pass has no more states to expand.';
 const path=s.path||s.current?.path||[];
 let interpretation='';
 if(present&&path.length>1&&prev&&key(prev.current)!=null&&key(prev.current)!==path[path.length-2])interpretation='This selects a saved search branch, not a physical movement from the previously selected node. Its parent is '+name(path[path.length-2])+'.';
 let outcome='';
 if(options.parity){outcome=present?'These are legal first moves only. The initial and target boards have different inversion parity, so no legal move sequence reaches the target.':'Inspect the initial board before showing its legal first moves.';}
 else if(s.event==='goal'||options.goal)outcome='The selected state equals the goal. Return its path; do not generate successors.';
 else if(s.event==='cutoff'||(present&&['DLS','IDS'].includes(mode)&&path.length-1>=limit&&!s.children))outcome='The selected state is at depth '+(path.length-1)+', the limit '+limit+'. The goal test failed; do not generate deeper states. Backtrack to a saved branch if one remains.';
 else if(s.children){const added=s.children.filter(c=>c.reason==='Added to OPEN'),skipped=s.children.filter(c=>c.reason!=='Added to OPEN'); const summarize=items=>items.slice(0,4).map(c=>name(c.node)).join(', ')+(items.length>4?' and '+(items.length-4)+' more':'');
  outcome=added.length?'Add '+summarize(added)+' to OPEN.':'No new state can be added to OPEN.';
  if(skipped.length)outcome+=' Skip '+skipped.slice(0,4).map(c=>name(c.node)+' ('+c.reason.replace(/^Skip: /,'')+')').join('; ')+(skipped.length>4?' and others':'')+'.';
  if(options.unsafe)outcome+=' Unsafe moves are excluded.';
 }
 let following='';
 if(next&&mode==='IDS'&&next.iteration!==s.iteration)following='This pass is exhausted. Restart from the start at depth limit '+next.iteration+'.';
 else if(options.parity&&present)following='Stop after inspecting the legal first moves; the parity mismatch prevents a solution.';
 else if(s.done&&(!next||options.goal))following='Search finished; no further selection.';
 else if(s.frontier.length)following=selectionReason(mode,s.frontier,format,limit);
 else if(next)following='No states remain in OPEN. Finish this pass.';
 else following='No states remain in OPEN.';
 return {why,outcome,following,interpretation,html:movePanel([['Why this state was selected',why],['What happened',outcome],['Search vs. physical movement',interpretation]])};
}
function aoMove(s,prev,root,arcs,alternatives,labels={},done=false){
 const name=n=>labels[n]?n+' ('+labels[n]+')':n;
 function route(frame){if(!frame||frame.solved.includes(root))return [];let n=root,r=[n],guard=0;while(frame.expanded.includes(n)&&guard++<100){const a=arcs[n]?.[frame.marks[n]];const child=a?.find(k=>!frame.solved.includes(k));if(!child)break;n=child;r.push(n);}return r;}
 function compare(n){const a=alternatives[n]||[],i=s.marks[n];if(!a.length||i==null)return '';const line=x=>x.kids.map(name).join(' AND ')+': '+(x.expression?x.expression+' = ':'')+x.total;
 const best=a[i],ties=a.filter(x=>x.total===best.total).length;
 return a.map(line).join('; ')+'. Mark '+best.kids.map(name).join(' AND ')+' because '+(a.length===1?'it is the only alternative':ties>1?'it ties for the lowest cost and appears first in the listed alternatives':'its total estimated cost is the lowest')+'.'+(best.kids.length>1?' All AND children must be solved.':'');}
 const prior=route(prev),current=s.current;
 let why=current==null?'Initialize estimated costs; terminal tasks are already solved.':current===root?'Expand the root to compare its possible solution alternatives.':'Follow the previously marked cheapest solution: '+prior.map(name).join(' → ')+'. Expand '+name(current)+' because it is the first unsolved part on that marked branch.';
 let outcome=current!=null?compare(current):'',rootUpdate=current!=null&&current!==root?compare(root):'';
 const next=route(s);
 return movePanel([['Why this state was selected',why],['Compare alternatives',outcome],['Re-evaluate root',rootUpdate],['Root cost',prev?prev.values[root]+' → '+s.values[root]:'Initial H = '+s.values[root]],['Next move',done?'Marked solution is solved; stop.':next.length?'Follow '+next.map(name).join(' → ')+' and expand '+name(next.at(-1))+'.':'No further unsolved part on the marked branch.']]);
}
function blockMove(s,prev,next,top,base){
 const relations=state=>{const pairs=state.stacks.flatMap(a=>a.slice(1).map((b,i)=>b+' on '+a[i]));return [top+' on B','B on '+base].filter(r=>!pairs.includes(r));};
 const why=state=>{const missing=relations(state);if(!missing.length)return 'Both goal relations are satisfied.';if(state.stacks.some(a=>a.includes('B')&&a.at(-1)!=='B')&&missing.includes('B on '+base))return 'B must go on '+base+', but '+top+' is on B. Move '+top+' to an empty stack to clear B first.';if(missing.includes('B on '+base))return 'B is now clear and '+base+' is clear. Move B onto '+base+' to satisfy that goal relation.';return 'B is now on '+base+'. Move '+top+' onto the clear B to restore the remaining goal relation.';};
 const remaining=relations(s);
 return movePanel([['Why this move was made',prev?why(prev):'Inspect the initial stacks and compare them with the target.'],['Difference from goal',prev?(2-relations(prev).length)+' → '+(2-remaining.length)+' of 2 goal relations satisfied.':(2-remaining.length)+' of 2 goal relations satisfied.'],['Next move',next?why(s):'Both goal relations are satisfied; stop.']]);
}
function robotMove(s,prev,next){
 const distance=x=>Math.abs(x.at[0]-x.goal[0])+Math.abs(x.at[1]-x.goal[1]);
 return movePanel([['Why this move was made',s.msg],['Difference from goal',prev?'Manhattan distance '+distance(prev)+' → '+distance(s)+(distance(s)>distance(prev)?'. The temporary increase enables the wall-clearing subgoal.':'.'):'Initial Manhattan distance '+distance(s)+'.'],['Next move',next?next.operator+': '+next.msg:'Goal reached; stop.']]);
}

root.AlgorithmGuide={guides,render,priorityReason,selectionReason,graphMove,aoMove,blockMove,robotMove};
})(typeof window!=='undefined'?window:globalThis);
