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
root.AlgorithmGuide={guides,render,priorityReason};
})(typeof window!=='undefined'?window:globalThis);
