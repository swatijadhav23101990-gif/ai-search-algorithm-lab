(function(root){
'use strict';
const algorithms={BFS:'Breadth-first search',DFS:'Depth-first search',UCS:'Uniform-cost search',DLS:'Depth-limited search',IDS:'Iterative deepening',GREEDY:'Greedy best-first search',ASTAR:'A* search'};
const key=(x,y)=>x+','+y;
function grid(w=7,h=5,blocks=[],start='0,4',goal='6,0',scale=1){
 const nodes=[],edges=[],heuristic={},blocked=new Set(blocks),[gx,gy]=goal.split(',').map(Number);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const n=key(x,y);if(blocked.has(n))continue;nodes.push(n);heuristic[n]=scale*(Math.abs(x-gx)+Math.abs(y-gy));}
 const allowed=new Set(nodes);for(const n of nodes){const [x,y]=n.split(',').map(Number);for(const [dx,dy] of [[1,0],[0,-1],[-1,0],[0,1]]){const m=key(x+dx,y+dy);if(allowed.has(m))edges.push([n,m,1]);}}
 return {nodes,edges,h:heuristic,start,goal};
}
function solve(g,algo,start=g.start,goal=g.goal,limit=10){
 if(!algorithms[algo]||!g.nodes.includes(start)||!g.nodes.includes(goal))throw Error('Invalid algorithm or endpoints.');
 if(g.edges.some(e=>!g.nodes.includes(e[0])||!g.nodes.includes(e[1])||!Number.isFinite(e[2])||e[2]<0)||g.nodes.some(n=>!Number.isFinite(g.h[n])||g.h[n]<0))throw Error('Invalid graph costs or heuristics.');
 if(algo==='IDS'){
  let steps=[],expanded=0;for(let l=0;l<=limit;l++){const r=solve(g,'DLS',start,goal,l);steps.push(...r.steps.map(s=>({...s,expanded:s.expanded+expanded,iteration:l,message:'Depth limit '+l+': '+s.message,done:s.done&&r.found})));expanded+=r.expanded;if(r.found)return {...r,steps,expanded};}
  steps[steps.length-1].done=true;return {steps,expanded,found:false,path:[],cost:null};
 }
 const depth=algo==='DLS',stack=depth||algo==='DFS',weighted=algo==='UCS'||algo==='ASTAR',priority=weighted||algo==='GREEDY',h=n=>g.h[n],score=e=>algo==='UCS'?e.cost:algo==='GREEDY'?h(e.node):algo==='ASTAR'?e.cost+h(e.node):0;
 let q=[{node:start,cost:0,path:[start]}],closed=new Set(),best=new Map([[start,0]]),expanded=0,steps=[];
 const ordered=()=>priority?[...q].sort((a,b)=>score(a)-score(b)):stack?[...q].reverse():[...q];
 function snap(e,message,done=false,extra={}){steps.push({current:e?.node??null,frontier:ordered().map(x=>({...x,h:h(x.node),f:x.cost+h(x.node),priority:score(x)})),closed:[...closed],path:e?.path||[],cost:e?.cost??null,expanded,message,done,...extra});}
 snap(null,'Initialize frontier with '+start+'.',false,{event:'init'});
 while(q.length){
  if(priority)q.sort((a,b)=>score(a)-score(b));const e=stack?q.pop():q.shift();if(weighted&&e.cost!==best.get(e.node))continue;if(!depth&&closed.has(e.node))continue;
  if(e.node===goal){snap(e,'Goal selected: '+goal+'. Return the path.',true,{event:'goal'});return {steps,expanded,found:true,path:e.path,cost:e.cost};}
  if(depth&&e.path.length-1>=limit){snap(e,'Depth limit '+limit+' reached at '+e.node+'; do not expand.',false,{event:'cutoff'});continue;}
  closed.add(e.node);expanded++;let ns=g.edges.filter(x=>x[0]===e.node);if(stack)ns.reverse();let added=[],children=[];
  for(const [,n,w] of ns){const cost=e.cost+w;
   let reason='';
   if(depth&&e.path.includes(n))reason='Skip: already on this path';
   else if(weighted&&cost>=(best.get(n)??Infinity))reason='Skip: equal or better cost already known';
   else if(!weighted&&!depth&&(closed.has(n)||q.some(x=>x.node===n)))reason='Skip: already discovered';
   else {if(weighted){best.set(n,cost);closed.delete(n);q=q.filter(x=>x.node!==n);}reason='Added to OPEN';}
   children.push({node:n,cost,g:cost,h:h(n),f:cost+h(n),w,reason});
   if(reason==='Added to OPEN'){q.push({node:n,cost,path:[...e.path,n]});added.push(n);}
  }
  snap(e,'Expand '+e.node+'. '+(added.length?'Add or improve '+added.join(', ')+'.':'No new successors.')+' Frontier: '+q.length+'.',false,{event:'expand',children});
 }
 snap(null,'Frontier empty. No solution within this search.',true,{event:'exhausted'});return {steps,expanded,found:false,path:[],cost:null};
}
function aoSolve(cost=2){
 const arcs={R:[{kids:['A','B'],cost:1},{kids:['C'],cost:1}],A:[{kids:['D'],cost}],B:[{kids:['E'],cost:3}],C:[{kids:['F'],cost:8}],D:[],E:[],F:[]};
 const values={R:0,A:0,B:0,C:0,D:0,E:0,F:0},solved=new Set(['D','E','F']),expanded=new Set(),marks={},steps=[];
 const update=n=>{if(!expanded.has(n))return;const opts=arcs[n].map(a=>a.cost+a.kids.reduce((s,k)=>s+values[k],0));let i=opts.indexOf(Math.min(...opts));values[n]=opts[i];marks[n]=i;if(arcs[n][i].kids.every(k=>solved.has(k)))solved.add(n);else solved.delete(n);};
 function snap(message,current=null){steps.push({values:{...values},marks:{...marks},solved:[...solved],expanded:[...expanded],message,current});}
 snap('Initialize lower-bound estimates at zero; terminal outcomes are solved.');
 while(!solved.has('R')){let n='R';while(expanded.has(n)){n=arcs[n][marks[n]].kids.find(k=>!solved.has(k));}expanded.add(n);for(const x of ['A','B','C','R'])update(x);snap('Expand '+n+'; revise ancestor costs and mark the cheapest alternative.',n);}
 return {steps,cost:values.R,arcs};
}
function meaSolve(reverse=false){
 const a=reverse?'C':'A',b='B',c=reverse?'A':'C';
 return [{stacks:[[b,a],[c],[]],message:'Goal: '+a+' on '+b+' on '+c+'. Difference: '+b+' is not on '+c+'.'},{stacks:[[b],[c],[a]],message:'Subgoal: clear '+b+'. Move '+a+' to the empty table position.'},{stacks:[[],[c,b],[a]],message:'Apply move('+b+','+c+'). '+b+' is now on '+c+'.'},{stacks:[[],[c,b,a],[]],message:'Apply move('+a+','+b+'). All goal relations satisfied.'}];
}
const api={algorithms,grid,solve,aoSolve,meaSolve};if(typeof module!=='undefined')module.exports=api;else root.Lab=api;
})(typeof window!=='undefined'?window:globalThis);
