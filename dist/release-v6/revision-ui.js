/* Focused revision reader: operation, diagram, highlighted pseudocode, optional notes/tutor. */
const REV_KEY='mindmap-revision-sim-v2';let revisionRecords={};
try{let r=JSON.parse(localStorage.getItem(REV_KEY)||'{}');if(r&&typeof r==='object'&&!Array.isArray(r))revisionRecords=r;}catch{}
function saveRevision(){try{localStorage.setItem(REV_KEY,JSON.stringify(revisionRecords));}catch{}}
const simEsc=x=>esc(String(x??''));
function simTree(node,active){
 if(!node)return '<span class="sim-empty">Empty tree · root = NULL</span>';
 const points=[],edges=[];
 function walk(n,x,y,span,parent){if(!n)return;points.push({n,x,y});if(parent)edges.push([parent.x,parent.y,x,y]);const next=Math.max(17,span*.51);walk(n.left,x-span,y+57,next,{x,y});walk(n.right,x+span,y+57,next,{x,y});}
 walk(node,210,30,100,null);const min=Math.min(0,...points.map(p=>p.x-28)),max=Math.max(420,...points.map(p=>p.x+28)),height=Math.max(...points.map(p=>p.y))+34;
 return '<svg class="sim-tree" viewBox="'+min+' 0 '+(max-min)+' '+height+'" role="img" aria-label="Binary tree">'+edges.map(([x,y,q,r])=>'<line x1="'+x+'" y1="'+y+'" x2="'+q+'" y2="'+r+'" stroke="#8b839e" stroke-width="2.4"/>').join('')+points.map(({n,x,y})=>'<circle cx="'+x+'" cy="'+y+'" r="21" fill="'+(active.includes(n.id)?'#ffd671':'#fff')+'" stroke="'+(active.includes(n.id)?'#41328c':'#8c83a6')+'" stroke-width="'+(active.includes(n.id)?3:1.8)+'"/><text x="'+x+'" y="'+(y+5)+'" font-size="14" font-weight="700" text-anchor="middle" fill="#242038">'+simEsc(n.v)+'</text>').join('')+'</svg>';
}
function simGraph(f){
 const pts=[[155,30],[74,97],[244,97],[25,173],[178,173]],a=new Set(f.active),seen=new Set(f.visited),done=new Set(f.processed);
 return '<svg class="sim-graph" viewBox="0 0 300 210" role="img" aria-label="Graph; yellow active, mint processed, lavender discovered">'+f.edges.map(([u,v,w])=>{let [x,y]=pts[u],[q,r]=pts[v];return '<line x1="'+x+'" y1="'+y+'" x2="'+q+'" y2="'+r+'" stroke="'+(a.has(u)&&a.has(v)?'#5340aa':'#988eaa')+'" stroke-width="'+(a.has(u)&&a.has(v)?4:2)+'"/>'+(f.weighted?'<rect x="'+((x+q)/2-11)+'" y="'+((y+r)/2-10)+'" width="22" height="19" rx="5" fill="white"/><text x="'+((x+q)/2)+'" y="'+((y+r)/2+4)+'" text-anchor="middle" fill="#2b233e" font-size="12">'+w+'</text>':'')}).join('')+f.nodes.map((n,i)=>{let[x,y]=pts[i];return '<circle cx="'+x+'" cy="'+y+'" r="22" fill="'+(a.has(i)?'#ffd671':done.has(i)?'#91d7bd':seen.has(i)?'#cec1fa':'white')+'" stroke="#554b73" stroke-width="'+(a.has(i)?3:1.5)+'"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="16" font-weight="700" fill="#28233b">'+n+'</text>'+(f.weighted?'<text x="'+x+'" y="'+(y+37)+'" text-anchor="middle" font-size="13" font-weight="700" fill="#38314e">'+(f.dist[i]??'∞')+'</text>':'')}).join('')+'</svg>';
}
function simArt(t,f){
 const a=new Set(f.active||[]),cells=f.cells||[];
 function cell(v,i,tag=''){return '<div class="sim-slot '+(a.has(i)?'highlight ':'')+(v==null?'vacant':'')+'"><span class="sim-pointer">'+tag+'</span><b>'+simEsc(v==null?'—':v)+'</b><small>'+i+'</small></div>'}
 if(t.kind==='guided'){return '<div class="guided-art">'+lessonFrame(f.lesson,f.frame)+'</div>'}
 if(t.kind==='queue'){
  const ptr=i=>(i===f.front?'<span class="front-mark">F</span>':'')+(i===f.rear?'<span class="rear-mark">R</span>':'');
  if(f.ring){return '<div class="sim-ring" aria-label="Circular array with front and rear"><div class="ring-note">wrap<br><b>mod 6</b></div>'+cells.map((v,i)=>{const angle=(i/6)*2*Math.PI-Math.PI/2;return '<div class="sim-ring-pos" style="--x:'+(50+42*Math.cos(angle))+'%;--y:'+(50+40*Math.sin(angle))+'%">'+cell(v,i,ptr(i))+'</div>'}).join('')+'</div>'}
  return '<div class="sim-queue-caption"><span class="front-mark">FRONT · remove</span><span class="rear-mark">REAR · insert</span></div><div class="sim-array">'+cells.map((v,i)=>cell(v,i,ptr(i))).join('')+'</div>';
 }
 if(t.kind==='array')return '<div class="sim-array">'+cells.map((v,i)=>cell(v,i)).join('')+'</div>';
 if(t.kind==='stack')return '<div class="sim-stack"><span class="sim-caption">TOP</span>'+cells.map((v,i)=>cell(v,i,i===f.top?'<span class="rear-mark">TOP</span>':'')).reverse().join('')+'<span class="sim-caption">BASE</span></div>';
 if(t.kind==='list')return '<div class="sim-list"><span class="front-mark">HEAD</span>'+cells.map((v,i)=>'<span class="sim-connector">'+(i&&f.double?'⇄':'→')+'</span><div class="sim-node '+(a.has(i)?'highlight':'')+'"><b>'+simEsc(v)+'</b><small>next'+(f.double?' / prev':'')+'</small></div>').join('')+'<span class="sim-connector">→</span><span class="sim-null">NULL</span></div>';
 if(t.kind==='hash')return '<div class="sim-buckets">'+f.buckets.map((b,i)=>'<div class="sim-bucket '+(a.has(i)?'highlight':'')+'"><b>'+i+'</b><span>→</span><div>'+ (b.length?b.map(x=>'<span class="sim-hash-item">'+simEsc(x)+'</span>').join('<span>→</span>'):'<span class="sim-null">empty</span>')+'</div></div>').join('')+'</div>';
 if(t.kind==='bst')return simTree(f.tree,f.active);
 if(t.kind==='heap'){const build=i=>i<cells.length?{id:i,v:cells[i],left:build(2*i+1),right:build(2*i+2)}:null;return simTree(build(0),f.active)+'<div class="sim-array heap-array">'+cells.map((v,i)=>cell(v,i)).join('')+'</div>';}
 if(t.kind==='graph')return simGraph(f);
 return '';
}
function simVariables(t,f){
 const vars=[];
 if(t.kind==='queue')vars.push(['front',f.front],['rear',f.rear],['count',f.count],['capacity',6]);
 if(t.kind==='stack')vars.push(['top',f.top],['count',f.count],['capacity',6]);
 if(t.kind==='array')vars.push(['n',f.count],['capacity',6]);
 if(t.kind==='list')vars.push(['head',f.cells[0]??'NULL'],['nodes',f.count]);
 if(t.kind==='hash')vars.push(['keys',f.count],['buckets',f.buckets.length]);
 if(t.kind==='graph'){if(t.code[0].startsWith('mark'))vars.push(['Queue',f.pending.join(' · ')||'empty'],['Discovered',f.visited.map(i=>'ABCDE'[i]).join(' · ')||'—'],['Processed',f.processed.map(i=>'ABCDE'[i]).join(' · ')||'—']);else if(f.weighted)vars.push(['Settled',f.processed.map(i=>'ABCDE'[i]).join(' · ')||'—']);else vars.push(['Call stack',f.pending.join(' · ')||'empty'],['Visited',f.visited.map(i=>'ABCDE'[i]).join(' · ')||'—']);}
 if(f.sequence)vars.push(['Output',f.sequence.join(' · ')||'—']);
 return vars.length?'<dl class="sim-vars">'+vars.map(([k,v])=>'<div><dt>'+simEsc(k)+'</dt><dd>'+simEsc(v)+'</dd></div>').join('')+'</dl>':'';
}
function revisionQuick(n,t,l){
 if(!l)return '<div class="quick-revision"><h2>My note</h2><div class="markdown">'+MI.markdown(n.content)+'</div></div>';
 return '<div class="quick-revision"><h2>Key points</h2><p class="quick-definition">'+esc(l.overview)+'</p><ul>'+l.mechanism.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><div class="quick-facts"><p><b>Complexity</b> '+esc(l.complexity)+'</p><p><b>Remember</b> '+esc(l.pitfall)+'</p></div><details class="quick-extra"><summary>Application &amp; recall question</summary><p>'+esc(l.application)+'</p><p><b>'+esc(n.question||t.question)+'</b></p><details><summary>Show answer</summary><p>'+esc(n.answer||t.answer)+'</p></details></details></div>';
}
function revisionExtras(n,t){
 let saved=!catalogTopic,related=saved?MI.relationships(engine).filter(e=>e.source===n.id||e.target===n.id).sort((a,b)=>b.strength-a.strength).slice(0,10):[],prereqs=Array.isArray(n.prerequisites)&&n.prerequisites.length?n.prerequisites:t.prerequisites||[],source=MI.safeUrl(n.source),version=Array.isArray(n.versions)?n.versions:[];
 return '<div class="extras-content"><h2>My notes</h2><div class="markdown">'+(MI.markdown(n.content)||'<p>No note content yet.</p>')+'</div>'+ (saved?'<button class="secondary" data-action="edit">Edit note</button>':'<button class="primary" data-add-topic="'+esc(n.id)+'">Add to workspace</button>')+tagHtml(n)+(source?'<p><a href="'+esc(source)+'" target="_blank" rel="noopener noreferrer">Source</a></p>':'')+(validAttachment(n.attachment)?'<div class="attachment"><a download="'+esc(n.attachment.name)+'" href="'+esc(n.attachment.data)+'">Download '+esc(n.attachment.name)+'</a></div>':'')+'<details><summary>Version history ('+version.length+')</summary>'+version.map((v,i)=>'<div class="version-row"><span>'+esc(new Date(v.at).toLocaleString())+' · '+esc(v.title)+'</span><button class="secondary" data-restore-version="'+i+'">Restore</button></div>').join('')+'</details><h2>Related topics</h2>'+prereqs.map(name=>{let rel=engine.notes.find(x=>x.title===name),cat=VisualLibrary.find(name);return '<button class="relation-btn" '+(rel?'data-read="'+esc(rel.id)+'"':cat?'data-library="'+esc(cat.id)+'"':'disabled')+'>'+esc(name)+' · prerequisite</button>'}).join('')+related.map(e=>{let x=get(e.source===n.id?e.target:e.source);return '<button class="relation-btn" data-read="'+esc(x.id)+'">'+esc(x.title)+'</button>'}).join('')+'</div>';
}
function revisionView(){
 const n=catalogTopic||get(selected);if(!n)return header('Note unavailable','Choose a topic from the library.','<button class="secondary" data-view="library">Library</button>');
 const t=VisualLibrary.find(n.title)||fallbackTopic(n),l=MindMapLessons.get(t.title),saved=!catalogTopic,r=topicMemory(n,t);
 return '<div class="revision-heading"><div><div class="revision-kicker">'+esc(n.category)+'</div><h1>'+esc(n.title)+'</h1></div><div class="heading-actions"><button class="secondary" data-view="library">All topics</button>'+(saved?'<button class="secondary" data-open="'+esc(n.id)+'">View in graph</button>':'')+'</div></div>'+
 '<div class="revision-tabs" role="tablist" aria-label="Study options">'+(l?'<button role="tab" aria-selected="true" data-revision-tab="sim">Simulation</button>':'')+'<button role="tab" aria-selected="'+(!l)+'" data-revision-tab="quick">Quick revision</button><button role="tab" aria-selected="false" data-revision-tab="tutor">Ask tutor'+(r.history.length?' ('+r.history.length+')':'')+'</button><button role="tab" aria-selected="false" data-revision-tab="extras">My notes &amp; links</button></div>'+
 '<div class="revision-body"><section class="revision-section" id="revision-sim" '+(!l?'hidden':'')+'></section><section class="revision-section" id="revision-quick" '+(l?'hidden':'')+'>'+revisionQuick(n,t,l)+'</section><section class="revision-section" id="revision-tutor" hidden>'+tutorPanel(n,t)+'</section><section class="revision-section" id="revision-extras" hidden>'+revisionExtras(n,t)+'</section></div>';
}
function installRevision(){
 const n=catalogTopic||get(selected);if(!n)return;const t=VisualLibrary.find(n.title)||fallbackTopic(n),l=MindMapLessons.get(t.title),r=topicMemory(n,t),key=memoryKey(n,t),conf=l?MindMapSim.spec(l.title):null;
 let rec=revisionRecords[key]||{},type=conf?.types?.some(x=>x[0]===rec.type)?rec.type:conf?.type||'',ops=l?MindMapSim.operations(l.title,type):[],op=ops.includes(rec.op)?rec.op:conf?.default||'run';
 const defaultInitial=l&&['Binary Search Trees','Tree Traversals','Trees'].includes(l.title)?'40, 20, 60, 10, 30':l&&l.title.includes('Hash')?'12, 17, 9':'10, 20, 30';
 let input={initial:typeof rec.initial==='string'?rec.initial.slice(0,80):defaultInitial,value:typeof rec.value==='string'||typeof rec.value==='number'?rec.value:op==='search'?20:40,index:Number.isInteger(rec.index)?rec.index:conf?.vertex?0:conf?.types?.some(x=>x[0]==='circular')?3:1},trace=null,idx=0;
 const pane=$('#revision-sim');
 function persistSim(){revisionRecords[key]={type,op,initial:String(input.initial),value:input.value,index:Number(input.index),step:idx};saveRevision();}
 function commandLabel(o){return conf?.rename?.[o]||MindMapSim.labels[o]||o}
 function renderControls(){
  ops=MindMapSim.operations(l.title,type);if(!ops.includes(op))op=conf.default&&ops.includes(conf.default)?conf.default:ops[0];
  const hasQueue=conf.types?.some(x=>x[0]==='linear'),showIndex=conf.index||conf.vertex||(hasQueue&&['circular','deque'].includes(type));
  pane.innerHTML='<div class="simulation-toolbar">'+(conf.types?'<label class="sim-type">Type<select id="sim-type" aria-label="Structure type">'+conf.types.map(([v,name])=>'<option value="'+v+'" '+(v===type?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select></label>':'')+'<div class="operation-group"><span>Operation</span><div class="operation-tabs" aria-label="Choose operation">'+ops.map(o=>'<button type="button" data-operation="'+o+'" class="'+(op===o?'selected':'')+'">'+esc(commandLabel(o))+'</button>').join('')+'</div></div></div>'+
  ((conf.input&&!(op==='run'&&!conf.vertex))||conf.vertex?'<form class="sim-inputs" id="sim-form">'+(conf.input&&op!=='run'?'<label>Starting values (max 6)<input id="sim-initial" value="'+simEsc(input.initial)+'" placeholder="10, 20, 30" maxlength="80" aria-label="Starting values"></label>':'')+(['insert','insertFront','search','update'].includes(op)?'<label>'+(op==='search'?'Search for':'Value')+'<input id="sim-value" type="number" min="-999" max="999" step="1" value="'+simEsc(input.value)+'" required></label>':'')+(showIndex&&op!=='create'?(conf.vertex?'<label>Start vertex<select id="sim-index">'+['A','B','C','D','E'].map((x,i)=>'<option value="'+i+'" '+(i===+input.index?'selected':'')+'>'+x+'</option>').join('')+'</select></label>':'<label>'+(hasQueue?'Starting front index':'Position / index')+'<input id="sim-index" type="number" value="'+simEsc(input.index)+'" min="0" max="'+(hasQueue?'5':'6')+'" step="1" required></label>'):'')+'<button type="submit" class="primary">Execute</button></form>':'')+
  '<div class="simulation-main"><div class="sim-visual"><div class="sim-step-status"><span id="sim-step-count"></span><h2 id="sim-step-title"></h2></div><div id="sim-art" class="sim-art"></div><div id="sim-variables"></div><div id="sim-result" class="sim-result" hidden></div><div class="sim-explanation" id="sim-explanation"></div></div><div class="sim-code"><div class="sim-code-head"><strong>Code walkthrough</strong><span>Teaching pseudocode</span>'+(hasQueue?'<button class="code-program-button" id="show-c-program" type="button">Full C program</button>':'')+'</div><div id="sim-code-lines" class="sim-code-lines"></div></div></div>'+
  '<div class="sim-playbar"><button class="secondary" id="sim-prev" aria-label="Previous step">Back</button><button class="secondary" id="sim-play">Play</button><button class="secondary" id="sim-reset">Reset</button><label class="sim-slider"><span id="sim-progress-label"></span><input id="sim-progress" type="range" min="0" max="1" value="0" aria-label="Simulation step"></label><button class="primary" id="sim-next">Next step</button></div><p class="sim-footnote" id="sim-note"></p>';
  $('#sim-type')?.addEventListener('change',e=>{capture();type=e.target.value;op=MindMapSim.operations(l.title,type).includes(op)?op:conf.default;resetTrace();});
  $$('[data-operation]').forEach(b=>b.onclick=()=>{capture();op=b.dataset.operation;resetTrace()});
  $('#sim-form')?.addEventListener('submit',e=>{e.preventDefault();capture();resetTrace()});
  $('#show-c-program')?.addEventListener('click',()=>{pause();let program=MindMapQueueCode.program(type,MindMapSim.clean(input).initial,input.value,op,input.index);let d=document.createElement('dialog');d.className='full-c-dialog';d.innerHTML='<div class="c-dialog-head"><h2>Runnable C program</h2><button type="button" class="secondary" id="close-c">Close</button></div><p>Save as <code>queue.c</code>, then run <code>gcc queue.c -o queue</code> and <code>./queue</code>. The program uses your last executed example.</p><pre><code>'+esc(program)+'</code></pre><button class="primary" id="copy-c" type="button">Copy C code</button>';document.body.appendChild(d);d.querySelector('#close-c').onclick=()=>d.close();d.querySelector('#copy-c').onclick=async()=>{try{await navigator.clipboard.writeText(program);d.querySelector('#copy-c').textContent='Copied';}catch{notify('Select and copy the code manually.')}};d.addEventListener('close',()=>d.remove());d.showModal();});
  $('#sim-prev').onclick=()=>{pause();show(idx-1)};$('#sim-next').onclick=()=>{pause();show(idx+1)};$('#sim-reset').onclick=()=>{pause();show(0)};$('#sim-progress').oninput=e=>{pause();show(Number(e.target.value))};
  $('#sim-play').onclick=()=>{if(lessonTimer!==null){pause();return}if(idx===trace.frames.length-1)show(0);$('#sim-play').textContent='Pause';lessonTimer=setInterval(()=>{if(view!=='detail'||!$('#sim-play')||idx===trace.frames.length-1){pause();return}show(idx+1)},1250)};
 }
 function capture(){let a=$('#sim-initial'),v=$('#sim-value'),i=$('#sim-index');if(a)input.initial=a.value;if(v)input.value=v.value;if(i)input.index=Number(i.value)}
 function pause(){stopLesson();if($('#sim-play'))$('#sim-play').textContent='Play'}
 function resetTrace(){pause();idx=0;trace=MindMapSim.run(l,op,type,input);renderControls();show(0)}
 function show(i){idx=Math.max(0,Math.min(trace.frames.length-1,i));const f=trace.frames[idx];$('#sim-step-count').textContent='Step '+(idx+1)+' / '+trace.frames.length;$('#sim-step-title').textContent=f.label;$('#sim-art').innerHTML=simArt(trace,f);$('#sim-variables').innerHTML=simVariables(trace,f);
  let result=$('#sim-result');result.textContent=f.result||'';result.hidden=!f.result||trace.kind==='guided';
  $('#sim-explanation').innerHTML='<b>Line '+f.line+' · </b>'+esc(f.why);
  $('#sim-code-lines').innerHTML=trace.code.map((line,j)=>'<div class="code-line '+(f.line===j+1?'active-code':'')+'" '+(f.line===j+1?'aria-current="step"':'')+'><span>'+ (j+1)+'</span><code>'+esc(line)+'</code></div>').join('');
  const active=$('#sim-code-lines .active-code');if(active){const sc=$('#sim-code-lines');if(active.offsetTop-sc.offsetTop<sc.scrollTop||active.offsetTop-sc.offsetTop+active.offsetHeight>sc.scrollTop+sc.clientHeight)sc.scrollTop=Math.max(0,active.offsetTop-sc.offsetTop-35);}
  $('#sim-progress').max=trace.frames.length-1;$('#sim-progress').value=idx;$('#sim-progress-label').textContent=(idx+1)+' of '+trace.frames.length;$('#sim-prev').disabled=idx===0;$('#sim-next').disabled=idx===trace.frames.length-1;$('#sim-note').textContent=trace.notes;persistSim();
 }
 if(l){trace=MindMapSim.run(l,op,type,input);renderControls();show(Number.isInteger(rec.step)?rec.step:0)}
 $$('[data-revision-tab]').forEach(b=>b.onclick=()=>{pause();let name=b.dataset.revisionTab;$$('[data-revision-tab]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));for(let id of ['sim','quick','tutor','extras'])$('#revision-'+id).hidden=id!==name;if(name==='tutor')redrawChat()});
 function redrawChat(){let c=$('#tutor-conversation');if(!c)return;c.innerHTML=tutorConversation(r);$('#tutor-summary').innerHTML=tutorSummary(r);$('#tutor-history-list').innerHTML=historyList(r);c.scrollTop=c.scrollHeight;const tab=$('[data-revision-tab="tutor"]');if(tab)tab.textContent='Ask tutor'+(r.history.length?' ('+r.history.length+')':'')}
 function ask(q){q=String(q||'').trim().slice(0,600);if(!q)return;let current=l;
  if(l&&trace)current={...l,code:trace.code.join('\n'),frames:trace.frames.map(f=>({label:f.label,why:f.why,values:(f.cells||f.nodes||f.buckets?.map(b=>b.join(' → '))||[f.result||f.label]).map(x=>x==null?'empty':String(x)),status:f.result||('Code line '+f.line)}))};
  const prior=r.history.some(h=>h.question.toLowerCase()===q.toLowerCase()),answer=MindMapTutor.answer({topic:{...t,question:n.question||t.question,answer:n.answer||t.answer},lesson:current,question:q,history:r.history,step:idx,notes:n.content,library:VisualLibrary.catalog,lookup:MindMapLessons.get});r.history.push({question:q,answer:(prior?'You asked this before.\n\n':'')+answer.text.slice(0,4900),intent:answer.intent,at:Date.now()});r.history=r.history.slice(-24);saveTutor();$('#tutor-input').value='';redrawChat();
 }
 $('#tutor-form').onsubmit=e=>{e.preventDefault();ask($('#tutor-input').value)};$$('[data-ask]').forEach(b=>b.onclick=()=>ask(b.dataset.ask));$('#clear-topic-memory').onclick=()=>{if(confirm('Clear only this topic’s conversation?')){r.history=[];saveTutor();redrawChat()}};
}
function cleanDashboardView(){
 const recent=Object.entries(revisionRecords).filter(([k,v])=>k.startsWith('topic:')&&v).slice(-6).reverse().map(([k])=>VisualLibrary.catalog.find(x=>'topic:'+x.title.toLowerCase()===k)).filter(Boolean);
 const picks=recent.length?recent:VisualLibrary.catalog.filter(x=>['Queues','Stacks','Arrays','Linked Lists','Hashing','Breadth-First Search'].includes(x.title));
 return '<div class="clean-dashboard"><div class="revision-kicker">MindMap · Study workspace</div><h1>Learn one concept<br>at a time.</h1><p>Understand each operation, trace the code, then revise what matters.</p><div class="home-actions"><button class="primary" data-view="library">Browse topics</button><button class="secondary" data-view="graph">Knowledge graph</button><button class="secondary" data-view="study">Study deck</button></div><div class="home-summary">'+engine.notes.length+' notes · '+MI.relationships(engine).length+' connections · Saved on this device</div><section class="home-recent"><h2>'+(recent.length?'Continue learning':'Start with a topic')+'</h2>'+libraryCards(picks)+'</section></div>';
}
