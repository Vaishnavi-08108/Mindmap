(function(root){
const norm=s=>String(s||'').toLowerCase().trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const edgeKey=(a,b)=>JSON.stringify([a,b].sort());
function relationships(engine){
 const notes=new Map(engine.notes.map(n=>[n.id,n])),manual=new Set(engine.manual.map(e=>edgeKey(e.source,e.target)));
 return engine.graph.edges.map(e=>{const a=notes.get(e.source),b=notes.get(e.target);if(!a||!b)return null;const shared=(a.tags||[]).filter(t=>(b.tags||[]).includes(t)),linked=manual.has(edgeKey(a.id,b.id));return {...e,shared,manual:linked,sameCollection:a.category===b.category,strength:shared.length+(linked?1:0)}}).filter(Boolean);
}
function weightedPath(engine,start,end){
 if(!engine.notes.some(n=>n.id===start)||!engine.notes.some(n=>n.id===end))return [];
 const adj=new Map(engine.notes.map(n=>[n.id,[]]));
 for(const e of relationships(engine)){const cost=1/Math.max(1,e.strength);adj.get(e.source).push([e.target,cost]);adj.get(e.target).push([e.source,cost]);}
 // Binary min-heap keeps Dijkstra at O((V+E) log V), rather than scanning all unsettled vertices.
 const heap=[];const push=x=>{heap.push(x);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=x[0])break;heap[i]=heap[p];i=p;}heap[i]=x;};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;while(true){let l=i*2+1,r=l+1,b=i;if(l<heap.length&&heap[l][0]<heap[b][0])b=l;if(r<heap.length&&heap[r][0]<heap[b][0])b=r;if(b===i)break;[heap[i],heap[b]]=[heap[b],heap[i]];i=b;}}return top;};
 const dist=new Map([[start,0]]),prev=new Map(),done=new Set();push([0,start]);
 while(heap.length){const [cost,v]=pop();if(done.has(v)||cost!==dist.get(v))continue;if(v===end){const path=[v];while(prev.has(path[0]))path.unshift(prev.get(path[0]));return path;}done.add(v);for(const [next,w] of adj.get(v)){const candidate=cost+w;if(!done.has(next)&&candidate<(dist.get(next)??Infinity)){dist.set(next,candidate);prev.set(next,v);push([candidate,next]);}}}
 return [];
}
function insights(engine){
 const edges=relationships(engine),count=new Map(engine.notes.map(n=>[n.id,0])),strong=new Map(count);
 for(const e of edges)for(const id of [e.source,e.target]){count.set(id,count.get(id)+1);if(e.strength>=2)strong.set(id,strong.get(id)+1);}
 const n=engine.notes.length;return engine.notes.map(note=>({note,degree:count.get(note.id),centrality:n>1?count.get(note.id)/(n-1):0,strong:strong.get(note.id)})).sort((a,b)=>b.degree-a.degree);
}
const stop=new Set('a an the how what which is are in of to for and does do can with from it this by first decide computers computer'.split(' '));
const concepts=[['cpu scheduling','process scheduler','task runs','ready process','time slice','round robin','fcfs','sjf','process priority'],['stack','lifo','last in first out','undo','backtrack','recursion'],['queue','fifo','first in first out','waiting line','enqueue','dequeue'],['hashing','hash table','bucket','collision','key lookup','dictionary'],['breadth first search','bfs','level order','shortest unweighted path'],['depth first search','dfs','deep traversal','backtracking'],['virtual memory','page fault','paging','physical frame','address translation'],['binary search tree','bst','ordered tree','sorted keys'],['priority queue','heap','highest priority','max heap']];
function rankedSearch(engine,query){const q=norm(query);if(!q)return engine.notes.slice();const terms=(q.match(/[\p{L}\p{N}]+/gu)||[]).filter(w=>!stop.has(w)),expansions=concepts.filter(g=>g.some(s=>q.includes(s))).flat();return engine.notes.map(n=>{const title=norm(n.title),tags=(n.tags||[]).map(norm).join(' '),body=norm(n.content+' '+n.category);let score=title===q?100:title.includes(q)?30:0;for(const t of terms){if(title.includes(t))score+=7;if(tags.includes(t))score+=4;if(body.includes(t))score+=1;}for(const term of expansions){if(title.includes(term))score+=10;else if(tags.includes(term))score+=4;else if(body.includes(term))score+=2;}return {n,score};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).map(x=>x.n);}
const intervals={again:1,hard:3,got:7};
function nextReviewInterval(status,settings={},old={}){
 const base=Math.max(1,Math.min(365,Number(settings[status])||intervals[status]||1));
 const history=Array.isArray(old.history)?old.history:[],successes=history.slice().reverse().findIndex(x=>x.status!=='got');
 const streak=successes<0?history.length:successes;
 if(status==='again')return Math.max(1,Math.round(Math.min(base,old.intervalDays||base)*0.5));
 if(status==='hard')return Math.max(1,Math.round(Math.min(base,old.intervalDays||base)*1.2));
 return Math.max(base,Math.min(365,Math.round((old.intervalDays||base)*(streak>=2?2.2:1.6))));
}
function review(status,settings={},old={},now=Date.now()){
 const days=nextReviewInterval(status,settings,old);
 return {last:now,due:now+days*86400000,intervalDays:days,confidence:status==='got'?3:status==='hard'?2:1,needsPractice:status!=='got',count:(old.count||0)+1,history:[...(Array.isArray(old.history)?old.history:[]),{at:now,status}].slice(-60)};
}
const due=(r,now=Date.now())=>!r?.due||r.due<=now;
function knowledgeGaps(engine,reviews={},now=Date.now()){
 const edges=relationships(engine),stats=insights(engine),notes=new Map(engine.notes.map(n=>[n.title.toLowerCase(),n]));
 return stats.map(s=>{
  const n=s.note,review=reviews[n.id]||{},visual=typeof VisualLibrary!=='undefined'?VisualLibrary.find(n.title):null;
  const prereqs=Array.isArray(n.prerequisites)&&n.prerequisites.length?n.prerequisites:(visual?.prerequisites||[]);
  const missing=prereqs.filter(p=>!notes.has(String(p).toLowerCase()));
  const overdue=!!review.due&&review.due<now,weak=s.degree===0||s.strong===0,low=review.confidence===1;
  const reasons=[];if(!s.degree)reasons.push('No graph connections');else if(!s.strong)reasons.push('No strong relationships');if(overdue)reasons.push('Review is overdue');if(low)reasons.push('Previously marked difficult');if(missing.length)reasons.push(missing.length+' prerequisite topic(s) not in your workspace');
  const score=(s.degree===0?35:weak?18:0)+(overdue?25:0)+(low?20:0)+Math.min(20,missing.length*10);
  return {note:n,score,reasons,missingPrerequisites:missing,priority:score>=50?'High':score>=25?'Medium':'Low'};
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
}
function recommendations(engine,reviews={},now=Date.now()){
 return knowledgeGaps(engine,reviews,now).slice(0,8).map(g=>({id:g.note.id,title:g.note.title,priority:g.priority,score:g.score,reasons:g.reasons,actions:[...(g.missingPrerequisites.length?['Add prerequisite notes: '+g.missingPrerequisites.join(', ')]:[]),...(g.note.tags?.length?['Connect using a genuinely shared concept tag']:['Add meaningful tags to expose related concepts']),...(g.reasons.includes('Review is overdue')||g.reasons.includes('Previously marked difficult')?['Review this topic in the Study deck']:[])]}));
}
function safeUrl(s){try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}}
function markdown(s){const lines=String(s||'').split('\n');let code=false,out=[],buf=[];const inline=x=>esc(x).replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');for(const line of lines){if(line.trim().startsWith('\x60\x60\x60')){if(code){out.push('<pre><code>'+esc(buf.join('\n'))+'</code></pre>');buf=[];}code=!code;continue;}if(code){buf.push(line);continue;}const h=line.match(/^(#{1,3})\s+(.+)/);if(h)out.push('<h'+(h[1].length+2)+'>'+inline(h[2])+'</h'+(h[1].length+2)+'>');else if(/^[-*]\s/.test(line))out.push('<div class="md-bullet">• '+inline(line.slice(2))+'</div>');else if(line.trim())out.push('<p>'+inline(line)+'</p>');}if(code)out.push('<pre><code>'+esc(buf.join('\n'))+'</code></pre>');return out.join('');}
const api={relationships,weightedPath,insights,rankedSearch,intervals,review,nextReviewInterval,due,knowledgeGaps,recommendations,safeUrl,markdown};
if(typeof module!=='undefined')module.exports=api;else root.MindMapIntelligence=api;
})(globalThis);
