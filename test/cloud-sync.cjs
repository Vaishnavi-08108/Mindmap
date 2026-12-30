'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const store={};
let captured=null,restored=null,signedOut=false,upserted=null;
const session={user:{id:'user-123',email:'student@example.com'}};
const client={
 auth:{
  signInWithOtp:async args=>{captured=args;return {error:null}},
  getSession:async()=>({data:{session},error:null}),
  onAuthStateChange:()=>{},
  signOut:async()=>{signedOut=true;return {error:null}}
 },
 from(table){
  assert.equal(table,'mindmap_workspaces');
  return {
   upsert:async(payload,options)=>{upserted={payload,options};return {error:null}},
   select(){return {eq(){return {maybeSingle:async()=>({data:{workspace:{notes:[],manual:[],reviews:{},studyIntervals:{again:1,hard:3,got:7}},updated_at:'2026-12-30T00:00:00Z'},error:null})}}}}
  };
 }
};
const ctx={
 URL,Date,console,
 location:{href:'https://example.test/visual-notes?view=library#access_token=abc'},
 localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v}},
 supabase:{createClient:(url,key,options)=>{assert.equal(url,'https://project.supabase.co');assert.equal(key,'public-anon-key');assert.equal(options.auth.persistSession,true);return client}}
};
ctx.globalThis=ctx;
vm.runInNewContext(fs.readFileSync('dist/release-v4/cloud-sync.js','utf8'),ctx);
(async()=>{
 let payload={notes:[],manual:[],reviews:{},studyIntervals:{again:1,hard:3,got:7}};
 ctx.MindMapCloudSync.init({getData:()=>payload,setData:data=>{restored=data}});
 await assert.rejects(()=>ctx.MindMapCloudSync.connect({url:'http://not-supabase.test',anonKey:'x',email:'a@b.com'}),/valid Supabase/);
 const message=await ctx.MindMapCloudSync.connect({url:'https://project.supabase.co',anonKey:'public-anon-key',email:'student@example.com'});
 assert.match(message,/Check your email/);
 assert.equal(captured.email,'student@example.com');
 assert.equal(captured.options.emailRedirectTo,'https://example.test/visual-notes?view=library');
 assert.deepEqual(JSON.parse(store['mindmap-cloud-config-v1']),{url:'https://project.supabase.co',anonKey:'public-anon-key'});
 assert.match(await ctx.MindMapCloudSync.syncNow(),/synced securely/);
 assert.equal(upserted.payload.user_id,'user-123');
 assert.equal(upserted.payload.workspace,payload);
 assert.equal(upserted.options.onConflict,'user_id');
 assert.match(await ctx.MindMapCloudSync.restore(),/Cloud backup restored/);
 assert.ok(restored&&Array.isArray(restored.notes));
 assert.match(await ctx.MindMapCloudSync.signOut(),/Signed out/);
 assert.equal(signedOut,true);
 console.log('PASS: cloud sync validation, OTP request, private workspace upsert, restore and sign-out.');
})().catch(error=>{console.error(error);process.exitCode=1;});
