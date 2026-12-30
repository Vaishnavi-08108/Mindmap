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
