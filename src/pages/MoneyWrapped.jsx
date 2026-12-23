import { useEffect, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, CalendarDays, Download, Sparkles, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, money } from '../lib/api'
import { dateKey } from '../lib/time'
import AppMonthField from '../components/AppMonthField'
import Modal from '../components/Modal'
import SettingsHelp from '../components/SettingsHelp'
import { CategoryIcon } from '../lib/categoryIcons'
import './ExplorePhaseTwo.css'

const monthLabel = period => new Intl.DateTimeFormat('en-GB', {
  month: period.length === 7 ? 'long' : undefined, year: 'numeric', timeZone: 'UTC'
}).format(new Date(period.length === 7 ? period+'-01T00:00:00Z' : period+'-01-01T00:00:00Z'))
const heading = date => new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'))

function ShareRecap({ recap, onClose }) {
  const [amounts, setAmounts] = useState(false)
  const [categories, setCategories] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lines = [monthLabel(recap.period) + (recap.partial ? ' · To date' : ''), recap.records ? 'A moment to reflect on my progress.' : 'A fresh start with Budgetly.']
  if (amounts) lines.push('Money in: '+money(recap.income,recap.currency), 'Spent: '+money(recap.spending,recap.currency), 'Net: '+money(recap.net,recap.currency))
  if (categories && recap.categories.length) lines.push('Top categories: '+recap.categories.slice(0,3).map(item=>item.name).join(', '))
  async function download() {
    if (busy) return
    setBusy(true);setError('')
    try {
      const canvas = document.createElement('canvas')
      canvas.width = 1080;canvas.height = 1080
      const context = canvas.getContext('2d')
      if (!context) throw Error('Image export is unavailable on this device.')
      const gradient = context.createLinearGradient(0,0,1080,1080)
      gradient.addColorStop(0,'#271b3a');gradient.addColorStop(1,'#853f69')
      context.fillStyle=gradient;context.fillRect(0,0,1080,1080)
      context.fillStyle='#ffba8b';context.font='bold 72px system-ui';context.fillText('Budgetly Wrapped',70,145,940)
      context.fillStyle='#fff5ec';context.font='42px system-ui'
      lines.forEach((line,index)=>context.fillText(line,70,265+index*103,940))
      context.fillStyle='#ffba8b';context.font='28px system-ui';context.fillText('Personal recap',70,1010)
      const file = await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Image export failed.')),'image/png'))
      const { saveDownload } = await import('../lib/download')
      await saveDownload(file,'Budgetly-Wrapped-'+recap.period+'.png')
    } catch (failure) {setError(failure.message)}
    finally {setBusy(false)}
  }
  return <Modal open title="Share preview" onClose={onClose}>
    <div className="stack gap-16">
      <div className="wrapped-share"><Sparkles size={28}/><h2>Budgetly Wrapped</h2>{lines.map(line=><p key={line}>{line}</p>)}</div>
      <label className="check-row"><input type="checkbox" checked={amounts} onChange={event=>setAmounts(event.target.checked)}/>Include amounts</label>
      <label className="check-row"><input type="checkbox" checked={categories} onChange={event=>setCategories(event.target.checked)}/>Include category names</label>
      {error&&<p className="form-error" role="alert">{error}</p>}
      <button className="button primary" disabled={busy} onClick={download}><Download size={18}/> {busy?'Preparing…':'Save or share image'}</button>
    </div>
  </Modal>
}

export default function MoneyWrapped() {
  const currentMonth=dateKey().slice(0,7)
  const [period,setPeriod]=useState(currentMonth)
  const [state,setState]=useState(null)
  const [error,setError]=useState('')
  const [revision,refresh]=useState(0)
  const [share,setShare]=useState(false)
  useEffect(()=>{
    const controller=new AbortController()
    let pending=false
    const load=async()=>{
      if(pending||controller.signal.aborted)return
      pending=true
      try {const value=await api('/api/explore/wrapped?period='+encodeURIComponent(period),{signal:controller.signal});if(!controller.signal.aborted){setState(value);setError('')}}
      catch(failure){if(!controller.signal.aborted){setState(null);setError(failure.status===403?'Unavailable':failure.message);setShare(false)}}
      finally{pending=false}
    }
    setState(null);setError('');setShare(false);void load()
    window.addEventListener('focus',load)
    window.addEventListener('online',load)
    const timer=window.setInterval(()=>{if(!document.hidden&&navigator.onLine!==false)void load()},60000)
    return()=>{controller.abort();window.removeEventListener('focus',load);window.removeEventListener('online',load);window.clearInterval(timer)}
  },[period,revision])
  const recap=state?.period===period?state:null
  const fmt=value=>money(value,recap.currency)
  return <div className="explore-phase stack gap-20">
    <div className="explore-controls">
      <div className="explore-segments" aria-label="Recap period">
        <button type="button" aria-pressed={period.length===7} onClick={()=>setPeriod(period.slice(0,4)+(period.length===7?period.slice(4):'-01'))}>Monthly</button>
        <button type="button" aria-pressed={period.length===4} onClick={()=>setPeriod(period.slice(0,4))}>Yearly</button>
      </div>
      {period.length===7?<AppMonthField aria-label="Recap month" required max={currentMonth} value={period} onChange={event=>setPeriod(event.target.value)}/>:
        <label className="field"><span>Year</span><select value={period} onChange={event=>setPeriod(event.target.value)}>{Array.from({length:Number(currentMonth.slice(0,4))-1899},(_,index)=>String(Number(currentMonth.slice(0,4))-index)).map(year=><option key={year}>{year}</option>)}</select></label>}
      <SettingsHelp title="How Money Wrapped is calculated"><p>Personal income and expenses use the ledger’s assigned reporting month. Opening balances and transfers are excluded. Net is income minus spending. Current partial periods and their prior comparisons use actual record dates through the equivalent elapsed days.</p><p>Refunds follow their recorded ledger type. Amounts use your account currency. Budget results count existing budget periods, using the current budget rules. Goal history shows recorded contributions from remaining goals. Current balances and completed goal counts reflect today.</p></SettingsHelp>
    </div>
    {error&&<section className="explore-card" role="alert"><h3>{error==='Unavailable'?'Unavailable':'Could not load your recap'}</h3>{error!=='Unavailable'&&<p>{error}</p>}<button className="button ghost" onClick={()=>refresh(value=>value+1)}>Retry</button></section>}
    {!recap&&!error&&<p role="status">Putting your story together…</p>}
    {recap&&<>
      <section className="wrapped-cover"><Sparkles size={30}/><span>{recap.partial?'Your recap so far':'Your recap'}</span><h2>{monthLabel(period)}</h2><p>{recap.currency} · Through {heading(recap.through)}</p></section>
      {!recap.records&&<section className="explore-card"><h3>No recorded income or spending</h3><p className="muted">Your recap will grow as you record activity.</p></section>}
      <section className="explore-card"><h3>Money in motion</h3><div className="explore-metrics">
        <div><ArrowDownLeft/><small>Money in</small><strong>{fmt(recap.income)}</strong></div>
        <div><ArrowUpRight/><small>Spent</small><strong>{fmt(recap.spending)}</strong></div>
        <div><small>Net</small><strong>{fmt(recap.net)}</strong></div>
      </div>{recap.comparison&&<div className="wrapped-compare"><span>Previous {period.length===7?'month':'year'} through {heading(recap.comparison.through)}</span><strong>{fmt(recap.comparison.spending)} spent · {fmt(recap.comparison.income)} in</strong>{recap.comparison.current&&<><span>Current through {heading(recap.comparison.current_through)} (same elapsed days)</span><strong>{fmt(recap.comparison.current.spending)} spent · {fmt(recap.comparison.current.income)} in</strong></>}</div>}</section>
      <section className="explore-card"><h3>Where your money went</h3>
        {recap.categories.length?recap.categories.map((item,index)=><div key={index} className="explore-category"><span><CategoryIcon name={item.name}/> {item.name}</span><strong>{fmt(item.amount)}</strong><progress aria-label={item.name+' share of spending'} value={Number(item.amount)} max={Math.max(Number(recap.spending),1)}/></div>):<p className="muted">No spending in this period.</p>}
      </section>
      <section className="explore-card"><h3>Budget milestones</h3>{recap.budgets.periods?<><strong>{recap.budgets.within_limit} of {recap.budgets.periods} periods within limit</strong><p className="muted">{recap.budgets.tracked} tracked budgets</p></>:<p className="muted">No applicable budgets to compare.</p>}</section>
      <section className="explore-card"><h3><Target size={20}/> Savings goals</h3><div className="explore-metrics"><div><small>Recorded contributions</small><strong>{fmt(recap.goals.contributed)}</strong></div><div><small>Current goal balance</small><strong>{fmt(recap.goals.current_balance)}</strong></div></div>{recap.goals.recorded_target_crossings>0&&<p>{recap.goals.recorded_target_crossings} current targets reached through recorded contributions in this period</p>}<p className="muted">{recap.goals.current_completed} of {recap.goals.current_goals} current goals reached</p></section>
      <section className="explore-card"><h3><CalendarDays size={20}/> Activity</h3><strong>{recap.activity_days} days with recorded activity</strong><p className="muted">{recap.records} income and expense records</p></section>
      <button className="button primary" onClick={()=>setShare(true)}>Share your recap</button>
      {share&&<ShareRecap recap={recap} onClose={()=>setShare(false)}/>}
    </>}
    <Link className="button ghost" to="/more">Back to Explore</Link>
  </div>
}
