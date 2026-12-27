import { useEffect, useRef, useState } from 'react'
import { Plus, RefreshCw } from 'lucide-react'
import { api, jsonBody } from '../lib/api'
import { useApp } from '../App'
import { dateInput, saveDate, showTime } from '../lib/time'
import Modal from './Modal'
import AppSelect from './AppSelect'

const labels = {mini_games:'Mini games · master control',island:'Savings Island',life_path:'Life Path',price_guess:'Price Guess',game_sharing:'Game milestone sharing',money_pet:'Money Pet',scenery:'Island time and seasons',rewards:'Virtual coins and XP',achievements:'Achievements',wrapped:'Money Wrapped',events:'Seasonal Events'}
const freshSchedule = () => ({template:'ramadan',starts_at:'',ends_at:'',enabled:false,archived:false,revision:0})

function EventSchedules(){
  const {notify,confirm}=useApp()
  const [state,setState]=useState(null),[draft,setDraft]=useState(null),[error,setError]=useState(''),[formError,setFormError]=useState(''),[busy,setBusy]=useState(false)
  const locked=useRef(false)
  async function load(){
    try{setState(await api('/api/admin/explore/events'));setError('')}
    catch(failure){setError(failure.message)}
  }
  useEffect(()=>{void load()},[])
  async function save(event){
    event.preventDefault()
    if(locked.current)return
    if(!draft.starts_at||!draft.ends_at||draft.ends_at<=draft.starts_at){setFormError('Choose an end after the start.');return}
    locked.current=true;setBusy(true);setFormError('')
    try{
      const {id,starts_at,ends_at,...fields}=draft
      if(draft.archived && !state.events.find(item=>item.id===id)?.archived && !await confirm('Archive this event? Earned rewards stay with participants.'))return
      await api('/api/admin/explore/events'+(id?'/'+id:''),{method:id?'PUT':'POST',...jsonBody({...fields,starts_at:saveDate(starts_at),ends_at:saveDate(ends_at)})})
      setDraft(null);notify('Seasonal event saved');await load()
    }catch(failure){setFormError(failure.message);if(failure.status===409){await load();setDraft(null);setError('The schedule changed. Open it again before editing.')}}
    finally{locked.current=false;setBusy(false)}
  }
  function edit(event){
    const {id,template,starts_at,ends_at,enabled,archived,revision}=event
    setFormError('');setDraft({id,template,starts_at:dateInput(starts_at),ends_at:dateInput(ends_at),enabled,archived,revision})
  }
  return <section className="stack gap-12">
    <div className="section-row"><h3>Seasonal schedules</h3><button className="button ghost small" disabled={!state||busy} onClick={()=>{setFormError('');setDraft(freshSchedule())}}><Plus size={16}/> New event</button></div>
    {error&&<p className="form-error" role="alert">{error}</p>}
    {!state&&!error&&<p role="status">Loading schedules…</p>}
    {state?.events.length===0&&<p className="muted">No scheduled events. Set Kuwait dates for an event when you are ready.</p>}
    {state?.events.map(event=><div key={event.id} className="section-row"><span><strong>{event.title}</strong><br/><small className="muted">{event.status} · {showTime(event.starts_at)} → {showTime(event.ends_at)}</small></span><button className="button ghost small" disabled={busy} onClick={()=>edit(event)}>Edit</button></div>)}
    <button className="button ghost small" disabled={busy} onClick={load}><RefreshCw size={16}/> Refresh schedules</button>
    <Modal open={!!draft} title={draft?.id?'Edit event':'New seasonal event'} onClose={()=>!busy&&setDraft(null)} protectChanges>
      {draft&&<form className="stack gap-16" onSubmit={save}>
        <label className="field"><span>Challenge</span><AppSelect disabled={!!draft.id} value={draft.template} onChange={event=>setDraft({...draft,template:event.target.value})}>{Object.entries(state.templates).map(([id,template])=><option key={id} value={id}>{template.title}</option>)}</AppSelect></label>
        <p>{state.templates[draft.template]?.detail}</p>
        <label className="field"><span>Start (Kuwait)</span><input type="datetime-local" required value={draft.starts_at} onChange={event=>setDraft({...draft,starts_at:event.target.value})}/></label>
        <label className="field"><span>End (Kuwait)</span><input type="datetime-local" required value={draft.ends_at} onChange={event=>setDraft({...draft,ends_at:event.target.value})}/></label>
        <label className="check-row"><input type="checkbox" checked={draft.enabled} onChange={event=>setDraft({...draft,enabled:event.target.checked})}/>Enable schedule</label>
        {draft.id&&<label className="check-row"><input type="checkbox" checked={draft.archived} onChange={event=>setDraft({...draft,archived:event.target.checked})}/>Archive event</label>}
        {formError&&<p className="form-error" role="alert">{formError}</p>}
        <button className="button primary" disabled={busy}>Save schedule</button>
      </form>}
    </Modal>
  </section>
}

export default function ExploreSettings(){
  const {notify}=useApp()
  const [state,setState]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false)
  const lock=useRef(false)
  const load=async()=>{try{setState(await api('/api/admin/explore'));setError('')}catch(failure){setError(failure.message)}}
  useEffect(()=>{void load()},[])
  async function change(key,value){
    if(lock.current||!state)return
    lock.current=true;setBusy(true);setError('')
    try{
      const flags=key?{...state.flags,[key]:value}:Object.fromEntries(Object.keys(labels).map(key=>[key,value]))
      setState(await api('/api/admin/explore',{method:'PUT',...jsonBody({revision:state.revision,flags})}))
      notify('Explore availability updated')
    }catch(failure){setError(failure.message);if(failure.status===409)await load()}
    finally{lock.current=false;setBusy(false)}
  }
  return <div className="stack gap-16">
    <p className="muted">Feature switches apply to all signed-in users. Disabling an experience shows Unavailable and preserves saved progress.</p>
    {error&&<p className="form-error" role="alert">{error}</p>}
    {!state&&!error&&<p role="status">Loading feature controls…</p>}
    {state&&<><div className="button-row"><button className="button ghost small" disabled={busy} onClick={()=>change(null,true)}>Enable all</button><button className="button ghost small" disabled={busy} onClick={()=>change(null,false)}>Disable all</button></div>
      {Object.entries(labels).map(([key,label])=><label className="check-row" key={key}><input type="checkbox" role="switch" checked={!!state.flags[key]} disabled={busy} onChange={event=>change(key,event.target.checked)}/><span>{label}<small className="muted"> · {state.flags.mini_games&&state.flags[key]&&(!['money_pet','scenery'].includes(key)||state.flags.island)?'Available':'Unavailable'}</small></span></label>)}
      <p className="muted">Configuration revision {state.revision}. Changes require administrator identity confirmation.</p></>}
    <button className="button ghost small" onClick={load} disabled={busy}><RefreshCw size={16}/> Refresh configuration</button>
    <EventSchedules/>
  </div>
}
