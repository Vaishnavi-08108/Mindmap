/* Review progress lives in the same browser, separately from undoable note edits. */
(function(root){
  "use strict";
  function reviewPriority(note, record, now=Date.now()){
    if(!record||!record.last)return 100;
    const age=Math.max(0,now-record.last)/86400000;
    return (record.needsPractice?200:10)+Math.min(60,age*6);
  }
  function makeReviewHeap(notes,records,exclude=new Set(),Heap=MindMapDSA.MaxHeap,now=Date.now()){
    const heap=new Heap();
    for(const n of notes)if(!exclude.has(n.id))heap.push({id:n.id,priority:reviewPriority(n,records[n.id],now)});
    return heap;
  }
  function validBackup(data){
    if(!data||!Array.isArray(data.notes)||!Array.isArray(data.manual)||data.notes.length>500||data.manual.length>10000)return false;
    const ids=new Set();
    for(const n of data.notes){
      if(!n||typeof n.id!=='string'||!/^[-A-Za-z0-9_]{1,120}$/.test(n.id)||['__proto__','constructor','prototype'].includes(n.id)||ids.has(n.id)||typeof n.title!=='string'||!n.title.trim()||n.title.length>100||typeof n.category!=='string'||!n.category.trim()||n.category.length>50||typeof n.content!=='string'||n.content.length>10000||!Array.isArray(n.tags)||!n.tags.every(t=>typeof t==='string'&&t.trim().length>0&&t.length<=200))return false;
      ids.add(n.id);
    }
    return data.manual.every(e=>e&&typeof e.source==='string'&&typeof e.target==='string'&&ids.has(e.source)&&ids.has(e.target)&&e.source!==e.target);
  }
  const api={reviewPriority,makeReviewHeap,validBackup};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MindMapFeatures=api;
})(typeof window!=='undefined'?window:globalThis);
