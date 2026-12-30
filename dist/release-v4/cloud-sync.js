(function(root){
'use strict';
const CONFIG_KEY='mindmap-cloud-config-v1';
let client=null,session=null,notify=()=>{},getData=()=>({}),setData=()=>{};
function config(){try{return JSON.parse(localStorage.getItem(CONFIG_KEY)||'{}')}catch{return {}}}
function saveConfig(value){localStorage.setItem(CONFIG_KEY,JSON.stringify(value));}
function status(){return {configured:!!(config().url&&config().anonKey),signedIn:!!session,user:session?.user?.email||null};}
function init(handlers={}){notify=handlers.notify||notify;getData=handlers.getData||getData;setData=handlers.setData||setData;return status();}
async function connect({url,anonKey,email}){
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)||!anonKey||!/^\S+@\S+\.\S+$/.test(email))throw Error('Enter a valid Supabase project URL, public anon key and email.');
 if(!root.supabase?.createClient)throw Error('Supabase client did not load. Check your connection and refresh.');
 saveConfig({url,anonKey});client=root.supabase.createClient(url,anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 const {error}=await client.auth.signInWithOtp({email,options:{emailRedirectTo:location.href.split('#')[0]}});
 if(error)throw error;return 'Check your email and open the secure sign-in link in this browser.';
}
async function ready(){
 if(!client){const c=config();if(!c.url||!c.anonKey)throw Error('Configure your Supabase project first.');if(!root.supabase?.createClient)throw Error('Supabase client did not load.');client=root.supabase.createClient(c.url,c.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});client.auth.onAuthStateChange((_event,s)=>{session=s;});}
 const {data,error}=await client.auth.getSession();if(error)throw error;session=data.session;if(!session)throw Error('Sign in with your email link first.');return session;
}
async function syncNow(){
 const s=await ready(),payload=getData();
 const {error}=await client.from('mindmap_workspaces').upsert({user_id:s.user.id,workspace:payload,updated_at:new Date().toISOString()},{onConflict:'user_id'});
 if(error)throw error;return 'Workspace synced securely to your Supabase account.';
}
async function restore(){
 const s=await ready(),{data,error}=await client.from('mindmap_workspaces').select('workspace,updated_at').eq('user_id',s.user.id).maybeSingle();
 if(error)throw error;if(!data?.workspace)throw Error('No cloud backup exists for this account yet.');
 setData(data.workspace);return 'Cloud backup restored. Last synced: '+new Date(data.updated_at).toLocaleString();
}
async function signOut(){if(client){const {error}=await client.auth.signOut();if(error)throw error;}session=null;return 'Signed out of cloud sync.';}
root.MindMapCloudSync={init,config,status,connect,syncNow,restore,signOut};
})(globalThis);
