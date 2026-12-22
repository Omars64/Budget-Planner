import { useEffect, useRef, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { api, jsonBody } from '../lib/api'
import { useApp } from '../App'

const labels={mini_games:'Mini games · master control',island:'Savings Island',rewards:'Virtual coins and XP',achievements:'Achievements'}
export default function ExploreSettings(){
 const {notify}=useApp()
 const [state,setState]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false)
 const lock=useRef(false)
 const load=async()=>{try{setState(await api('/api/admin/explore'));setError('')}catch(err){setError(err.message)}}
 useEffect(()=>{void load()},[])
 async function change(key,value){
   if(lock.current||!state)return
   lock.current=true;setBusy(true);setError('')
   try{
     const flags=key?{...state.flags,[key]:value}:Object.fromEntries(Object.keys(labels).map(k=>[k,value]))
     setState(await api('/api/admin/explore',{method:'PUT',...jsonBody({revision:state.revision,flags})}))
     notify('Explore availability updated')
   }catch(err){setError(err.message);if(err.status===409)await load()}
   finally{lock.current=false;setBusy(false)}
 }
 return <div className="stack gap-16">
   <p className="muted">Feature switches apply to all signed-in users. Disabling an experience shows Unavailable and preserves saved progress. The master switch starts off for a controlled release.</p>
   {error&&<p className="form-error" role="alert">{error}</p>}
   {!state&&!error&&<p role="status">Loading feature controls…</p>}
   {state&&<><div className="button-row"><button className="button ghost small" disabled={busy} onClick={()=>change(null,true)}>Enable all</button><button className="button ghost small" disabled={busy} onClick={()=>change(null,false)}>Disable all</button></div>
     {Object.entries(labels).map(([key,label])=><label className="check-row" key={key}><input type="checkbox" role="switch" checked={state.flags[key]} disabled={busy} onChange={e=>change(key,e.target.checked)}/><span>{label}<small className="muted"> · {state.flags.mini_games&&state.flags[key]?'Available':'Unavailable'}</small></span></label>)}
     <p className="muted">Configuration revision {state.revision}. Changes require your existing administrator identity confirmation.</p></>}
   <button className="button ghost small" onClick={load} disabled={busy}><RefreshCw size={16}/> Refresh configuration</button>
 </div>
}
