import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Compass, X } from 'lucide-react'
import { useApp } from '../lib/appContext'
import { api } from '../lib/api'
import { decide, guideNames, guidePath, readDecision } from '../lib/featureTutorials'
import './FeatureTutorial.css'

export default function FeatureTutorial({guide, readOnly = false}) {
  const {user,isGuest} = useApp() || {}
  if (!user?.id || isGuest || !guideNames[guide]) return null
  return <Guide key={user.id + ':' + guide} user={user.id} guide={guide} readOnly={readOnly}/>
}

function Guide({user,guide,readOnly}) {
  const [mode,setMode] = useState('')
  const [example,setExample] = useState('')
  const [attempt,retry] = useState(0)
  const [failed,setFailed] = useState(false)
  const dialog = useRef(null)
  const frame = useRef(null)
  const requested = useRef(false)
  const name = guideNames[guide]
  const close = status => {
    requested.current = true
    if (status) decide(user,guide,status)
    setMode('')
  }

  useEffect(() => {
    if (readDecision(user,guide)) return
    const controller = new AbortController()
    const check = () => api(guidePath(guide),{signal:controller.signal}).then(({status}) => {
      if (!controller.signal.aborted && !requested.current && !readDecision(user,guide) && status === 'not_started') {
        requested.current = true
        setMode('offer')
      }
    }).catch(() => {})
    check()
    window.addEventListener('online',check)
    return () => {controller.abort(); window.removeEventListener('online',check)}
  }, [user,guide])

  useEffect(() => {
    if (mode !== 'playing') return
    const controller = new AbortController()
    setFailed(false)
    setExample('')
    fetch(new URL(import.meta.env.BASE_URL + 'tutorials/walkthrough.html',document.baseURI),{signal:controller.signal})
      .then(async response => {
        if (!response.ok) throw new Error('Unavailable')
        const html = await response.text()
        if (!html.includes('<title>Budgetly · Tutorials</title>')) throw new Error('Unavailable')
        if (!controller.signal.aborted) setExample(html)
      }).catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [attempt,mode])

  useEffect(() => {
    if (!mode) return
    const el = dialog.current
    if (!el.open) el.showModal()
    const dismiss = () => {decide(user,guide,'skipped'); setMode('')}
    const back = event => {event.preventDefault();event.stopImmediatePropagation();dismiss()}
    const result = event => {
      if (!frame.current || event.source !== frame.current.contentWindow ||
          event.data?.type !== 'budgetly-feature-guide' || event.data.guide !== guide) return
      if (['completed','skipped'].includes(event.data.status)) decide(user,guide,event.data.status)
      else if (event.data.status !== 'closed') return
      setMode('')
    }
    window.addEventListener('message',result)
    window.addEventListener('budgetly:back',back,true)
    return () => {el.close();window.removeEventListener('message',result);window.removeEventListener('budgetly:back',back,true)}
  }, [mode,user,guide])

  return <><button type="button" className="button ghost small" aria-label={name + ' tutorial'} onClick={()=>{
    requested.current = true
    setMode('offer')
  }}><Compass size={17}/> Tutorial</button>
  {mode && createPortal(<dialog ref={dialog} className={'feature-guide '+(mode==='playing'?'guide-playing':'')} aria-label={name+' tutorial'} onCancel={event=>{event.preventDefault();close('skipped')}}>
    {mode === 'offer' ? <><h2>Learn how to use {name}</h2><p>Try a short walkthrough with sample data. You can replay it here anytime.</p>
      <div className="modal-actions"><button className="button ghost" onClick={()=>close('skipped')}>Skip</button><button className="button primary" onClick={()=>setMode('playing')}>Start tutorial</button></div></> :
      <><header><strong>{name} tutorial</strong><button className="icon-button" aria-label="Close tutorial" onClick={()=>close('skipped')}><X size={18}/></button></header>
      {failed ? <div role="alert">The tutorial could not load. <button className="button ghost" onClick={()=>retry(n=>n+1)}>Retry</button></div> :
      example ? <iframe ref={frame} title={name+' sample walkthrough'} name={new URLSearchParams({guide,access:readOnly?'view':'edit'}).toString()} srcDoc={example}/> : <p role="status">Opening the walkthrough…</p>}</>}
  </dialog>,document.body)}</>
}
