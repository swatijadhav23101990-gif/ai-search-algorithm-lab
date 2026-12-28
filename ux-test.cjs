'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const nodes=new Map(),empty=()=>[];
function el(id){if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',value:'',querySelectorAll:empty,querySelector:()=>el('mock'),insertAdjacentHTML(){},scrollIntoView(){},classList:{toggle(){}}});return nodes.get(id);}
const ctx=vm.createContext({console,document:{getElementById:el,querySelectorAll:empty},localStorage:{getItem:()=>null,setItem(){}},setInterval:()=>1,clearInterval(){},FormData:class{},scrollTo(){},matchMedia:()=>({matches:false})});
ctx.window=ctx;
function read(n){return fs.readFileSync(__dirname+'/lab/'+n+'.js','utf8');}
for(const n of ['engine','content','ppt-data','ppt-engine','guide'])vm.runInContext(read(n),ctx);
vm.runInContext(read('ppt-ui').replace('return {catalogue,choose,stop};','return {catalogue,choose,stop,test(ex,m){selected=ex;mode=m;limit=2;heu=ex.heuristic||"euclidean";zero=false;editCost=23;calc();return result.steps.map((s,i)=>{step=i;return ex.kind==="ao"?aoFrame(ex,s):ex.kind==="mea"?meaFrame(s):graphFrame(ex,s);});}};'),ctx);
vm.runInContext(read('app').replace(/draw\(\);\s*$/,''),ctx);
let examples=0,frames=0;
for(const ex of ctx.PPTData.examples){for(const mode of ex.modes||['']){const html=vm.runInContext('PPTLab.test(PPTData.examples.find(e=>e.id==='+JSON.stringify(ex.id)+'),'+JSON.stringify(mode)+')',ctx);assert.ok(html.length);for(const frame of html){assert.ok(!/\b(?:NaN|undefined)\b/.test(frame),ex.id+' '+mode+' has invalid visible value');assert.ok(frame.includes('ppt-live-workspace'),ex.id);assert.ok(frame.includes('Understand this move'),ex.id+' missing justification');assert.ok(!/[\u0900-\u097f]/.test(frame),ex.id+' unexpected Devanagari');frames++;}examples++;}}
for(const a of [...Object.keys(ctx.Lab.algorithms),'AO','MEA']){vm.runInContext('algo='+JSON.stringify(a)+';resetRun();simulation();',ctx);const count=vm.runInContext('result.steps.length',ctx);for(const i of Array.from({length:count},(_,i)=>i)){vm.runInContext('idx='+i+';drawStep();',ctx);assert.ok(!/\b(?:NaN|undefined)\b/.test(el('detail').innerHTML),a);assert.ok(el('content').innerHTML.includes('live-workspace'));assert.ok(el('detail').innerHTML.includes('Understand this move'),a+' missing justification');assert.ok(el('content').innerHTML.includes('data-algorithm="'+a+'"'),a+' missing introduction');assert.ok(!/[\u0900-\u097f]/.test(el('content').innerHTML+el('detail').innerHTML+el('trace').textContent),a+' unexpected Devanagari');frames++;}}
console.log('Rendered '+examples+' PPT algorithm combinations and 9 scenario labs, '+frames+' frames; no NaN/undefined values.');

for(const a of [...Object.keys(ctx.Lab.algorithms),'AO','MEA']){const html=ctx.AlgorithmGuide.render(a);assert.ok(html.includes('Understand ')&&html.includes('Simple example')&&html.includes('Important limitation')&&html.includes('Real-life analogy:')&&!/[\u0900-\u097f]/.test(html),a);}
console.log('All nine beginner guides contain definitions, examples, steps, use cases, limitations and English analogies.');

// Regression for the precise warehouse screenshot and other priority modes.
vm.runInContext('algo="GREEDY";resetRun();simulation();idx=1;drawStep();',ctx);
assert.match(el('detail').innerHTML,/Tie: 1,4 and 0,3 have the same h = 9/);
assert.match(el('detail').innerHTML,/Select 1,4 because its entry was added to OPEN first/);
vm.runInContext('idx=2;drawStep();',ctx);
assert.match(el('detail').innerHTML,/Why this state was selected/);
assert.match(el('detail').innerHTML,/Tie: 2,4 and 1,3 have the same h = 8/);
const reason=ctx.AlgorithmGuide.priorityReason;
assert.match(reason('UCS',[{node:'A',g:3},{node:'B',g:3}]),/same g = 3/);
assert.match(reason('ASTAR',[{node:'A',f:5},{node:'B',f:5}]),/same f = 5/);
assert.match(reason('GREEDY',[{node:'A',h:2},{node:'B',h:3}]),/smaller than B/);
assert.match(reason('GREEDY',[{node:'A',h:2.001},{node:'B',h:2.002}]),/unrounded h/);
assert.equal(reason('BFS',[{node:'A'},{node:'B'}]),'');
console.log('Priority tie explanations match the actual warehouse search and priority rules.');

vm.runInContext('algo="BFS";resetRun();simulation();idx=1;drawStep();',ctx);assert.match(el('detail').innerHTML,/FIFO queue/);
vm.runInContext('algo="DFS";resetRun();simulation();idx=1;drawStep();',ctx);assert.match(el('detail').innerHTML,/LIFO stack/);
vm.runInContext('algo="DLS";limit=0;resetRun();simulation();idx=1;drawStep();',ctx);assert.match(el('detail').innerHTML,/the limit 0/);
vm.runInContext('algo="IDS";limit=2;resetRun();simulation();idx=result.steps.findIndex((s,i)=>result.steps[i+1]?.iteration!==s.iteration&&result.steps[i+1]);drawStep();',ctx);assert.match(el('detail').innerHTML,/Restart from the start at depth limit 1/);
vm.runInContext('algo="AO";resetRun();simulation();idx=1;drawStep();',ctx);assert.match(el('detail').innerHTML,/AND children must be solved/);assert.match(el('detail').innerHTML,/Next move/);
vm.runInContext('algo="MEA";flip=false;resetRun();simulation();idx=1;drawStep();',ctx);assert.match(el('detail').innerHTML,/clear B first/);assert.match(el('detail').innerHTML,/1 → 0 of 2/);
vm.runInContext('algo="MEA";flip=true;resetRun();simulation();idx=1;drawStep();',ctx);assert.match(el('detail').innerHTML,/Move C to an empty stack/);
console.log('All algorithms have state-specific justification, including depth cutoff, IDS restart, AND–OR alternatives and means–ends subgoals.');
