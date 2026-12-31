'use strict';
const assert=require('node:assert/strict');
const {HashTable,Graph,Stack,Queue,MindMapEngine}=require('./dist/dsa.js');
const hash=new HashTable(1);hash.put('Alpha','1');hash.put('Beta','2');hash.put('alpha','3');assert.deepEqual(hash.get('ALPHA'),['1','3']);assert.deepEqual(hash.get('beta'),['2']);
const stack=new Stack();stack.push('a');stack.push('b');assert.equal(stack.pop(),'b');
const queue=new Queue();queue.enqueue('a');queue.enqueue('b');assert.equal(queue.dequeue(),'a');assert.equal(queue.dequeue(),'b');assert(queue.empty);
const note=(id,title,tags)=>({id,title,category:'DSA',content:title,tags});
const e=new MindMapEngine([note('1','Stacks',['linear','lifo']),note('2','Undo',['lifo']),note('3','Queues',['linear']),note('4','Unrelated',['independent'])]);
assert.equal(e.graph.edges.length,2);assert.deepEqual(e.graph.shortestPath('2','3'),['2','1','3']);assert.equal(e.graph.components().length,2);assert.deepEqual(e.search('LIFO').map(n=>n.id),['1','2']);
e.saveNote(note('5','New',['LIFO']));assert.equal(e.graph.edges.length,4);assert.equal(e.search('new').length,1);
e.deleteNote('1');assert.equal(e.graph.edges.length,1);assert(e.undo());assert.equal(e.notes.length,5);assert.equal(e.graph.edges.length,4);assert(e.redo());assert.equal(e.notes.length,4);
assert(e.link('2','4'));assert(e.graph.neighbors('2').includes('4'));assert(e.unlink('2','4'));assert(!e.graph.neighbors('2').includes('4'));
e.saveNote(note('2','Edited',['different']));assert.equal(e.search('undo').length,0);assert.equal(e.search('edited').length,1);assert(e.undo());assert.equal(e.search('undo').length,1);
const restored=new MindMapEngine(e.snapshot().notes,e.snapshot().manual);assert.deepEqual(restored.snapshot(),e.snapshot());assert.equal(restored.graph.edges.length,e.graph.edges.length);
assert.equal(new Graph().components().length,0);
console.log('PASS: collisions, LIFO/FIFO, tag links, search, BFS shortest path, DFS, note CRUD, manual links, undo/redo and snapshot reload.');

const {MaxHeap}=require('./dist/dsa.js');
const {makeReviewHeap,reviewPriority,validBackup}=require('./dist/features.js');
const heap=new MaxHeap();[1,9,4,2,15,3].forEach(priority=>heap.push({priority}));
assert.deepEqual(Array.from({length:6},()=>heap.pop().priority),[15,9,4,3,2,1]);assert.equal(heap.pop(),undefined);
const trace=restored.graph.bfsSteps('2');assert.deepEqual(trace.at(-1).visited,restored.graph.bfs('2'));assert.deepEqual(trace[0].queue,['2']);assert.equal(trace.at(-1).queue.length,0);
const now=1_000_000;const records={'2':{last:now,needsPractice:true},'3':{last:now,needsPractice:false}};
const review=makeReviewHeap(restored.notes,records,new Set(),MaxHeap,now);assert.equal(review.pop().id,'2');assert(reviewPriority({},records['2'],now)>reviewPriority({},records['3'],now));
assert(validBackup(restored.snapshot()));assert(!validBackup({notes:[{id:'__proto__'}],manual:[]}));assert(!validBackup({notes:[],manual:[{source:'missing',target:'missing'}]}));
console.log('PASS: binary max-heap, BFS step trace, priority scoring and backup validation.');

{
 const I=require('./dist/intelligence.js'),L=require('./dist/visual-library.js');
 const assert=require('node:assert/strict'),{MindMapEngine}=require('./dist/dsa.js');
 const engine=new MindMapEngine(L.records());
 assert.equal(L.catalog.length,35);
 assert.equal(new Set(L.catalog.map(n=>n.id)).size,35);
 assert.ok(L.catalog.every(n=>n.labels.length&&n.content&&n.example&&n.question&&n.answer));
 assert.equal(I.rankedSearch(engine,'how computers decide which task runs first')[0].title,'CPU Scheduling');
 assert.equal(I.rankedSearch(engine,'lifo')[0].category,'DSA');
 assert.equal(L.seed([L.records()[0]]).length,35);
 assert.equal(L.seed([{...L.records()[0],content:'My edits'}])[0].content,'My edits');
 const sample=new MindMapEngine([{id:'a',title:'A',tags:['x','y'],content:'',category:'C'},{id:'b',title:'B',tags:['x'],content:'',category:'C'},{id:'c',title:'C',tags:['x','y'],content:'',category:'C'},{id:'d',title:'D',tags:['y'],content:'',category:'C'}]);
 const rel=I.relationships(sample);
 assert.equal(rel.find(e=>[e.source,e.target].sort().join('')==='ac').strength,2);
 assert.deepEqual(I.weightedPath(sample,'a','d'),['a','d']);
 assert.deepEqual(I.weightedPath(sample,'a','invalid'),[]);
 assert.equal(sample.graph.edgeLookup.size,sample.graph.edges.length);
 assert.equal(I.insights(sample).find(x=>x.note.id==='a').degree,3);
 const r=I.review('hard',{hard:3},{count:2},1000);
 assert.equal(r.due,259201000);assert.equal(r.confidence,2);assert.equal(r.history.length,1);assert(!I.due(r,1000));assert(I.due(r,259201000));
 assert.equal(I.safeUrl('javascript:alert(1)'),'');assert(I.markdown('<script>alert(1)</script>').includes('&lt;script&gt;'));
 const features=require('./dist/features.js');
 assert(features.validBackup(engine.snapshot()));let bad=engine.snapshot();bad.notes[0].prerequisites='invalid';assert(!features.validBackup(bad));
 bad=engine.snapshot();bad.notes[0].attachment={name:'x',data:'data:text/html;base64,abc'};assert(!features.validBackup(bad));
 console.log('PASS: all 35 visual topics, non-destructive catalog merge, concept search, weighted paths, edge strength/deduplication, centrality, review scheduling, safe Markdown and attachment validation.');
}

{
 const assert=require('node:assert/strict'),L=require('./dist/lessons.js'),V=require('./dist/visual-library.js'),T=require('./dist/topic-tutor.js');
 assert.equal(L.lessons.length,35);
 assert.equal(L.lessons.reduce((n,x)=>n+x.frames.length,0),156);
 assert(V.catalog.every(t=>L.get(t.title)));
 for(const lesson of L.lessons){assert(lesson.overview&&lesson.mechanism.length>=3&&lesson.complexity&&lesson.application&&lesson.pitfall&&lesson.frames.length>=4);for(const f of lesson.frames){assert(f.label&&f.why&&f.values.length&&f.active.every(i=>i>=0&&i<f.values.length));}}
 const topic=V.find('Stacks'),lesson=L.get('Stacks');
 const ask=(question,history=[],step=0)=>T.answer({topic,lesson,question,history,step,library:V.catalog,lookup:L.get,notes:topic.content});
 let a=ask('What is stack overflow?');assert.match(a.text,/full|overflow/i);
 a=ask('What are time and space complexity?');assert.match(a.text,/O\(1\)/);
 const b=ask('Explain this step',[],4);assert.match(b.text,/Remove 30/);
 const first=ask('Explain LIFO');const history=[{question:'Explain LIFO',answer:first.text,intent:first.intent}];
 assert.match(ask('What did I ask before?',history).text,/Explain LIFO/);
 assert.match(ask('why?',history).text,/Explain LIFO|LIFO/);
 assert.match(ask('Compare stacks vs queues').text,/Queues/);
 assert.equal(ask('quantum chromodynamics in outer space').intent,'unknown');
 assert.match(ask('quiz me').text,/recall question/i);
 assert.match(ask('show answer').text,/recently|last|pushed/i);
 console.log('PASS: all 35 detailed lessons, 156 visual states, tutor lesson retrieval, step questions, follow-ups, memory and recall.');
}

// Operation simulation engine: coverage + actual final states and code-line bounds.
{
 const assert=require('node:assert/strict'), L=require('./dist/lessons.js'), S=require('./dist/simulator.js'),Q=require('./dist/queue-code.js');
 let choices=0, steps=0;
 for(const lesson of L.lessons){const spec=S.spec(lesson.title);for(const type of spec.types?.map(x=>x[0])||[''])for(const op of S.operations(lesson.title,type)){for(const initial of ['10 20 30','','10 20 30 40 50 60']){const t=S.run(lesson,op,type,{initial,value:20,index:3});assert(t.frames.length);for(const f of t.frames)assert(f.line>=1&&f.line<=t.code.length);steps+=t.frames.length;}choices++;}}
 const run=(title,op,type,initial,value=40,index=3)=>S.run(L.get(title),op,type,{initial,value,index});
 let t=run('Queues','insert','circular','10 20 30');assert.equal(t.frames.at(-1).rear,0);assert.equal(t.frames.at(-1).front,3);assert.equal(t.frames.at(-1).cells[0],40);assert.equal(t.frames.at(-1).count,4);
 t=run('Queues','delete','circular','10 20 30');assert.equal(t.frames.at(-1).front,4);assert.equal(t.frames.at(-1).count,2);assert.equal(t.frames.at(-1).result,'Removed 10');
 t=run('Queues','search','circular','10 20 30',20);assert.equal(t.frames.at(-1).result,'Found at index 4');
 t=run('Queues','insertFront','deque','10 20 30');assert.equal(t.frames.at(-1).front,2);assert.equal(t.frames.at(-1).cells[2],40);
 t=run('Queues','deleteRear','deque','10 20 30');assert.equal(t.frames.at(-1).result,'Removed 30');assert.equal(t.frames.at(-1).rear,4);
 t=run('Queues','insert','priority','10 30 20',25);assert.deepEqual(t.frames.at(-1).cells.slice(0,4),[30,25,20,10]);
 t=run('Queues','delete','priority','10 30 20');assert.equal(t.frames.at(-1).result,'Removed 30');assert.deepEqual(t.frames.at(-1).cells.slice(0,2),[20,10]);
 t=run('Queues','delete','linear','');assert.equal(t.frames.at(-1).result,'EMPTY');
 t=run('Queues','insert','linear','1 2 3 4 5 6');assert.equal(t.frames.at(-1).result,'FULL');
 t=run('Arrays','insert','','10 20 30',25,1);assert.deepEqual(t.frames.at(-1).cells.slice(0,4),[10,25,20,30]);
 t=run('Arrays','delete','','10 20 30',0,1);assert.deepEqual(t.frames.at(-1).cells.slice(0,2),[10,30]);
 t=run('Arrays','insert','','10 20 30',25,6);assert.equal(t.frames.at(-1).result,'INVALID');
 t=run('Stacks','delete','','10 20 30');assert.equal(t.frames.at(-1).result,'Removed 30');
 t=run('Linked Lists','insert','','10 20 30',25,2);assert.deepEqual(t.frames.at(-1).cells,[10,20,25,30]);
 t=run('Hashing','insert','chain','12 17',22);assert.deepEqual(t.frames.at(-1).buckets[2],[12,17,22]);
 t=run('Breadth-First Search','bfs','','',0,0);assert.deepEqual(t.frames.at(-1).processed,[0,1,2,3,4]);
 t=run('Dijkstra’s Algorithm','run','','',0,0);assert.deepEqual(t.frames.at(-1).dist,[0,2,4,6,3]);
 t=run('Binary Search Trees','delete','','40 20 60 10 30',40);assert.equal(t.frames.at(-1).tree.v,60);
 assert(Q.program('circular',[10,20,30],40,'insert',3).includes('(rear + 1) % CAP'));
 console.log('PASS: '+choices+' topic/type/operation choices; '+steps+' checked trace frames across normal, empty and full examples; queue wraparound, deque, priority, arrays, stacks, linked lists, hashing and shortest paths.');
}
