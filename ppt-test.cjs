'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function load(name){const context={module:{exports:{}}};vm.runInNewContext(fs.readFileSync(__dirname+'/lab/'+name+'.js','utf8'),context);return context.module.exports;}
const {examples}=load('ppt-data'),e=load('ppt-engine');
const get=id=>examples.find(x=>x.id===id),solve=(id,m,o)=>e.solve(get(id),m,o);
assert.equal(examples.length,21);
assert.deepEqual(Array.from(solve('tree','BFS').order),['A','B','C','D','E','F']);
assert.deepEqual(Array.from(solve('tree','DFS').order),['A','B','D','E','C','F']);
assert.equal(solve('tree','DLS',{limit:1}).found,false);
assert.equal(solve('tree','IDS',{limit:2}).cost,2);
for(const [id,mode,c] of [['ucs','UCS',3],['romania','GREEDY',450],['romania','ASTAR',418],['romania','UCS',418],['astar1','ASTAR',7],['astar2','ASTAR',10],['counter','ASTAR',8],['counter','UCS',7],['puzzle','ASTAR',5],['puzzle3','ASTAR',5],['river','BFS',7],['queen','ASTAR',4],['grid','ASTAR',9]])assert.equal(solve(id,mode).cost,c,id+mode);
assert.equal(solve('counter','ASTAR',{zero:true}).cost,7);
assert.equal(e.puzzleH(get('puzzle').start,get('puzzle').goal,'misplaced'),4);
assert.equal(solve('puzzle2','ASTAR').steps[1].children.length,4);
assert.equal(solve('puzzle2','ASTAR').found,false);
for(const n of solve('river','BFS').path)assert.ok(e.safe(n));
for(const [id,c] of [['ao1',5],['ao2',5],['ao3',12],['food',23],['medical',34]]){const r=e.ao(get(id));assert.equal(r.cost,c,id);assert.ok(r.solved,id);}
assert.equal(e.ao(get('food'),30).cost,24);
assert.equal(e.mea().at(-1).done,true);
for(const ex of examples){if(ex.kind==='ao')assert.ok(e.ao(ex).steps.length);else if(ex.kind!=='mea')for(const m of ex.modes)assert.ok(e.solve(ex,m).steps.length,ex.id);}
console.log('All PPT classroom numeric and state-transition tests passed.');
// Warehouse state IDs must agree with the 7×5 visualization.
const lab=load('engine'),ui={Lab:lab,Course:{},localStorage:{getItem:()=>null}};
vm.createContext(ui);
vm.runInContext(fs.readFileSync(__dirname+'/lab/app.js','utf8').replace(/draw\(\);\s*$/,''),ui);
const warehouse=lab.grid(7,5,['1,0','1,1','1,2','3,3','3,4','4,0','4,1','5,3']);
const dfs=lab.solve(warehouse,'DFS');
const html=ui.gridHTML(warehouse,dfs.steps.at(-1),dfs.path,false);
assert.equal((html.match(/data-cell="/g)||[]).length,35);
for(let y=0;y<5;y++)for(let x=0;x<7;x++){const n=x+','+y;assert.ok(html.includes('data-cell="'+n+'"'));assert.ok(html.includes('class="cell-id">'+n+'</span>'));}
assert.ok(html.includes('S · Start'));assert.ok(html.includes('G · Goal'));assert.ok(html.includes('h=3'));
console.log('Warehouse coordinates match the search trace.');
