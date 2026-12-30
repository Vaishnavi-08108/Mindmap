"use strict";
const {MindMapEngine,normalize}=MindMapDSA;
const KEY='mindmap-workspace-v1';
let initial;try{initial=JSON.parse(localStorage.getItem(KEY));}catch{}
let engine=new MindMapEngine(Array.isArray(initial?.notes)?initial.notes:MINDMAP_SAMPLE,Array.isArray(initial?.manual)?initial.manual:[]);
let view='graph',selected=engine.notes.some(n=>n.id==='n7')?'n7':engine.notes[0]?.id,category='All collections',query='',editing=null,graphView=null,selectedPath=[],deleteId=null;
const colors=['#a88bf9','#62cbd8','#ec9fcd','#f6c477','#80d1ad','#8aaeff','#e59a81','#bdacec'];
const known={'DSA':colors[0],'Java':colors[1],'Projects':colors[2],'Operating Systems':colors[3],'DBMS':colors[4],'Personal':colors[5]};
const colorFor=c=>known[c]||colors[[...c].reduce((a,x)=>a+x.charCodeAt(0),0)%colors.length];
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get=id=>engine.notes.find(n=>n.id===id);
const categories=()=>[...new Set(engine.notes.map(n=>n.category))].sort();
const catOption=(value,allowAll=true)=>(allowAll?'<option>All collections</option>':'')+categories().map(c=>'<option '+(c===value?'selected':'')+'>'+esc(c)+'</option>').join('');
const noteOptions=(exclude=null,selectedId=null)=>'<option value="">Select a note</option>'+engine.notes.filter(n=>n.id!==exclude).map(n=>'<option value="'+esc(n.id)+'" '+(n.id===selectedId?'selected':'')+'>'+esc(n.title)+'</option>').join('');
const tagHtml=n=>'<div class="tags">'+n.tags.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>';
const dot=c=>'<i class="category-dot" style="background:'+colorFor(c)+'"></i>';
let toastTimer;
function notify(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2600)}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(engine.snapshot()));return true;}catch{notify('Storage is unavailable. Export a backup to keep your notes.');return false;}}
function update(message){persist();if(!get(selected))selected=engine.notes[0]?.id;selectedPath=[];render();if(message)notify(message)}
function statCards(){const data=[['▤',engine.notes.length,'Total notes'],['◎',engine.graph.edges.length,'Connections'],['◈',categories().length,'Collections'],['#',engine.tags.size,'Unique tags']];return '<div class="stats">'+data.map(([i,v,t])=>'<div class="stat"><div class="stat-icon">'+i+'</div><div><div class="stat-value">'+v+'</div><div class="stat-label">'+t+'</div></div></div>').join('')+'</div>'}
function header(title,desc,actions=''){return '<div class="page-head"><div><h1>'+title+'</h1><p>'+desc+'</p></div><div class="heading-actions">'+actions+'</div></div>'}
function renderSidebar(){
 $('#nav-count').textContent=engine.notes.length;$('#cat-count').textContent=categories().length;
 $('#collections').innerHTML=categories().map(c=>'<button class="'+(view==='notes'&&category===c?'active':'')+'" data-category="'+esc(c)+'">'+dot(c)+esc(c)+'<span class="count">'+engine.notes.filter(n=>n.category===c).length+'</span></button>').join('');
 $$('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
 $('#undo').disabled=!engine.undoStack.length;$('#redo').disabled=!engine.redoStack.length;
 $('#crumb').textContent=({graph:'Knowledge graph',dashboard:'Overview',notes:category==='All collections'?'All notes':category,search:'Search',lab:'DSA lab'})[view];
 $('#category-options').innerHTML=categories().map(c=>'<option value="'+esc(c)+'">').join('');
}
function switchView(next,cat='All collections'){view=next;category=cat;query='';selectedPath=[];$('.sidebar').classList.remove('open');render();if(next==='search')$('#search-input')?.focus()}
function render(){
 if(graphView){graphView.destroy();graphView=null}
 if(category!=='All collections'&&!categories().includes(category))category='All collections';
 renderSidebar();const out=$('#content');
 if(view==='graph'){out.innerHTML=header('Knowledge graph','Explore how your ideas connect to one another.','<button class="secondary" data-view="lab">DSA lab</button><button class="primary" data-action="new">+ New note</button>')+
 statCards()+'<div class="graph-layout"><div class="panel graph-panel"><div class="panel-head"><div><h2>Knowledge network</h2><span class="minor" id="graph-count"></span></div><div class="graph-toolbar"><select class="filter-select" id="graph-filter" aria-label="Filter graph by collection">'+catOption(category)+'</select><button id="zoom-out" aria-label="Zoom out">−</button><button id="zoom-in" aria-label="Zoom in">+</button><button id="fit" class="fit" title="Fit graph">Fit</button></div></div><div class="graph-stage" id="graph-stage"><canvas id="graph-canvas" role="img" aria-label="Interactive knowledge graph. Select notes using the note list or click nodes in the graph."></canvas><span class="graph-caption">Drag to pan · Scroll to zoom · Click a node</span></div><div class="legend">'+categories().map(c=>'<span>'+dot(c)+esc(c)+'</span>').join('')+'</div></div><div class="panel inspector"><div class="panel-head"><h2>Note details</h2><span class="minor">Selected node</span></div><div class="inspector-body" id="inspector"></div></div></div><div class="panel explore-panel"><div class="explore-title"><h2>Connection explorer</h2><p>Find the shortest connection path using BFS.</p></div><div class="explore-controls"><select id="path-start" class="filter-select" aria-label="Start note">'+noteOptions(null,selected)+'</select><select id="path-end" class="filter-select" aria-label="Destination note">'+noteOptions()+'</select><button class="secondary" id="find-path">Find path</button></div><div class="explore-result" id="path-result" hidden></div></div>';
   graphView=new NetworkCanvas($('#graph-canvas'));renderInspector();$('#graph-filter').value=category;
   $('#graph-filter').onchange=e=>{category=e.target.value;selectedPath=[];graphView.layout();renderInspector()};
   $('#zoom-in').onclick=()=>graphView.zoom(1.2);$('#zoom-out').onclick=()=>graphView.zoom(1/1.2);$('#fit').onclick=()=>graphView.fit();
   $('#find-path').onclick=()=>{const a=$('#path-start').value,b=$('#path-end').value;if(!a||!b){notify('Select both notes first.');return;}category='All collections';$('#graph-filter').value=category;selectedPath=engine.graph.shortestPath(a,b);graphView.layout();const result=$('#path-result');result.hidden=false;result.textContent=selectedPath.length?selectedPath.map(id=>get(id).title).join('  →  ')+'  ·  '+(selectedPath.length-1)+' connection(s)':'No connection path found between these notes.';};
 }else if(view==='dashboard'){
   const rec=engine.notes.slice().sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||''))).slice(0,6);
   out.innerHTML=header('Your knowledge space','A connected home for everything you learn.','<button class="primary" data-action="new">+ New note</button>')+statCards()+
   '<div class="dashboard-grid"><div class="panel dash-card"><h2>Recently updated</h2><div class="mini-list">'+(rec.map(n=>'<button data-open="'+esc(n.id)+'">'+dot(n.category)+esc(n.title)+'<span class="minor">'+esc(n.category)+'</span></button>').join('')||'<div class="empty">No notes yet.</div>')+'</div></div><div class="panel dash-card"><h2>Your collections</h2>'+categories().map(c=>{let count=engine.notes.filter(n=>n.category===c).length;return '<div class="category-row"><div class="bar-label"><span>'+esc(c)+'</span><span>'+count+' notes</span></div><div class="bar-track"><div class="bar-fill" style="width:'+(100*count/Math.max(1,engine.notes.length))+'%;background:'+colorFor(c)+'"></div></div></div>'}).join('')+'</div><div class="panel dash-card"><h2>Knowledge connections</h2><p style="color:var(--muted);line-height:1.6">'+engine.graph.components().length+' connected group(s) across '+engine.notes.length+' notes. Explore their links and find relationships you might have missed.</p><button class="secondary" data-view="graph">Open knowledge graph</button></div><div class="panel dash-card"><h2>Data structures in action</h2><p style="color:var(--muted);line-height:1.6">'+engine.index.size+' indexed keywords · '+engine.undoStack.length+' undo states · '+engine.redoStack.length+' redo states</p><button class="secondary" data-view="lab">Inspect DSA engine</button></div></div>';
 }else if(view==='notes'||view==='search'){
   out.innerHTML=header(view==='search'?'Search notes':category==='All collections'?'All notes':esc(category),view==='search'?'Find ideas by title, tags, collection or content.':'Capture your knowledge, give it context, and connect related ideas.','<button class="primary" data-action="new">+ New note</button>')+
   '<div class="searchbar"><span>⌕</span><input id="search-input" type="search" placeholder="Search titles, content or tags..." value="'+esc(query)+'" aria-label="Search notes"></div><div class="filter-row"><span id="results-count"></span><select id="notes-filter" class="filter-select" aria-label="Filter notes">'+catOption(category)+'</select></div><div class="notes-grid" id="notes-grid"></div>';
   $('#notes-filter').value=category;$('#notes-filter').onchange=e=>{category=e.target.value;renderSidebar();updateNotes()};
   $('#search-input').oninput=e=>{query=e.target.value;updateNotes()};updateNotes();
 }else if(view==='lab'){
   const sample=engine.notes[0];const adj=engine.notes.slice(0,6).map(n=>n.title+' → '+engine.graph.neighbors(n.id).map(id=>get(id).title).join(' → ')).join('\n');
   const bucket=engine.index.buckets.map((e,i)=>({e,i})).find(x=>x.e?.next)||engine.index.buckets.map((e,i)=>({e,i})).find(x=>x.e);
   let chain=[];for(let e=bucket?.e;e;e=e.next)chain.push(e.key+' ['+e.values.length+' ID(s)]');
   const bfs=sample?engine.graph.bfs(sample.id).map(id=>get(id).title).join(' → '):'No vertices yet';
   out.innerHTML=header('DSA lab','Inspect the actual structures that power MindMap.','<button class="secondary" data-view="graph">Back to graph</button>')+
   '<div class="panel architecture"><div><strong>Presentation</strong><br>HTML · CSS · Canvas</div><span>⇄</span><div><strong>Application logic</strong><br>JavaScript</div><span>⇄</span><div><strong>DSA engine</strong><br>Custom structures</div><span>⇄</span><div><strong>Storage</strong><br>LocalStorage · JSON</div></div><div class="lab-grid">'+
   '<div class="panel lab-card"><h2>Graph · linked adjacency lists</h2><p>Undirected vertices are notes. Linked edges represent shared tags or manual links.</p><pre>'+esc(adj||'Empty graph')+'</pre><p class="complexity">Traversal: O(V + E) · Space: O(V + E)</p></div>'+
   '<div class="panel lab-card"><h2>Hash table · separate chaining</h2><p>'+engine.index.size+' indexed keys in '+engine.index.buckets.length+' buckets. Each bucket stores a linked chain of keyword entries.</p><pre>'+esc(bucket?'Bucket '+bucket.i+': '+chain.join(' → ')+' → null':'No indexed keywords')+'</pre><p class="complexity">Exact key lookup: average O(1) with a low load factor; worst-case O(K). Prefix search scans keys.</p></div>'+
   '<div class="panel lab-card"><h2>Two stacks · undo and redo</h2><p>Each mutation pushes the previous workspace snapshot. Undo restores it and pushes the current state to redo.</p><div class="lab-stack"><span>Undo stack — '+engine.undoStack.length+' state(s)</span><span>Redo stack — '+engine.redoStack.length+' state(s)</span></div><div class="inspector-actions"><button class="secondary" data-action="undo" '+(!engine.undoStack.length?'disabled':'')+'>Undo</button><button class="secondary" data-action="redo" '+(!engine.redoStack.length?'disabled':'')+'>Redo</button></div><p class="complexity">Push/pop: O(1) amortized; snapshots and reindexing cost additional time and space.</p></div>'+
   '<div class="panel lab-card"><h2>Queue · breadth-first search</h2><p>FIFO traversal explores neighbors level by level. The same BFS finds shortest unweighted paths.</p><pre>'+esc(bfs)+'</pre><p class="complexity">Time: O(V + E) · Auxiliary space: O(V)</p></div>'+
   '<div class="panel lab-card"><h2>Depth-first search · knowledge islands</h2><p>Iterative DFS uses a stack to identify all connected components.</p><pre>'+esc(engine.graph.components().map((a,i)=>'Group '+(i+1)+': '+a.map(id=>get(id).title).join(', ')).join('\n')||'No groups')+'</pre><p class="complexity">Time: O(V + E) · Auxiliary space: O(V)</p></div>'+
   '<div class="panel lab-card"><h2>Arrays · note records</h2><p>Note objects store IDs, title, content, category and tags. The array persists as JSON in browser storage.</p><pre>'+esc(sample?JSON.stringify(sample,null,2):'[]')+'</pre><p class="complexity">Indexed access: O(1) · Finding a note by ID here: O(V)</p></div></div>';
 }
}
function updateNotes(){
 const notes=engine.search(query).filter(n=>category==='All collections'||n.category===category);
 $('#results-count').textContent=notes.length+' note'+(notes.length===1?'':'s');
 $('#notes-grid').innerHTML=notes.length?notes.map(n=>'<article class="panel note-card" tabindex="0" role="button" data-open="'+esc(n.id)+'" aria-label="Open '+esc(n.title)+'"><div class="note-card-head"><span class="pill">'+dot(n.category)+esc(n.category)+'</span><span class="minor">'+engine.graph.neighbors(n.id).length+' links</span></div><h3>'+esc(n.title)+'</h3><p>'+esc(n.content||'No content yet.')+'</p>'+tagHtml(n)+'</article>').join(''):'<div class="panel empty" style="grid-column:1/-1"><strong>No matching notes</strong>Try another keyword, or create a new note.</div>';
}
function renderInspector(){
 const el=$('#inspector');if(!el)return;const n=get(selected);
 if(!n){el.innerHTML='<div class="empty"><strong>Select a note</strong>Create a note to start connecting ideas.<button class="secondary" data-action="new">New note</button></div>';return}
 const neighbors=engine.graph.neighbors(n.id);
 el.innerHTML='<div class="pill">'+dot(n.category)+esc(n.category)+'</div><h3>'+esc(n.title)+'</h3><div class="note-text">'+esc(n.content||'No content yet.')+'</div><div>'+tagHtml(n)+'</div><div><p class="section-label">Connected notes · '+neighbors.length+'</p><div class="related">'+(neighbors.map(id=>{const x=get(id);return '<button data-open="'+esc(id)+'">'+dot(x.category)+esc(x.title)+'<span>›</span></button>'}).join('')||'<div class="note-text">No connections yet. Add a shared tag or create a link below.</div>')+'</div></div><div><p class="section-label">Manual connection</p><div class="link-form"><select id="link-to" class="filter-select" aria-label="Connect to note">'+noteOptions(n.id)+'</select><button class="secondary" id="link-button">Link</button></div></div><div class="inspector-actions"><button class="secondary" data-action="edit">Edit note</button><button class="danger" data-action="delete">Delete</button></div>';
 $('#link-button').onclick=()=>{const dest=$('#link-to').value;if(!dest){notify('Choose a note to connect.');return}if(engine.link(n.id,dest))update('Manual connection added.');else notify('Connection already exists.')};
}
function openNote(id){if(!get(id))return;selected=id;selectedPath=[];if(view!=='graph'){view='graph';category='All collections';render();}else{if(category!=='All collections'&&get(id).category!==category){category='All collections';$('#graph-filter').value=category;graphView.layout()}renderInspector();graphView.draw();$('#path-start').value=id;const result=$('#path-result');if(result)result.hidden=true;}}
function openEditor(id=null){
 editing=id;const n=get(id);$('#editor-heading').textContent=n?'Edit note':'New note';$('#note-title').value=n?.title||'';$('#note-category').value=n?.category||(category!=='All collections'?category:'');$('#note-tags').value=n?.tags.join(', ')||'';$('#note-content').value=n?.content||'';$('#editor').showModal();$('#note-title').focus();
}
$('#editor-form').onsubmit=e=>{e.preventDefault();const title=$('#note-title').value.trim();if(!title){notify('Please give your note a title.');return}const old=get(editing),id=editing||('n-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)));const date=new Date().toISOString();
 engine.saveNote({id,title,category:$('#note-category').value,content:$('#note-content').value,tags:$('#note-tags').value.split(','),createdAt:old?.createdAt||date,updatedAt:date});selected=id;$('#editor').close();if(view==='graph'&&category!=='All collections'&&get(id).category!==category)category='All collections';update(old?'Note updated.':'Note created. Related tags connected automatically.');};
$('#close-editor').onclick=$('#cancel-editor').onclick=()=>$('#editor').close();
$('#confirm-dialog').addEventListener('close',()=>{if($('#confirm-dialog').returnValue==='delete'&&deleteId){engine.deleteNote(deleteId);update('Note deleted. Use Undo to restore it.')}deleteId=null});
function action(name){if(name==='new')openEditor();else if(name==='edit')openEditor(selected);else if(name==='delete'&&get(selected)){deleteId=selected;$('#confirm-text').textContent='“'+get(selected).title+'” and its connections will be removed. You can undo this action.';$('#confirm-dialog').returnValue='cancel';$('#confirm-dialog').showModal();}else if(name==='undo'){if(engine.undo())update('Previous state restored.')}else if(name==='redo'){if(engine.redo())update('Change redone.');}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-view],[data-category],[data-open],[data-action]');if(!b)return;if(b.dataset.view)switchView(b.dataset.view);else if(b.dataset.category)switchView('notes',b.dataset.category);else if(b.dataset.open)openNote(b.dataset.open);else if(b.dataset.action)action(b.dataset.action);});
document.addEventListener('keydown',e=>{const active=e.target;const typing=['INPUT','TEXTAREA','SELECT'].includes(active.tagName)||active.isContentEditable;if(active.matches?.('article[data-open]')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openNote(active.dataset.open);return}if(typing||$('#editor').open||$('#confirm-dialog').open)return;
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();switchView('search')}else if(e.key.toLowerCase()==='n'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();openEditor()}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();action(e.shiftKey?'redo':'undo')}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();action('redo')}});
$('#new-note').onclick=()=>openEditor();$('#undo').onclick=()=>action('undo');$('#redo').onclick=()=>action('redo');$('#quick-search').onclick=()=>switchView('search');$('#mobile-menu').onclick=()=>$('.sidebar').classList.toggle('open');
$('#export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(engine.snapshot(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='mindmap-workspace.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Workspace exported.')};

// Dependency-free Canvas graph renderer; data comes exclusively from the custom Graph class.
class NetworkCanvas{
 constructor(canvas){this.c=canvas;this.ctx=canvas.getContext('2d');this.stage=canvas.parentElement;this.positions=new Map();this.scale=1;this.panX=0;this.panY=0;this.drag=null;this.hover=null;this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(this.stage);this.resize();this.layout();
 canvas.addEventListener('pointerdown',e=>this.down(e));canvas.addEventListener('pointermove',e=>this.move(e));canvas.addEventListener('pointerup',e=>this.up(e));canvas.addEventListener('pointercancel',()=>this.drag=null);canvas.addEventListener('pointerleave',()=>{if(!this.drag){this.hover=null;this.draw()}});canvas.addEventListener('wheel',e=>{e.preventDefault();this.zoom(Math.exp(-e.deltaY*.0012),e.offsetX,e.offsetY)},{passive:false});
 }
 destroy(){this.observer.disconnect()}
 visible(){return engine.notes.filter(n=>category==='All collections'||n.category===category)}
 resize(){const r=this.stage.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);this.w=r.width;this.h=r.height;this.c.width=Math.max(1,Math.round(r.width*dpr));this.c.height=Math.max(1,Math.round(r.height*dpr));this.dpr=dpr;this.draw()}
 layout(){const nodes=this.visible();const ids=new Set(nodes.map(n=>n.id));const edges=engine.graph.edges.filter(e=>ids.has(e.source)&&ids.has(e.target));this.nodes=nodes;this.edges=edges;this.positions=new Map();
 const groups=[...new Set(nodes.map(n=>n.category))];const count=nodes.length;const spread=Math.max(155,Math.sqrt(count)*66);const groupRadius=groups.length===1?0:spread*.54;
 groups.forEach((g,gi)=>{const group=nodes.filter(n=>n.category===g);const theta=-Math.PI/2+gi*2*Math.PI/Math.max(groups.length,1),cx=Math.cos(theta)*groupRadius,cy=Math.sin(theta)*groupRadius;group.forEach((n,j)=>{const a=j*2*Math.PI/Math.max(group.length,1)+gi*.55;const rad=group.length===1?0:48+8*group.length;this.positions.set(n.id,{x:cx+Math.cos(a)*rad,y:cy+Math.sin(a)*rad})})});
 const p=this.positions;const iterate=Math.min(110,Math.max(28,1600/Math.max(1,count)));
 for(let t=0;t<iterate;t++){const force=new Map(nodes.map(n=>[n.id,{x:0,y:0}]));for(let i=0;i<count;i++)for(let j=i+1;j<count;j++){const a=p.get(nodes[i].id),b=p.get(nodes[j].id);let dx=a.x-b.x,dy=a.y-b.y,d=Math.max(1,Math.hypot(dx,dy));const f=2600/(d*d);const fa=force.get(nodes[i].id),fb=force.get(nodes[j].id);fa.x+=dx/d*f;fa.y+=dy/d*f;fb.x-=dx/d*f;fb.y-=dy/d*f}
 for(const e of edges){const a=p.get(e.source),b=p.get(e.target),dx=b.x-a.x,dy=b.y-a.y,d=Math.max(1,Math.hypot(dx,dy)),f=(d-125)*.075,fa=force.get(e.source),fb=force.get(e.target);fa.x+=dx/d*f;fa.y+=dy/d*f;fb.x-=dx/d*f;fb.y-=dy/d*f}
 for(const n of nodes){const a=p.get(n.id),f=force.get(n.id);a.x+=Math.max(-8,Math.min(8,f.x-a.x*.004));a.y+=Math.max(-8,Math.min(8,f.y-a.y*.004))}
 }
 for(const point of this.positions.values())point.x*=Math.max(1,Math.min(1.7,this.w/Math.max(1,this.h)));
 $('#graph-count').textContent=count+' nodes · '+edges.length+' connections';this.fit();
 }
 fit(){if(!this.nodes?.length){this.scale=1;this.panX=this.panY=0;this.draw();return}const p=[...this.positions.values()],minX=Math.min(...p.map(n=>n.x))-85,maxX=Math.max(...p.map(n=>n.x))+85,minY=Math.min(...p.map(n=>n.y))-75,maxY=Math.max(...p.map(n=>n.y))+75;this.scale=Math.max(.22,Math.min(1.3,this.w/(maxX-minX),this.h/(maxY-minY)));this.panX=-(minX+maxX)/2*this.scale;this.panY=-(minY+maxY)/2*this.scale;this.draw()}
 zoom(z,x=this.w/2,y=this.h/2){const old=this.scale;this.scale=Math.max(.18,Math.min(3,old*z));const ratio=this.scale/old;this.panX=(this.panX+this.w/2-x)*ratio+x-this.w/2;this.panY=(this.panY+this.h/2-y)*ratio+y-this.h/2;this.draw()}
 screen(p){return {x:this.w/2+this.panX+p.x*this.scale,y:this.h/2+this.panY+p.y*this.scale}}
 radius(n){return Math.max(6,Math.min(20,(9+Math.sqrt(engine.graph.neighbors(n.id).length)*2.4)*this.scale))}
 hit(x,y){if(!this.nodes)return null;for(const n of this.nodes.slice().reverse()){const p=this.screen(this.positions.get(n.id));if(Math.hypot(p.x-x,p.y-y)<this.radius(n)+9)return n.id}return null}
 down(e){const id=this.hit(e.offsetX,e.offsetY);this.drag={id,x:e.offsetX,y:e.offsetY,sx:e.offsetX,sy:e.offsetY,moved:false};this.c.setPointerCapture(e.pointerId)}
 move(e){if(!this.drag){const h=this.hit(e.offsetX,e.offsetY);if(h!==this.hover){this.hover=h;this.c.style.cursor=h?'pointer':'grab';this.draw()}return}const d=this.drag,dx=e.offsetX-d.x,dy=e.offsetY-d.y;d.x=e.offsetX;d.y=e.offsetY;if(Math.hypot(d.x-d.sx,d.y-d.sy)>4)d.moved=true;if(!d.moved)return;if(d.id){const p=this.positions.get(d.id);p.x+=dx/this.scale;p.y+=dy/this.scale;}else{this.panX+=dx;this.panY+=dy;}this.draw()}
 up(e){if(!this.drag)return;const d=this.drag;this.drag=null;if(d.id&&!d.moved)openNote(d.id);if(this.c.hasPointerCapture(e.pointerId))this.c.releasePointerCapture(e.pointerId)}
 draw(){const c=this.ctx;if(!c||!this.w)return;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,this.w,this.h);if(!this.nodes?.length){c.fillStyle='#a4a7bd';c.font='14px system-ui';c.textAlign='center';c.fillText('No notes in this collection',this.w/2,this.h/2);return}
 const related=new Set(engine.graph.neighbors(selected));const pathEdge=(a,b)=>selectedPath.length>1&&selectedPath.some((n,i)=>i<selectedPath.length-1&&((n===a&&selectedPath[i+1]===b)||(n===b&&selectedPath[i+1]===a)));
 for(const e of this.edges){const a=this.screen(this.positions.get(e.source)),b=this.screen(this.positions.get(e.target));const path=pathEdge(e.source,e.target),active=e.source===selected||e.target===selected;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle=path?'#f9d67c':active?'#9178ce':e.type==='manual'?'#71a3c9':'#3a4057';c.lineWidth=path?3:active?1.8:1;c.globalAlpha=path?1:active?.95:.67;c.stroke();}c.globalAlpha=1;
 for(const n of this.nodes){const a=this.screen(this.positions.get(n.id)),r=this.radius(n),active=n.id===selected,highlight=active||this.hover===n.id||selectedPath.includes(n.id),col=colorFor(n.category);c.beginPath();c.arc(a.x,a.y,r+(highlight?8:4),0,Math.PI*2);c.fillStyle=col;c.globalAlpha=highlight?.18:.07;c.fill();c.globalAlpha=1;c.beginPath();c.arc(a.x,a.y,r,0,Math.PI*2);c.fillStyle=col;c.shadowColor=col;c.shadowBlur=highlight?16:5;c.fill();c.shadowBlur=0;if(highlight){c.strokeStyle=selectedPath.includes(n.id)?'#f9d67c':'#f0e8ff';c.lineWidth=2;c.stroke()}}
 const occupied=this.nodes.map(n=>{const a=this.screen(this.positions.get(n.id)),r=this.radius(n)+3;return {x:a.x-r,y:a.y-r,w:r*2,h:r*2}});
 const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 const order=this.nodes.slice().sort((a,b)=>(b.id===selected?100:related.has(b.id)?10:0)-(a.id===selected?100:related.has(a.id)?10:0));
 for(const n of order){const active=n.id===selected,highlight=active||this.hover===n.id||selectedPath.includes(n.id);if(!highlight&&!related.has(n.id)&&this.scale<.48&&this.nodes.length>10)continue;
 const a=this.screen(this.positions.get(n.id)),r=this.radius(n),font=Math.max(11,Math.min(13,11*this.scale+3));c.font=(active?'650 ':'500 ')+font+'px system-ui';const label=n.title.length>26?n.title.slice(0,24)+'…':n.title,w=c.measureText(label).width+6,h=font+5;
 const options=[{x:a.x-w/2,y:a.y+r+5,w,h},{x:a.x-w/2,y:a.y-r-h-5,w,h},{x:a.x+r+6,y:a.y-h/2,w,h},{x:a.x-r-w-6,y:a.y-h/2,w,h},{x:a.x-w/2,y:a.y+r+20,w,h}];
 const box=options.find(b=>b.x>=1&&b.y>=1&&b.x+b.w<this.w-1&&b.y+b.h<this.h-1&&!occupied.some(o=>overlaps(b,o)))||(highlight?options[0]:null);if(!box)continue;occupied.push(box);
 c.textAlign='center';c.textBaseline='top';c.lineWidth=4;c.strokeStyle='#13151f';c.strokeText(label,box.x+w/2,box.y+2);c.fillStyle=active?'#f3edff':'#d0d0e1';c.fillText(label,box.x+w/2,box.y+2);
 }
 }
}
persist();render();
