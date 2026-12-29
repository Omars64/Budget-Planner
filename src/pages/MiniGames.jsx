import FeatureTutorial from '../components/FeatureTutorial'
import { useEffect, useRef, useState } from 'react'
import { Coins, Info, LockKeyhole, Plus, RefreshCw, Star, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import Modal from '../components/Modal'
import { api, jsonBody } from '../lib/api'
import { startReadPolling } from '../lib/resourcePolicy'
import IslandArt, { Decoration } from './IslandArt.jsx'
import './MiniGames.css'
import GameHub from './games/GameHub'
import SavingsIsland from './island/SavingsIsland'

const available=(state,key)=>Boolean(state?.flags.mini_games && state.flags[key])
const unavailable='Unavailable'
export default function MiniGames() {
  const [state,setState]=useState(null)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [info,setInfo]=useState('')
  const [slot,setSlot]=useState(null)
  const [tab,setTab]=useState('island')
  const lock=useRef(false)
  const generation=useRef(0)
  const reload=useRef(null)
  useEffect(()=>{
    const control=new AbortController()
    const refresh=async()=>{
      const started=generation.current
      try{
        const result=await api('/api/explore',{signal:control.signal})
        if(!control.signal.aborted && !lock.current && generation.current===started){setState(result);setError('');if(!available(result,'island'))setSlot(null)}
      }catch(err){if(!control.signal.aborted && !lock.current && generation.current===started){setError(err.message);setSlot(null)}}
    }
    if(navigator.onLine===false)setError('Reconnect to load Mini games.')
    const polling=startReadPolling(refresh)
    reload.current=polling.refresh
    return ()=>{control.abort();polling();reload.current=null}
  },[])
  async function action(action,extra={}) {
    if(!state || lock.current)return
    lock.current=true;generation.current++;setBusy(true);setError('')
    try{
      const result=await api('/api/explore/action',{method:'POST',...jsonBody({revision:state.revision,action,...extra})})
      setState(result)
      if(['place','buy_place','remove','pause'].includes(action))setSlot(null)
      return result
    }catch(err){setError(err.message);if([401,403,409].includes(err.status)){setSlot(null);try{setState(await api('/api/explore'))}catch{setState(null)}}}
    finally{lock.current=false;generation.current++;setBusy(false)}
  }
  const flags=state?.flags||{}, progress=state?.progress, opted=state?.opted_in
  const island=available(state,'island'),rewards=available(state,'rewards'),achievements=available(state,'achievements')
  const inventory=progress?.inventory||{},placements=progress?.placements||{},catalog=state?.catalog||{}
  const count=item=>Math.max(0,(inventory[item]||0)-Object.entries(placements).filter(([i,key])=>key===item && Number(i)!==slot).length)
  const canBuy=entry=>!entry.event_only && rewards && progress?.level>=entry.level && progress.coins>=entry.cost && Object.values(inventory).reduce((a,b)=>a+b,0)<100
  const currentTab=tab
  const showInfo=(value)=>setInfo(value)
  if (opted && progress && state.games && flags.mini_games) {
    return <GameHub snapshot={state} mutate={action} busy={busy} error={error} reload={()=>reload.current?.()}/>
  }
  if (island && opted && progress && state.plots) {
    return <SavingsIsland snapshot={state} mutate={action} busy={busy} error={error} reload={()=>reload.current?.()}/>
  }
  return <div className="everyday-page mini-games stack gap-24">
    <section className="mini-intro">
      {flags.mini_games && <FeatureTutorial guide="games"/>}
      <button className="button ghost small" aria-label="About Mini games" onClick={()=>showInfo('games')}><Info size={18}/> How it works</button>
      <button className="icon-button" aria-label="Refresh mini games" onClick={()=>reload.current?.()} disabled={busy}><RefreshCw size={18}/></button>
    </section>
    {error&&<p className="form-error" role="alert">{error}</p>}
    {!state&&!error&&<p role="status">Getting your island ready…</p>}
    {!state&&error&&<section className="mini-panel"><h3>Mini games unavailable</h3><p className="muted">Your virtual progress stays saved. Reconnect or try again later.</p><button className="button ghost" onClick={()=>reload.current?.()}>Retry</button></section>}
    {state&&<>
      <section className="mini-world">
        <div className="mini-world-top">
          <div><span className="mini-kicker">SOLARA COAST</span><h2>{flags.life_path||flags.price_guess?'Mini games':'Savings Island'}</h2><p>{[island&&'Savings Island',flags.life_path&&'Life Path',flags.price_guess&&'Price Guess'].filter(Boolean).join(' · ')||'Your virtual progress stays saved.'}</p></div>
          {(!flags.mini_games||(!island&&!flags.life_path&&!flags.price_guess))&&<span className="mini-unavailable"><LockKeyhole size={15}/>{unavailable}</span>}
        </div>
        <IslandArt placements={island&&opted?placements:{0:'palm',6:'flowers',4:'cottage',2:'lantern'}} catalog={catalog} onPlot={island&&opted&&!busy?setSlot:null}/>
        <div className="mini-world-bottom">
          {island&&opted?<span>{Object.keys(placements).length} of 9 plots decorated</span>:<span>{(!flags.mini_games||(!island&&!flags.life_path&&!flags.price_guess))?'Temporarily unavailable · your progress is safe':'Choose your mini games'}</span>}
          {flags.mini_games&&!opted&&(island||rewards||achievements||flags.life_path||flags.price_guess)&&<button className="button primary" disabled={busy} onClick={()=>action('join')}>Start my journey</button>}
          {opted&&<button className="button ghost small" onClick={()=>showInfo('pause')}>Manage participation</button>}
        </div>
      </section>
      <section className="mini-stat-grid" aria-label="Progress">
        <article className="mini-panel"><div className="mini-heading"><Coins size={20}/><h3>Virtual coins</h3><button className="icon-button" aria-label="About virtual coins" onClick={()=>showInfo('coins')}><Info size={17}/></button></div><strong>{rewards&&opted?progress.coins.toLocaleString():rewards?'—':unavailable}</strong>{rewards&&opted&&<small>Level {progress.level} · {progress.xp} XP</small>}</article>
        <article className="mini-panel"><div className="mini-heading"><Trophy size={20}/><h3>Achievements</h3></div><strong>{achievements&&opted?`${state.achievements.filter(a=>a.earned).length} / ${state.achievements.length}`:achievements?'—':unavailable}</strong>{achievements&&opted&&<button className="button ghost small" onClick={()=>setTab('achievements')}>View milestones</button>}</article>
      </section>
      {opted&&flags.mini_games&&<>
        <nav className="mini-tabs" aria-label="Game sections">
          <button aria-pressed={currentTab==='island'} onClick={()=>setTab('island')}>Island shop</button>
          <button aria-pressed={currentTab==='habits'} onClick={()=>setTab('habits')}>Daily habits</button>
          <button aria-pressed={currentTab==='achievements'} onClick={()=>setTab('achievements')}>Achievements</button>
        </nav>
        {currentTab==='island'&&<section className="mini-panel"><div className="mini-heading"><h3>Island shop</h3><button className="icon-button" aria-label="How island decorations work" onClick={()=>showInfo('shop')}><Info size={17}/></button></div>
          {!island?<p role="status"><LockKeyhole size={16}/> Savings Island is unavailable.</p>:<div className="mini-shop">{Object.entries(catalog).map(([item,entry])=><article className="mini-item" key={item}>
            <Decoration item={item}/><h4>{entry.name}</h4><small>Owned {inventory[item]||0} · Level {entry.level}</small>
            <button className="button ghost small" disabled={busy||!canBuy(entry)} onClick={()=>action('buy',{item})}>{entry.event_only?'Seasonal reward':!rewards?unavailable:progress.level<entry.level?`Level ${entry.level}`:`${entry.cost} coins`}</button>
          </article>)}</div>}
        </section>}
        {currentTab==='habits'&&<section className="mini-panel"><div className="mini-heading"><h3>Daily habits</h3><button className="icon-button" aria-label="About daily habits" onClick={()=>showInfo('habits')}><Info size={17}/></button></div>
          {!rewards?<p role="status"><LockKeyhole size={16}/> Virtual rewards are unavailable.</p>:state.tasks.map(task=><article className="mini-row" key={task.id}><div><strong>{task.name}</strong><small>+{task.coins} coins · +{task.xp} XP</small></div>{task.claimed?<span className="mini-complete">Claimed</span>:<div className="mini-actions"><Link className="button ghost small" to={task.route}>Open</Link><button className="button primary small" disabled={busy||!task.eligible} onClick={()=>action('claim',{task:task.id})}>{task.id==='budget'?'Reviewed':'Claim'}</button></div>}</article>)}
        </section>}
        {currentTab==='achievements'&&<section className="mini-panel"><div className="mini-heading"><h3>Achievements</h3><button className="icon-button" aria-label="About achievements" onClick={()=>showInfo('achievements')}><Info size={17}/></button></div>{!achievements?<p role="status">Achievements are unavailable.</p>:state.achievements.map(a=><article className="mini-row" key={a.id}><span className={'mini-medal '+(a.earned?'earned':'')}><Star size={22} fill={a.earned?'currentColor':'none'}/></span><div><strong>{a.name}</strong><small>{a.detail}</small></div><span className={a.earned?'mini-complete':'muted'}>{a.earned?'Unlocked':'Locked'}</span></article>)}</section>}
      </>}
      <Link to="/more" className="button ghost">Back to Explore</Link>
    </>}
    <Modal open={slot!==null && island&&opted} title={slot===null?'Decorate island':`Decorate plot ${slot+1}`} onClose={()=>setSlot(null)}>
      {slot!==null&&island&&opted&&<div className="mini-picker">
        {placements[slot]&&<button className="button ghost" disabled={busy} onClick={()=>action('remove',{slot})}>Return decoration to inventory</button>}
        {Object.entries(catalog).map(([item,entry])=><article className="mini-row" key={item}><Decoration item={item}/><div><strong>{entry.name}</strong><small>{count(item)} available · Level {entry.level}</small></div>{placements[slot]===item?<span className="mini-complete">Placed</span>:count(item)>0?<button className="button primary small" disabled={busy} onClick={()=>action('place',{slot,item})}>Place</button>:entry.event_only?<span className="muted">In use</span>:<button className="button ghost small" disabled={busy||!canBuy(entry)} onClick={()=>action('buy_place',{slot,item})}><Plus size={14}/>{entry.cost}</button>}</article>)}
      </div>}
    </Modal>
    <Modal open={!!info} title={{games:'About Mini games',coins:'Virtual coins & XP',shop:'Decorating your island',habits:'Daily habits',achievements:'Achievements',pause:'Your participation'}[info]||'Information'} onClose={()=>setInfo('')}>
      {info==='games'&&<p>Mini games are optional. Try six months of fictional choices in Life Path, play Price Guess, or decorate Savings Island. Progress stays in your personal profile. Playing never changes your wallets or budgets.</p>}
      {info==='coins'&&<p>Coins buy island decorations and optional pet outfits. XP unlocks new item levels. Neither has monetary value, is transferable, or changes your real balances. There are no purchases with real money.</p>}
      {info==='shop'&&<p>Tap a plot to place an owned decoration or buy and place one. Replacing or removing an item returns it to inventory. The Money Pet is optional and needs no upkeep.</p>}
      {info==='habits'&&<p>Each habit can be rewarded once per Kuwait calendar day. Record an existing transaction, review a personal budget, or record a genuine goal contribution. Amounts do not change rewards, and there is no penalty for missing a day.</p>}
      {info==='achievements'&&<p>Milestones celebrate your progress without rankings, streak penalties or pressure to spend. More milestones unlock naturally as you decorate and learn.</p>}
      {info==='pause'&&<><p>Pause Mini games at any time. Your island, seasonal rewards and progress stay saved. Joined events pause until you join them again.</p><button className="button ghost" disabled={busy} onClick={()=>{setInfo('');action('pause')}}>Pause Mini games</button></>}
      <button className="button primary" onClick={()=>setInfo('')}>Close</button>
    </Modal>
  </div>
}
