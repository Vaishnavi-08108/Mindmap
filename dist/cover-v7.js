/* Overview cover only — keeps existing lesson, graph and tutor workflows. */
cleanDashboardView = function(){
  const catalog=VisualLibrary.catalog;
  const recent=Object.entries(revisionRecords).filter(([k,v])=>k.startsWith('topic:')&&v).reverse().map(([k])=>catalog.find(t=>'topic:'+t.title.toLowerCase()===k)).filter(Boolean).slice(0,4);
  const picks=recent.length?recent:['Arrays','Stacks','Queues','Linked Lists'].map(name=>catalog.find(t=>t.title===name)).filter(Boolean);
  const topicButton=(name,kind,art)=>{
    const t=catalog.find(x=>x.title===name);
    return t?'<button class="cover-map-node node-'+kind+'" data-library="'+esc(t.id)+'" aria-label="Open '+esc(name)+' lesson"><span class="cover-node-icon '+kind+'" aria-hidden="true">'+art+'</span><strong>'+esc(name)+'</strong></button>':'';
  };
  return '<div class="cover-dashboard">'+
    '<section class="cover-hero"><div class="cover-copy">'+
      '<p class="cover-eyebrow">Your digital second brain</p>'+
      '<h1>Make knowledge <em>click.</em></h1>'+
      '<p class="cover-intro">Understand data structures visually. Trace the code, connect ideas, and revise at your own pace.</p>'+
      '<div class="cover-actions"><button class="primary" data-view="library">Explore visual lessons</button><button class="secondary" data-view="study">Study deck</button></div>'+
      '<div class="cover-stats"><span><strong>'+catalog.length+'</strong> visual topics</span><span><strong>'+MI.relationships(engine).length+'</strong> connections</span></div>'+
    '</div><div class="cover-illustration"><div class="cover-canvas" aria-label="Interactive map of data structures">'+
      '<span class="map-wire wire-tl" aria-hidden="true"></span><span class="map-wire wire-tr" aria-hidden="true"></span><span class="map-wire wire-bl" aria-hidden="true"></span><span class="map-wire wire-br" aria-hidden="true"></span>'+
      '<span class="cover-spark spark-a" aria-hidden="true">✦</span><span class="cover-spark spark-b" aria-hidden="true">✧</span>'+
      topicButton('Stacks','stack','<i></i><i></i><i></i>')+
      topicButton('Queues','queue','<i></i><i></i><i></i>')+
      '<button class="cover-center" data-view="graph" aria-label="Explore knowledge graph"><span class="center-mini-map" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><strong>mindmap<span>.</span></strong><small>Knowledge graph</small></button>'+
      topicButton('Trees','tree','<i></i><i></i><i></i><b></b><b></b>')+
      topicButton('Graphs','graph','<i></i><i></i><i></i><b></b><b></b><b></b>')+
      '<div class="cover-map-hint">Choose a node to start learning</div>'+
    '</div></div></section>'+
    '<section class="cover-recent"><div class="cover-section-head"><div><h2>'+(recent.length?'Continue learning':'Start with the basics')+'</h2><p>'+(recent.length?'Pick up where you left off.':'Choose a topic and explore it step by step.')+'</p></div><button class="text-button" data-view="library">View all topics</button></div>'+
     '<div class="cover-topic-list">'+libraryCards(picks)+'</div></section>'+
    '</div>';
};
