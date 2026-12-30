/* MindMap's data structures are implemented here; the UI only renders results. */
(function (root) {
  "use strict";
  const normalize = s => String(s).trim().toLowerCase();
  const tokens = s => normalize(s).match(/[\p{L}\p{N}+#]+/gu) || [];
  const clone = x => JSON.parse(JSON.stringify(x));

  // Separate chaining hash table. Buckets contain linked entries.
  class HashTable {
    constructor(size = 53) { this.buckets = Array(size).fill(null); this.size = 0; }
    hash(key) { let h = 0; for (const ch of key) h = (h * 31 + ch.codePointAt(0)) % this.buckets.length; return h; }
    put(key, value) {
      key = normalize(key); if (!key) return;
      const bucket = this.hash(key);
      for (let e = this.buckets[bucket]; e; e = e.next) {
        if (e.key === key) { if (!e.values.includes(value)) e.values.push(value); return; }
      }
      this.buckets[bucket] = {key, values:[value], next:this.buckets[bucket]}; this.size++;
    }
    get(key) {
      key = normalize(key);
      for (let e = this.buckets[this.hash(key)]; e; e = e.next) if (e.key === key) return e.values.slice();
      return [];
    }
    entries() { const out = []; for (const head of this.buckets) for (let e=head; e; e=e.next) out.push([e.key,e.values.slice()]); return out; }
    prefix(key) {
      const out = new Set(); key = normalize(key);
      for (const [k,ids] of this.entries()) if (k.startsWith(key)) for (const id of ids) out.add(id);
      return [...out];
    }
  }
  class Stack {
    constructor() { this.items = []; }
    push(v) { this.items.push(v); }
    pop() { return this.items.pop(); }
    get length() { return this.items.length; }
    clear() { this.items.length = 0; }
  }
  class Queue {
    constructor() { this.items = []; this.front = 0; }
    enqueue(v) { this.items.push(v); }
    dequeue() { return this.items[this.front++]; }
    get empty() { return this.front === this.items.length; }
  }
  // Binary max-heap: highest scoring revision item comes out first.
  class MaxHeap {
    constructor(){this.items=[];}
    get length(){return this.items.length;}
    peek(){return this.items[0];}
    push(item){const a=this.items;a.push(item);let i=a.length-1;while(i>0){const p=Math.floor((i-1)/2);if(a[p].priority>=a[i].priority)break;[a[p],a[i]]=[a[i],a[p]];i=p;}}
    pop(){const a=this.items;if(!a.length)return undefined;const top=a[0],last=a.pop();if(a.length){a[0]=last;let i=0;while(true){let l=i*2+1,r=l+1,b=i;if(l<a.length&&a[l].priority>a[b].priority)b=l;if(r<a.length&&a[r].priority>a[b].priority)b=r;if(b===i)break;[a[b],a[i]]=[a[i],a[b]];i=b;}}return top;}
  }
  // Each vertex owns a singly linked list of adjacent vertices.
  class Graph {
    constructor() { this.adjacency = Object.create(null); this.edges = []; this.edgeLookup = new Map(); }
    addVertex(id) { this.adjacency[id] ??= null; }
    neighbors(id) { const a=[]; for (let e=this.adjacency[id];e;e=e.next) a.push(e.to); return a; }
    addEdge(a,b,type='automatic') {
      if (a===b || !(a in this.adjacency) || !(b in this.adjacency)) return;
      const key=JSON.stringify([a,b].sort()); const existing=this.edgeLookup.get(key);
      if(existing){if(type==='manual')existing.type='manual';return;}
      this.adjacency[a]={to:b,next:this.adjacency[a]};
      this.adjacency[b]={to:a,next:this.adjacency[b]};
      const edge={source:a,target:b,type}; this.edges.push(edge); this.edgeLookup.set(key,edge);
    }
    bfs(start) {
      if (!(start in this.adjacency)) return [];
      const q=new Queue(), seen=new Set([start]), out=[];q.enqueue(start);
      while(!q.empty){const id=q.dequeue();out.push(id);for(const n of this.neighbors(id))if(!seen.has(n)){seen.add(n);q.enqueue(n);}}
      return out;
    }
    bfsSteps(start){
      if(!(start in this.adjacency))return [];
      const q=new Queue(),seen=new Set([start]),visited=[],steps=[];
      q.enqueue(start);steps.push({current:null,queue:[start],visited:[],discovered:[start]});
      while(!q.empty){const current=q.dequeue(),discovered=[];visited.push(current);
        for(const n of this.neighbors(current))if(!seen.has(n)){seen.add(n);q.enqueue(n);discovered.push(n);}
        steps.push({current,queue:q.items.slice(q.front),visited:visited.slice(),discovered});
      }
      return steps;
    }
    shortestPath(start,end){
      if(!(start in this.adjacency)||!(end in this.adjacency))return [];
      const q=new Queue(), parents=new Map([[start,null]]);q.enqueue(start);
      while(!q.empty){const id=q.dequeue();if(id===end){const path=[];for(let p=end;p!==null;p=parents.get(p))path.unshift(p);return path;}for(const n of this.neighbors(id))if(!parents.has(n)){parents.set(n,id);q.enqueue(n);}}
      return [];
    }
    components() {
      const seen=new Set(),groups=[];
      for(const id of Object.keys(this.adjacency)){if(seen.has(id))continue;const group=[],stack=new Stack();stack.push(id);seen.add(id);while(stack.length){const v=stack.pop();group.push(v);for(const n of this.neighbors(v))if(!seen.has(n)){seen.add(n);stack.push(n);}}groups.push(group);}
      return groups;
    }
  }
  class MindMapEngine {
    constructor(notes=[], manual=[]) {
      this.notes=clone(notes);this.manual=clone(manual);this.undoStack=new Stack();this.redoStack=new Stack();this.rebuild();
    }
    rebuild() {
      this.index=new HashTable(); this.tags=new HashTable(); this.graph=new Graph();
      for(const n of this.notes){this.graph.addVertex(n.id);
        for(const key of new Set([...tokens(n.title),...tokens(n.content),...tokens(n.category),...(n.tags||[]).flatMap(tokens),...(n.tags||[]).map(normalize)]))this.index.put(key,n.id);
        for(const tag of new Set((n.tags||[]).map(normalize)))this.tags.put(tag,n.id);
      }
      for(const [,ids] of this.tags.entries())for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)this.graph.addEdge(ids[i],ids[j]);
      for(const edge of this.manual)this.graph.addEdge(edge.source,edge.target,'manual');
    }
    snapshot(){return clone({notes:this.notes,manual:this.manual});}
    restore(data){this.notes=clone(data.notes);this.manual=clone(data.manual);this.rebuild();}
    mutate(fn){this.undoStack.push(this.snapshot());this.redoStack.clear();fn();this.rebuild();}
    saveNote(note){
      const title=String(note.title).trim();if(!title)throw Error('A title is required.');
      const tags=[...new Set((note.tags||[]).map(normalize).filter(Boolean))];
      let n={...note,title,tags,category:String(note.category||'Uncategorized').trim()||'Uncategorized',content:String(note.content||'')};
      this.mutate(()=>{const idx=this.notes.findIndex(x=>x.id===n.id);if(idx>=0)this.notes[idx]={...this.notes[idx],...n};else this.notes.push(n);});return n;
    }
    deleteNote(id){if(!this.notes.some(n=>n.id===id))return;this.mutate(()=>{this.notes=this.notes.filter(n=>n.id!==id);this.manual=this.manual.filter(e=>e.source!==id&&e.target!==id);});}
    link(a,b){if(a===b||!this.notes.some(n=>n.id===a)||!this.notes.some(n=>n.id===b))return false;if(this.manual.some(e=>(e.source===a&&e.target===b)||(e.source===b&&e.target===a)))return false;this.mutate(()=>this.manual.push({source:a,target:b}));return true;}
    unlink(a,b){if(!this.manual.some(e=>(e.source===a&&e.target===b)||(e.source===b&&e.target===a)))return false;this.mutate(()=>this.manual=this.manual.filter(e=>!((e.source===a&&e.target===b)||(e.source===b&&e.target===a))));return true;}
    undo(){if(!this.undoStack.length)return false;this.redoStack.push(this.snapshot());this.restore(this.undoStack.pop());return true;}
    redo(){if(!this.redoStack.length)return false;this.undoStack.push(this.snapshot());this.restore(this.redoStack.pop());return true;}
    search(query){
      const terms=tokens(query);if(!terms.length)return this.notes.slice();
      let ids=null;for(const t of terms){const exact=this.index.get(t);const found=new Set([...exact,...this.index.prefix(t)]);ids=ids===null?found:new Set([...ids].filter(id=>found.has(id)));}
      return this.notes.filter(n=>ids.has(n.id));
    }
  }
  const api={HashTable,Stack,Queue,MaxHeap,Graph,MindMapEngine,normalize};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MindMapDSA=api;
})(typeof window!=='undefined'?window:globalThis);
