/* Interactive visual lessons and per-topic local tutoring memory. */
const TUTOR_KEY='mindmap-topic-context-v1';
let tutorMemory=Object.create(null),lessonTimer=null;
function sanitizedTutor(input){
 const clean=Object.create(null);if(!input||typeof input!=='object')return clean;
 for(const [k,r] of Object.entries(input).slice(0,200)){if(typeof k!=='string'||k.length>220||!r||typeof r!=='object')continue;
  clean[k]={step:Math.max(0,Math.min(30,Number.isInteger(r.step)?r.step:0)),history:Array.isArray(r.history)?r.history.filter(x=>x&&typeof x.question==='string'&&typeof x.answer==='string').slice(-24).map(x=>({question:x.question.slice(0,600),answer:x.answer.slice(0,5000),intent:typeof x.intent==='string'?x.intent.slice(0,50):'',at:Number.isFinite(x.at)?x.at:0})):[]};
 }return clean;
}
try{tutorMemory=sanitizedTutor(JSON.parse(localStorage.getItem(TUTOR_KEY)))}catch{}
function memoryKey(n,t){return MindMapLessons.get(t.title)?'topic:'+t.title.toLowerCase():'note:'+n.id}
function topicMemory(n,t){let k=memoryKey(n,t);return tutorMemory[k]||(tutorMemory[k]={step:0,history:[]})}
function saveTutor(){try{localStorage.setItem(TUTOR_KEY,JSON.stringify(tutorMemory));return true}catch{return false}}
function restoreTutor(data){tutorMemory=sanitizedTutor(data);saveTutor()}
function stopLesson(){if(lessonTimer!==null){clearInterval(lessonTimer);lessonTimer=null;}}
const STEP_COLORS=['#b6a6f4','#8acbd3','#ff9d89','#ffd671','#92d9ad','#93b5ff'];
function lessonFrame(l,i){
 const f=l.frames[i],v=[...f.values],a=new Set(f.active);
 const cls=(j)=>a.has(j)?' active-frame':'';
 const cell=(x,j,small='')=>'<div class="step-cell'+cls(j)+(x==='—'||x==='∅'?' empty-cell':'')+'" style="--cell:'+STEP_COLORS[j%6]+'"><span>'+esc(x)+'</span>'+(small?'<small>'+esc(small)+'</small>':'')+'</div>';
 let art='';
 if(['graph','weighted','tree','exprtree'].includes(l.kind)){
  const graph=l.kind==='graph'||l.kind==='weighted';let pts=graph?[[130,34],[54,106],[264,106],[25,188],[210,188]]:[[150,36],[70,103],[230,103],[30,184],[110,184]];
  let edges=graph?[[0,1,2],[0,2,5],[1,3,4],[1,4,1],[2,4,1]]:[[0,1],[0,2],[1,3],[1,4]];
  if(l.kind==='exprtree'){pts=[[150,36],[70,103],[230,103],[188,184],[272,184]];edges=[[0,1],[0,2],[2,3],[2,4]];}
  if(['Inheritance','Database Indexes'].includes(l.title)){pts=[[150,36],[70,103],[230,103],[70,184],[230,184]];edges=[[0,1],[0,2],[1,3],[2,4]];}
  if(l.title==='Leftist Trees'&&i>=2){pts=[[150,36],[70,103],[230,103],[188,184],[272,184]];edges=[[0,1],[0,2],[2,3]];v[3]='10';}
  if(l.title==='Graphs'&&i===0)edges=[];if(l.title==='Graphs'&&i===1)edges=edges.slice(0,2);
  if(l.title==='Expression Trees'&&i===0)edges=[];if(l.title==='Expression Trees'&&i===1)edges=edges.slice(2);
  const visible=j=>v[j]&&v[j]!=='—'&&!(l.title==='Expression Trees'&&(i===0?[0,2].includes(j):i===1?[0].includes(j):false));
  let lines=edges.filter(([x,y])=>visible(x)&&visible(y)).map(([x,y,w])=>{const p=pts[x],q=pts[y],strong=a.has(x)&&a.has(y);return '<line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+q[0]+'" y2="'+q[1]+'" stroke="'+(strong?'#6244bd':'#9c96b4')+'" stroke-width="'+(strong?'4':'2.5')+'" stroke-linecap="round"/>'+(l.kind==='weighted'?'<rect x="'+((p[0]+q[0])/2-10)+'" y="'+((p[1]+q[1])/2-12)+'" rx="6" width="22" height="20" fill="#fff"/><text x="'+((p[0]+q[0])/2+1)+'" y="'+((p[1]+q[1])/2+3)+'" text-anchor="middle" font-size="13" font-weight="bold" fill="#30274c">'+w+'</text>':'')}).join('');
  let nodes=v.map((x,j)=>{if(!visible(j))return '';const p=pts[j];if(!p)return '';let w=Math.max(48,Math.min(98,x.length*7+16));return '<rect x="'+(p[0]-w/2)+'" y="'+(p[1]-20)+'" width="'+w+'" height="40" rx="12" fill="'+(a.has(j)?STEP_COLORS[j%6]:'#fff')+'" stroke="'+(a.has(j)?'#392b76':'#9e94b7')+'" stroke-width="'+(a.has(j)?'3':'1.6')+'"/><text x="'+p[0]+'" y="'+(p[1]+5)+'" font-size="'+(x.length>9?11:15)+'" font-weight="700" text-anchor="middle" fill="#302742">'+esc(x)+'</text>';}).join('');
  art='<svg class="step-tree" viewBox="-25 0 370 224" role="img" aria-label="'+esc(l.title+' step '+(i+1)+': '+f.status)+'">'+lines+nodes+'</svg>';
 }else if(l.kind==='matrix'){
  art='<div class="step-matrix">'+v.map((x,j)=>cell(x,j,'r'+Math.floor(j/3)+' c'+j%3)).join('')+'</div>';
 }else if(l.kind==='hash'){
  art='<div class="step-hash">'+v.map((x,j)=>'<div class="hash-line"><span class="step-index">'+j+'</span><span>→</span>'+cell(x,j)+'</div>').join('')+'</div>';
 }else if(l.kind==='stack'){
  art='<div class="step-stack"><span class="step-label">TOP · push / pop</span>'+v.map((x,j)=>cell(x,j,j===v.length-1&&x!=='—'?'top':'')).reverse().join('')+'<span class="step-label">BASE</span></div>';
 }else if(l.kind==='ring'){
  art='<div class="step-ring">'+v.map((x,j)=>'<div class="ring-slot slot-'+j+'">'+cell(x,j,'['+j+']')+'</div>').join('')+'<div class="ring-center">↻<small>mod capacity</small></div></div>';
 }else if(['chain','double','queue','flow','timeline'].includes(l.kind)){
  const arrow=l.kind==='double'?'⇄':l.kind==='queue'?'←':'→';
  art=(l.kind==='queue'?'<div class="step-label">FRONT · removal &nbsp; / &nbsp; REAR · insertion</div>':'')+'<div class="step-row">'+v.map((x,j)=>cell(x,j,l.kind==='timeline'?'process '+(j+1):'')).join('<span class="step-arrow">'+(l.kind==='timeline'?'':arrow)+'</span>')+'</div>';
 }else art='<div class="step-row indexed">'+v.map((x,j)=>cell(x,j,'['+j+']')).join('')+'</div>';
 return '<div class="stage-top"><span class="stage-count">STEP '+(i+1)+' / '+l.frames.length+'</span><strong>'+esc(f.label)+'</strong></div><div class="step-art">'+art+'</div><div class="state-strip">'+esc(f.status)+'</div><p class="step-explain">'+esc(f.why)+'</p>';
}
function lessonPanel(n,t){
 const l=MindMapLessons.get(t.title),r=topicMemory(n,t);if(!l)return '<div class="card-heading"><h2>Visual concept map</h2></div>'+diagram(t)+'<h2>Notes</h2><p>'+esc(n.content)+'</p>';
 const i=Math.min(r.step,l.frames.length-1);return '<div class="card-heading lesson-heading"><div><h2>See how it works</h2><p>Follow the visual example one step at a time.</p></div><span class="lesson-badge">'+l.frames.length+' steps</span></div><div id="lesson-stage" class="lesson-stage" aria-live="polite">'+lessonFrame(l,i)+'</div><div class="lesson-steps" aria-label="Simulation steps">'+l.frames.map((f,j)=>'<button class="step-dot '+(i===j?'selected':'')+'" data-step="'+j+'" title="'+esc(f.label)+'" aria-label="Step '+(j+1)+': '+esc(f.label)+'" '+(i===j?'aria-current="step"':'')+'>'+(j+1)+'</button>').join('')+'</div><div class="lesson-controls"><button class="secondary" id="lesson-back" '+(i===0?'disabled':'')+'>Back</button><button class="secondary" id="lesson-play">Play</button><button class="secondary" id="lesson-reset">Reset</button><button class="primary" id="lesson-next" '+(i===l.frames.length-1?'disabled':'')+'>Next step</button></div><section class="detailed-lesson"><h2>Detailed notes</h2><h3>Definition &amp; key idea</h3><p>'+esc(l.overview)+'</p><h3>How it works</h3><ol class="mechanism-list">'+l.mechanism.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><div class="lesson-fact-grid"><div class="lesson-fact complexity-fact"><h3>Complexity</h3><p>'+esc(l.complexity)+'</p></div><div class="lesson-fact applications-fact"><h3>Real-world applications</h3><p>'+esc(l.application)+'</p></div></div><div class="lesson-fact pitfalls-fact"><h3>Common mistake</h3><p>'+esc(l.pitfall)+'</p></div>'+(l.code?'<h3>Implementation / pseudocode</h3><pre class="lesson-code"><code>'+esc(l.code)+'</code></pre>':'')+'<h3>Worked example</h3><div class="worked-trace">'+l.frames.map((f,j)=>'<div><span>'+(j+1)+'</span><p><b>'+esc(f.label)+':</b> '+esc(f.why)+'</p></div>').join('')+'</div><h3>Recall question</h3><p>'+esc(n.question||t.question)+'</p><details class="recall-answer"><summary>Show answer</summary><p>'+esc(n.answer||t.answer)+'</p></details></section>';
}
function tutorConversation(r){return r.history.length?r.history.map(h=>'<div class="chat-turn"><div class="chat-label">You</div><div class="chat-question">'+esc(h.question)+'</div><div class="chat-label tutor-label">Topic tutor</div><div class="chat-answer">'+esc(h.answer)+'</div></div>').join(''):'<div class="chat-empty"><b>Let’s learn this topic together.</b><p>Ask about the steps, why an operation works, complexity, a code example, or a revision question. Your conversation will be here when you return.</p></div>';}
function tutorPanel(n,t){const r=topicMemory(n,t);return '<section class="panel reader-main tutor-panel"><div class="tutor-head"><div class="tutor-avatar">✳</div><div><h2>Topic tutor</h2><p>'+esc(t.title)+' · memory enabled</p></div><span class="tutor-mode">Local tutor</span></div><div id="tutor-summary" class="tutor-summary">'+tutorSummary(r)+'</div><div id="tutor-conversation" class="tutor-conversation" aria-live="polite">'+tutorConversation(r)+'</div><div class="tutor-suggestions"><button type="button" data-ask="Explain this step">Explain this step</button><button type="button" data-ask="Give an example">Example</button><button type="button" data-ask="What is the time complexity?">Complexity</button><button type="button" data-ask="Quiz me">Quiz me</button><button type="button" data-ask="What did I ask before?">My previous questions</button></div><form id="tutor-form" class="tutor-form"><label class="sr-only" for="tutor-input">Ask about this topic</label><textarea id="tutor-input" rows="2" maxlength="600" placeholder="Ask a question about '+esc(t.title)+'..." required></textarea><button type="submit" class="primary">Ask tutor</button></form><p class="tutor-disclaimer">Answers are drawn from the lesson and your saved notes, not a generative AI model. History and last step stay on this browser.</p><details class="tutor-context"><summary>Previous questions</summary><div id="tutor-history-list">'+historyList(r)+'</div></details><button id="clear-topic-memory" type="button" class="text-button clear-memory">Clear this topic’s chat</button></section>';}
function tutorSummary(r){if(!r.history.length)return 'No previous questions · start a conversation.';let count=r.history.length,repeat=r.history.filter(x=>r.history.filter(y=>y.question.toLowerCase()===x.question.toLowerCase()).length>1).length;return '<b>'+count+' saved question'+(count===1?'':'s')+'</b> · last: '+esc(r.history.at(-1).question.slice(0,85))+(repeat?' · repeated questions saved':'')}
function historyList(r){return r.history.length?r.history.slice().reverse().map(h=>'<div class="history-line">'+esc(h.question)+'<small>'+esc(h.at?new Date(h.at).toLocaleString():'Saved question')+'</small></div>').join(''):'<p>No history yet.</p>'}
function installTopicReader(){
 const n=catalogTopic||get(selected);if(!n)return;const t=VisualLibrary.find(n.title)||fallbackTopic(n),l=MindMapLessons.get(t.title),r=topicMemory(n,t);
 let idx=l?Math.min(r.step,l.frames.length-1):0;
 function showStep(next){if(!l)return;idx=Math.max(0,Math.min(l.frames.length-1,next));r.step=idx;saveTutor();const stage=$('#lesson-stage');if(!stage)return;stage.innerHTML=lessonFrame(l,idx);$$('[data-step]').forEach(b=>{const active=Number(b.dataset.step)===idx;b.classList.toggle('selected',active);active?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')});$('#lesson-back').disabled=idx===0;$('#lesson-next').disabled=idx===l.frames.length-1;}
 if(l){
  $('#lesson-back').onclick=()=>{stopLesson();$('#lesson-play').textContent='Play';showStep(idx-1)};
  $('#lesson-next').onclick=()=>{stopLesson();$('#lesson-play').textContent='Play';showStep(idx+1)};
  $('#lesson-reset').onclick=()=>{stopLesson();$('#lesson-play').textContent='Play';showStep(0)};
  $('#lesson-play').onclick=()=>{if(lessonTimer!==null){stopLesson();$('#lesson-play').textContent='Play';return;}if(idx===l.frames.length-1)showStep(0);$('#lesson-play').textContent='Pause';lessonTimer=setInterval(()=>{if(view!=='detail'||!$('#lesson-stage')){stopLesson();return;}if(idx===l.frames.length-1){stopLesson();$('#lesson-play').textContent='Play';return;}showStep(idx+1);},1500)};
  $$('[data-step]').forEach(b=>b.onclick=()=>{stopLesson();$('#lesson-play').textContent='Play';showStep(Number(b.dataset.step));});
 }
 const scrollChat=()=>{const c=$('#tutor-conversation');if(c)c.scrollTop=c.scrollHeight};
 function redraw(){const d=$('#tutor-conversation');if(!d)return;d.innerHTML=tutorConversation(r);$('#tutor-summary').innerHTML=tutorSummary(r);$('#tutor-history-list').innerHTML=historyList(r);scrollChat()}
 function ask(question){question=String(question||'').trim().slice(0,600);if(!question)return;const prior=r.history.find(h=>h.question.toLowerCase()===question.toLowerCase());const result=MindMapTutor.answer({topic:{...t,question:n.question||t.question,answer:n.answer||t.answer},lesson:l,question,history:r.history,step:idx,notes:n.content,library:VisualLibrary.catalog,lookup:MindMapLessons.get});
  const response=(prior&&!['memory','quiz','quiz-answer'].includes(result.intent)?'You asked this before. Let’s review it again.\n\n':'')+result.text;
  r.history.push({question,answer:response.slice(0,5000),intent:result.intent,at:Date.now()});r.history=r.history.slice(-24);if(!saveTutor())notify('Tutor memory is full or storage unavailable. Export a workspace backup.');$('#tutor-input').value='';redraw();}
 $('#tutor-form').onsubmit=e=>{e.preventDefault();ask($('#tutor-input').value)};
 $$('[data-ask]').forEach(b=>b.onclick=()=>ask(b.dataset.ask));
 $('#clear-topic-memory').onclick=()=>{if(confirm('Clear only the saved conversation for '+t.title+'? Your notes and visual progress stay.')){r.history=[];saveTutor();redraw();}};
 setTimeout(scrollChat,0);
}
