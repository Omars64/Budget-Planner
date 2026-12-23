import { useEffect, useRef, useState } from 'react'
import { CalendarDays, Check, Gift, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import SettingsHelp from '../components/SettingsHelp'
import { api, jsonBody } from '../lib/api'
import { showTime } from '../lib/time'
import './ExplorePhaseTwo.css'

const groups = [
  ['Active', ['active']],
  ['Upcoming', ['scheduled']],
  ['Past events', ['ended','disabled','draft']]
]

export default function SeasonalEvents() {
  const [state,setState]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[retry,refresh]=useState(0)
  const lock=useRef(false),generation=useRef(0)
  useEffect(()=>{
    const controller=new AbortController()
    let pending=false
    async function load(){
      if(pending||controller.signal.aborted||lock.current)return
      pending=true
      const started=generation.current
      try {const result=await api('/api/explore/events',{signal:controller.signal});if(!controller.signal.aborted&&!lock.current&&generation.current===started){setState(result);setError('')}}
      catch(failure){if(!controller.signal.aborted&&!lock.current&&generation.current===started){setState(null);setError(failure.message)}}
      finally{pending=false}
    }
    void load()
    window.addEventListener('focus',load)
    window.addEventListener('online',load)
    const timer=window.setInterval(()=>{if(!document.hidden&&navigator.onLine!==false)void load()},30000)
    return()=>{controller.abort();window.removeEventListener('focus',load);window.removeEventListener('online',load);window.clearInterval(timer)}
  },[retry])
  async function action(event,action){
    if(lock.current||!state)return
    lock.current=true;generation.current++;setBusy(true);setError('')
    try {setState(await api('/api/explore/events/'+event.id+'/action',{method:'POST',...jsonBody({revision:state.revision,action})}))}
    catch(failure){setError(failure.message);if([403,409,422].includes(failure.status)){try{setState(await api('/api/explore/events'))}catch{setState(null)}}}
    finally{lock.current=false;generation.current++;setBusy(false)}
  }
  return <div className="explore-phase stack gap-20">
    <div className="explore-controls"><SettingsHelp title="About seasonal events"><p>Join optional challenges during their Kuwait-time schedule. Each event has one server-checked reward. Withdraw whenever you like and keep earned coins, XP and decorations. Claims close when the event ends.</p></SettingsHelp><button className="button ghost" onClick={()=>refresh(value=>value+1)} disabled={busy}><RefreshCw size={17}/>Refresh</button></div>
    {error&&<p className="form-error" role="alert">{error}</p>}
    {!state&&!error&&<p role="status">Checking the event calendar…</p>}
    {!state&&error&&<button className="button ghost" onClick={()=>refresh(value=>value+1)}>Retry</button>}
    {state&&!state.available&&<section className="explore-card"><h3>Unavailable</h3><p className="muted">Your seasonal progress is saved. Check again later.</p></section>}
    {state?.available&&<>
      {!state.rewards&&<p className="form-note">Virtual rewards are currently unavailable.</p>}
      {groups.map(([label,statuses])=><section key={label} className="stack gap-12"><h3>{label}</h3>
        {state.events.filter(event=>statuses.includes(event.status)).length===0&&<p className="muted">No {label.toLowerCase()} events.</p>}
        {state.events.filter(event=>statuses.includes(event.status)).map(event=><article className="explore-card event-card" key={event.id}>
          <div className="event-heading"><span className="event-symbol"><CalendarDays size={24}/></span><div><h3>{event.title}</h3><small>{event.status==='active'?'Active':event.status==='scheduled'?'Upcoming':event.status==='ended'?'Ended':'Unavailable'}</small></div></div>
          <p className="muted">{showTime(event.starts_at)} → {showTime(event.ends_at)} · Kuwait</p>
          <p>{event.detail}</p>
          <div className="event-reward"><Gift size={19}/><span>{event.reward.coins} coins · {event.reward.xp} XP{event.decoration?' · Island decoration':''}</span></div>
          {event.claimed?<strong className="mini-complete"><Check size={16}/> Reward claimed</strong>:event.joined?<p>{event.eligible?'Activity ready to claim':'Challenge in progress'}</p>:null}
          <div className="button-row">
            {event.status==='active'&&!event.joined&&!event.claimed&&<button type="button" className="button primary" disabled={busy||!state.rewards} onClick={()=>action(event,'join')}>Join event</button>}
            {event.status==='active'&&event.joined&&!event.claimed&&<><Link className="button ghost" to={event.route}>Open activity</Link><button className="button primary" disabled={busy||!event.eligible||!state.rewards} onClick={()=>action(event,'claim')}>Claim reward</button></>}
            {event.joined&&!event.claimed&&<button className="button ghost" disabled={busy} onClick={()=>action(event,'withdraw')}>Withdraw</button>}
          </div>
        </article>)}
      </section>)}
    </>}
    <Link className="button ghost" to="/more">Back to Explore</Link>
  </div>
}
