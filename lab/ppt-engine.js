(function(root){
'use strict';
const round=n=>Number(n.toFixed(3));
const modeNames={BFS:'Breadth-first (BFS)',DFS:'Depth-first (DFS)',UCS:'Uniform-cost (UCS)',DLS:'Depth-limited (DLS)',IDS:'Iterative deepening (IDS)',GREEDY:'Greedy best-first',ASTAR:'A* search'};
function puzzleMoves(s){const z=s.indexOf('0'),out=[];for(const [dr,dc,label] of [[-1,0,'up'],[0,-1,'left'],[0,1,'right'],[1,0,'down']]){const r=Math.floor(z/3)+dr,c=z%3+dc;if(r<0||r>2||c<0||c>2)continue;const j=r*3+c,a=s.split(''),tile=a[j];[a[z],a[j]]=[a[j],a[z]];out.push([a.join(''),1,'Blank '+label+' (tile '+tile+')']);}return out;}
function puzzleH(s,g,type){return [...s].reduce((sum,v,i)=>{if(v==='0')return sum;let j=g.indexOf(v);return sum+(type==='manhattan'?Math.abs(Math.floor(i/3)-Math.floor(j/3))+Math.abs(i%3-j%3):Number(i!==j));},0);}
function parity(s){const a=[...s].filter(x=>x!=='0');return a.reduce((n,x,i)=>n+a.slice(i+1).filter(y=>y<x).length,0)%2;}
function safe(s){return !(s[1]===s[2]&&s[0]!==s[1]||s[2]===s[3]&&s[0]!==s[2]);}
function riverMoves(s,includeUnsafe=false){const out=[];for(let i of [0,1,2,3]){if(i!==0&&s[i]!==s[0])continue;let a=s.split('');a[0]=a[0]==='0'?'1':'0';if(i)a[i]=a[0];let n=a.join('');if(includeUnsafe||safe(n))out.push([n,1,i?'Farmer + '+['','wolf','goat','cabbage'][i]:'Farmer alone',safe(n)]);}return out;}
function queenMoves(s){let r=s.length;if(r>=4)return [];return [0,1,2,3].filter(c=>[...s].every((v,i)=>Number(v)!==c&&Math.abs(Number(v)-c)!==r-i)).map(c=>[s+c,1,'Place queen at row '+(r+1)+', column '+(c+1)]);}
function model(ex,opts={}){
 if(ex.graph){const g=ex.graph,goal=opts.goal||g.goal,h=opts.zero?()=>0:n=>g.h[n];return {start:g.start,target:goal,goal:n=>n===goal,h,small:true,neighbors:n=>g.edges.flatMap(([a,b,c])=>a===n?[[b,c,a+' → '+b]]:g.undirected&&b===n?[[a,c,b+' → '+a]]:[])};}
 if(ex.kind==='distance'){let [gr,gc]=ex.goal.split(',').map(Number);return {start:ex.start,target:ex.goal,goal:n=>n===ex.goal,small:true,h:n=>{if(opts.zero)return 0;const [r,c]=n.split(',').map(Number);return opts.heuristic==='manhattan'?Math.abs(r-gr)+Math.abs(c-gc):Math.hypot(r-gr,c-gc);},neighbors:n=>{let [r,c]=n.split(',').map(Number),out=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;let a=r+dr,b=c+dc,k=a+','+b;if(a>=1&&a<=4&&b>=1&&b<=8&&!ex.walls.includes(k))out.push([k,dr&&dc?Math.SQRT2:1,n+' → '+k]);}return out;}};}
 if(ex.kind==='puzzle')return {start:ex.start,target:ex.goal,goal:s=>s===ex.goal,h:s=>opts.zero?0:puzzleH(s,ex.goal,opts.heuristic||ex.heuristic||'misplaced'),neighbors:puzzleMoves,impossible:parity(ex.start)!==parity(ex.goal)};
 if(ex.kind==='river')return {start:ex.start,target:ex.goal,goal:s=>s===ex.goal,h:()=>0,neighbors:riverMoves,small:true};
 if(ex.kind==='queen')return {start:'',target:'four safe queens',goal:s=>s.length===4,h:s=>opts.zero?0:4-s.length+queenMoves(s).length,neighbors:queenMoves,small:true};
 throw Error('Unknown model');
}
function solve(ex,mode,opts={}){
 const m=model(ex,opts), traversing=ex.traverse&&['BFS','DFS'].includes(mode)&&!opts.goal;
 if(m.impossible){
  const e={node:m.start,g:0,h:m.h(m.start),f:m.h(m.start),path:[m.start],action:'Start'};
  const children=m.neighbors(m.start).map(([node,w,action])=>({node,g:w,h:m.h(node),f:w+m.h(node),path:[m.start,node],action,w,reason:'Legal successor'}));
  return {steps:[{current:null,frontier:[e],frontCount:1,closed:[],count:0,order:[],message:'Begin with the given board. Explore its legal first moves.'},{current:e,frontier:children,frontCount:children.length,closed:[m.start],count:1,order:[m.start],message:'These legal neighbours are the first branches of the search tree.',children},{current:e,frontier:[],frontCount:0,closed:[m.start],count:1,order:[m.start],message:'The start and target have different inversion parity. No legal move sequence can connect these printed boards. Stop rather than search indefinitely.',done:true}],found:false,cost:null,path:[],order:[]};
 }
 if(mode==='IDS'){let steps=[],total=0;for(let d=0;d<=(opts.limit??4);d++){let r=solve(ex,'DLS',{...opts,limit:d,goal:opts.goal||m.target});steps.push(...r.steps.map(s=>({...s,iteration:d,count:s.count+total,message:'Depth limit '+d+' · '+s.message,done:s.done&&r.found})));total+=r.steps.at(-1).count;if(r.found)return {...r,steps,count:total};}steps.at(-1).done=true;return{steps,found:false,cost:null,path:[],order:[]};}
 const weighted=mode==='ASTAR'||mode==='UCS',prio=weighted||mode==='GREEDY',stack=mode==='DFS'||mode==='DLS',depth=mode==='DLS',h=m.h;
 let q=[{node:m.start,g:0,path:[m.start],action:'Start'}],closed=new Set(),best=new Map([[m.start,0]]),order=[],steps=[],count=0,limit=opts.limit??2;
 const score=x=>mode==='ASTAR'?x.g+h(x.node):mode==='UCS'?x.g:mode==='GREEDY'?h(x.node):0;
 const ordered=()=>prio?[...q].sort((a,b)=>score(a)-score(b)):stack?[...q].reverse():[...q];
 const record=x=>({...x,h:h(x.node),f:x.g+h(x.node),score:score(x)});
 function snap(e,message,extra={}){let f=ordered();steps.push({current:e?record(e):null,frontier:f.slice(0,16).map(record),frontCount:f.length,closed:m.small?[...closed]:[],count,order:m.small?[...order]:order.slice(-16),orderTruncated:!m.small&&order.length>16,message,...extra});}
 snap(null,'Put the initial state into OPEN. Nothing has been expanded yet.');
 while(q.length&&count<6000){
  if(prio)q.sort((a,b)=>score(a)-score(b));let e=stack?q.pop():q.shift();if(weighted&&e.g!==best.get(e.node)||!depth&&closed.has(e.node))continue;
  let selected=record(e),why=mode==='ASTAR'?'smallest f = '+round(e.g)+' + '+round(h(e.node))+' = '+round(score(e)):mode==='UCS'?'smallest g = '+round(e.g):mode==='GREEDY'?'smallest h = '+round(h(e.node)):stack?'top of stack (most recently added)':'front of queue (earliest added)';
  if(!traversing&&m.goal(e.node)){snap(e,'Goal test succeeds. Stop and return this route.',{why,done:true,goal:true});return {steps,found:true,cost:e.g,path:e.path,order:[...order,e.node]};}
  if(depth&&e.path.length-1>=limit){snap(e,'Depth '+limit+' reached. No goal here; backtrack without generating children.',{why});continue;}
  closed.add(e.node);order.push(e.node);count++;let ns=m.neighbors(e.node),children=[];
  for(const [n,w,action] of ns){let ng=e.g+w,c={node:n,g:ng,path:[...e.path,n],action},reason='';
   if(depth&&e.path.includes(n))reason='Skip: already on this path';
   else if(weighted&&ng>=(best.get(n)??Infinity))reason='Skip: equal or better cost already known';
   else if(!weighted&&!depth&&(closed.has(n)||q.some(x=>x.node===n)))reason='Skip: already discovered';
   else {if(weighted){best.set(n,ng);closed.delete(n);q=q.filter(x=>x.node!==n);}reason='Added to OPEN';}
   children.push({...record(c),w,reason});
  }
  let added=children.filter(c=>c.reason==='Added to OPEN').map(({node,g,path,action})=>({node,g,path,action}));if(stack)added.reverse();q.push(...added);
  snap(e,'Expand the selected state: '+added.length+' new or improved '+(added.length===1?'successor':'successors')+'.',{why,children,unsafe:ex.kind==='river'?riverMoves(e.node,true).filter(x=>!x[3]):[]});
 }
 const capped=q.length>0;snap(null,traversing?'OPEN is empty. All reachable nodes have been visited.':capped?'Stopped at the teaching simulator’s 6,000-expansion limit. No outcome is claimed.':'OPEN is empty. No route was found within the selected limit.',{done:true,complete:traversing,capped});
 return {steps,found:traversing,cost:null,path:[],order};
}
function ao(ex,editableCost){
 const arcs=ex.arcs,values={...ex.h};if(ex.editable&&editableCost!==undefined)values[ex.editable]=editableCost;
 const nodes=Object.keys(values),expanded=new Set(),solved=new Set(nodes.filter(n=>!arcs[n])),marks={},steps=[],root='A';
 function candidates(n){return (arcs[n]||[]).map(group=>({group,total:group.reduce((sum,[k,c])=>sum+c+values[k],0),expression:group.map(([k,c])=>'('+c+' + '+values[k]+')').join(' + ')}));}
 function update(n){if(!expanded.has(n))return;const a=candidates(n),i=a.reduce((best,x,j)=>x.total<a[best].total?j:best,0);marks[n]=i;values[n]=a[i].total;if(a[i].group.every(([k])=>solved.has(k)))solved.add(n);else solved.delete(n);}
 function revise(n){if(!expanded.has(n))return;for(const g of arcs[n])for(const [k] of g)revise(k);update(n);}
 function capture(n,message){let marked=[];function walk(k){if(marks[k]===undefined)return;for(const [j] of arcs[k][marks[k]]){marked.push(k+'→'+j);walk(j);}}walk(root);steps.push({current:n,message,values:{...values},expanded:[...expanded],solved:[...solved],marks:{...marks},marked,alternatives:Object.fromEntries([...expanded].map(k=>[k,candidates(k)])),done:solved.has(root)});}
 capture(null,'Start with the provided estimates. Terminal tasks have their printed costs.');
 let guard=0;while(!solved.has(root)&&guard++<100){let n=root;while(expanded.has(n)){n=arcs[n][marks[n]].find(([k])=>!solved.has(k))[0];}expanded.add(n);revise(root);capture(n,'Expand '+n+'; evaluate its alternatives, then revise the root and other expanded ancestors.');}
 return {steps,cost:values[root],solved:solved.has(root),marked:steps.at(-1).marked};
}
function mea(){return [
 {board:['S..#..G','...#...','.......'],at:[0,0],goal:[6,0],msg:'Initial state S. Goal state G. Difference: robot is six columns away; a wall prevents the direct route.',sub:'Main goal: reach G',operator:'Check move right.'},
 {board:['S..#..G','...#...','.......'],at:[1,0],goal:[6,0],msg:'Move right: the next cell is free. This reduces the horizontal difference.',sub:'Move toward G',operator:'RIGHT'},
 {board:['S..#..G','...#...','.......'],at:[2,0],goal:[6,0],msg:'Move right again. The next cell is now a wall, so the direct operator has an unmet precondition.',sub:'Main goal blocked',operator:'RIGHT'},
 {board:['S..#..G','...#...','.......'],at:[2,1],goal:[6,0],msg:'Create a subgoal: reach an opening below the wall. Moving down temporarily increases distance to G.',sub:'Subgoal: reach opening',operator:'DOWN'},
 {board:['S..#..G','...#...','.......'],at:[2,2],goal:[6,0],msg:'Reach the open row. The precondition for moving across the wall column is satisfied.',sub:'Subgoal: reach opening',operator:'DOWN'},
 ...[3,4,5,6].map(x=>({board:['S..#..G','...#...','.......'],at:[x,2],goal:[6,0],msg:'Move right across the open row. '+(x===6?'The robot is in the goal column.':'Continue reducing the horizontal difference.'),sub:'Resume main goal',operator:'RIGHT'})),
 {board:['S..#..G','...#...','.......'],at:[6,1],goal:[6,0],msg:'Move up to reduce the vertical difference.',sub:'Resume main goal',operator:'UP'},
 {board:['S..#..G','...#...','.......'],at:[6,0],goal:[6,0],msg:'Current state equals goal state. The difference is zero; stop.',sub:'Goal achieved',operator:'UP',done:true}
];}
const api={modeNames,puzzleMoves,puzzleH,riverMoves,safe,queenMoves,model,solve,ao,mea,parity};if(typeof module!=='undefined')module.exports=api;else root.PPTEngine=api;
})(typeof window!=='undefined'?window:globalThis);
