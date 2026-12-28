const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');const ctx={module:{exports:{}}};vm.runInNewContext(fs.readFileSync(__dirname+'/lab/engine.js','utf8'),ctx);const L=ctx.module.exports;
const g={nodes:['S','A','B','G'],edges:[['S','A',1],['S','B',3],['A','G',8],['B','G',1]],h:{S:4,A:8,B:1,G:0},start:'S',goal:'G'};
const run=(a,l)=>L.solve(g,a,undefined,undefined,l);
assert.equal(run('BFS').cost,9);assert.equal(run('DFS').cost,9);assert.equal(run('UCS').cost,4);assert.equal(run('ASTAR').cost,4);assert.equal(run('GREEDY').cost,4);assert.equal(run('DLS',1).found,false);assert.equal(run('DLS',2).found,true);assert.equal(run('IDS',1).found,false);assert.equal(run('IDS',2).path.length,3);
const tricky={nodes:['S','A','B','G'],edges:[['S','A',4],['S','B',1],['B','A',1],['A','G',4]],h:{S:0,A:0,B:5,G:0},start:'S',goal:'G'};
assert.equal(L.solve(tricky,'ASTAR').cost,6);
const cyclic={nodes:['S','A','B','G'],edges:[['S','A',1],['S','B',1],['A','B',1],['B','A',1],['B','G',1]],h:{S:0,A:0,B:0,G:0},start:'S',goal:'G'};
assert.equal(L.solve(cyclic,'DLS',undefined,undefined,2).found,true);
let grid=L.grid(7,5,['1,0','1,1','1,2','3,3','3,4','4,0','4,1','5,3']);let bfs=L.solve(grid,'BFS'),astar=L.solve(grid,'ASTAR');assert.equal(bfs.cost,astar.cost);assert.equal(astar.cost,10);for(const a of Object.keys(L.algorithms)){const r=L.solve(grid,a,undefined,undefined,12);assert.ok(r.steps.length);if(r.found)for(let i=1;i<r.path.length;i++)assert.ok(grid.edges.some(e=>e[0]===r.path[i-1]&&e[1]===r.path[i]));}
assert.equal(L.aoSolve(2).cost,6);assert.equal(L.aoSolve(7).cost,9);assert.equal(L.aoSolve(7).steps.at(-1).marks.R,1);
for(const flip of [false,true]){const r=L.meaSolve(flip);assert.equal(r.length,4);assert.deepEqual(Array.from(r.at(-1).stacks[1]),flip?['A','B','C']:['C','B','A']);}
assert.equal(L.solve(L.grid(2,2,['0,1','1,0'],'0,0','1,1'),'BFS').found,false);
console.log('Algorithm and scenario checks passed.');
