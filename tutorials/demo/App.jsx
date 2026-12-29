import React,{useLayoutEffect,useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {MemoryRouter,Routes,Route,useLocation,useNavigate} from 'react-router-dom'
import {ChevronLeft,ArrowRight,Check,X} from 'lucide-react'
import AppShell from '../../src/components/AppShell'
import MotionPreferences from '../../src/components/MotionPreferences'
import {applyAppearance} from '../../src/lib/appearance'
import MiniGames from '../../src/pages/MiniGames'
import SpendingMap from '../../src/pages/SpendingMap'
import MoneyWrapped from '../../src/pages/MoneyWrapped'
import SeasonalEvents from '../../src/pages/SeasonalEvents'
import DebtWorkspace from '../../src/pages/DebtWorkspace'
import {reset} from './sample'
import {tours} from './tours'
import './style.css'
const viewFor={schedule:'/schedule',history:'/history',more:'/more'}
const intro='STATIONMARKUP'
function Station({action}){
 const f=useRef()
 return <iframe title="After Hours" className="radio-preview" srcDoc={intro} ref={f} onLoad={()=>{
 const d=f.current.contentDocument,by=id=>d.getElementById(id)
 const districts=[['88.3','Ocean Drive','Review bank alerts'],['94.7','Little Havana','Review transactions'],['101.9','Biscayne Bay','Review debt reminders']]
 const tune=i=>{let [freq,name,label]=districts[i];by('station').innerText=freq+' FM · After Hours';by('title').innerHTML=name.split(' ').join('<br><em>')+'</em>';by('action').textContent=label;d.querySelectorAll('.art').forEach((v,j)=>v.classList.toggle('live',i===j));d.querySelectorAll('.channels button').forEach((v,j)=>v.setAttribute('aria-pressed',i===j))}
 districts.forEach(([freq,name],i)=>{const b=d.createElement('button');b.innerHTML='<small>'+freq+' FM</small><b>'+name+'</b>';b.onclick=()=>tune(i);d.querySelector('.channels').append(b);by('districtPicker').add(new Option(name,name))})
 by('custom').onclick=()=>by('customize').showModal();by('cancel').onclick=()=>by('customize').close()
 by('leave').onclick=()=>parent.postMessage('guideHome','*')
 by('radio').onclick=()=>by('radio').innerText=by('radio').innerText==='Play'?'Pause':'Play'
 if(by('playerVolumeLabel'))by('playerVolumeLabel').textContent='50%';by('playerVolume').oninput=e=>by('playerVolumeLabel').textContent=e.target.value+'%'
 tune(action==='tune'?1:0)
 }}/>}
function Screen({tour,action,exit}){
 const location=useLocation(),nav=useNavigate()
 useLayoutEffect(()=>{if(location.pathname+location.search!==tour.url+(['schedule','more','history'].includes(action)?viewFor[action]:''))nav(tour.url+(['schedule','more','history'].includes(action)?viewFor[action]:''),{replace:true})},[tour,action])
 useEffect(()=>{if(!['/mini-games','/spending-map','/seasonal-events','/after-hours','/money-wrapped'].includes(location.pathname)&&!location.pathname.startsWith('/debt-management'))exit()},[location.pathname])
 if(location.pathname==='/after-hours')return <Station action={action}/>
 return <AppShell>
 <Routes>
 <Route path="/mini-games" element={<MiniGames/>}/>
 <Route path="/spending-map" element={<SpendingMap/>}/>
 <Route path="/seasonal-events" element={<SeasonalEvents/>}/>
 <Route path="/money-wrapped" element={<MoneyWrapped/>}/>
 <Route path="/debt-management/*" element={<DebtWorkspace/>}/>
 </Routes>
 </AppShell>
}
const delay=n=>new Promise(r=>setTimeout(r,n))
function locate(sel){
 const frame=[...document.querySelectorAll('.radio-preview')].at(-1)
 const doc=frame?.contentDocument||document
 if(sel.startsWith('text:'))return [...doc.querySelectorAll('button,a')].reverse().find(a=>a.textContent.trim().includes(sel.slice(5))&&a.getBoundingClientRect().width)
 return [...doc.querySelectorAll(sel)].reverse().find(a=>a.getBoundingClientRect().width>0)
}
async function activate(action,find){
 const click=async(q)=>{let e=await find(q);if(e)e.click()}
 if(action==='payment'||action==='entry')await click('.transaction-fab')
 if(action==='payment'){await delay(195);await click('text:Record payment');await delay(195);await click('text:Car loan')}
 if(action==='wrap')await click('text:Share your recap')
 if(action==='join'||action==='claim')await click('text:Join event')
 if(action==='claim'){await delay(125);await click('text:Claim reward')}
 if(action==='begin'||action==='decision')await click('.g-btn.main')
 if(action==='decision'){await delay(275);await click('.g-pick')}
 if(action==='answer'){await click('.g-option');await delay(120);await click('.g-btn.main')}
 if(action==='pin'){
 const el=await find('.atlas-category-picker select')
 if(el){el.value='Groceries';el.dispatchEvent(new Event('change',{bubbles:true}))}
 }
}
const cap=(v,a,b)=>Math.max(a,Math.min(b,v))
function Coach({tour,index,step,back,next,exit,failed}){
 const dlg=useRef(), box=useRef(), mask=useRef(),ring=useRef(),[ready,show]=useState(false)
 const [selector,title,body,action]=step
 const last=index===tour.steps.length-1
 const shown=useRef(null)
 useLayoutEffect(()=>{
 let cancel=false,frame=0,staged=false
 const dialog=dlg.current
 const find=async(sel)=>{
 for(let k=0;k<85&&!cancel;k++){const node=locate(sel);if(node)return node;await delay(28)}
 if(!cancel){console.warn('Missing tutorial target',tour.key,index,sel);failed()}
 }
 const layout=()=>{
 if(cancel)return
 const target=locate(selector),bounds=target?.getBoundingClientRect()
 if(!bounds||!box.current)return
 const h=innerHeight,w=innerWidth,m=w<=580?12:21,b=box.current,
 bw=b.offsetWidth,bh=b.offsetHeight,offset=document.querySelector('.radio-preview')?.getBoundingClientRect().top||0
 const rect={x:bounds.left,y:bounds.top+offset,w:bounds.width,h:bounds.height}
 const above=rect.y>h-rect.y-rect.h
 let x=cap(rect.x+rect.w/2-bw/2,m,w-bw-m),y=above?rect.y-bh-22:rect.y+rect.h+22
 const room=h-bh-2*m-27
 if(w>835&&rect.x>bw+42){x=rect.x-bw-24;y=cap(rect.y+rect.h/2-bh/2,m,h-bh-m)}
 else if(w>835&&w-rect.x-rect.w>bw+42){x=rect.x+rect.w+24;y=cap(rect.y+rect.h/2-bh/2,m,h-bh-m)}
 else if(y<m||y+bh>h-m){
 y=above?m:h-bh-m
 if(!staged&&!target.closest('.modal,.radio-preview')&&target.ownerDocument===document){
 staged=true
 const newTop=above?m+bh+26:Math.max(m,(room-rect.h)/2+m)
 let parent=target.parentElement
 while(parent&&parent!==document.body&&(parent.scrollHeight<=parent.clientHeight+2||!/(auto|scroll)/.test(getComputedStyle(parent).overflowY)))parent=parent.parentElement
 if(parent&&parent!==document.body)parent.scrollTop+=rect.y-newTop
 else window.scrollBy({top:rect.y-newTop,behavior:'instant'})
 }
 }
 let rx=cap(rect.x-6,5,w-5),ry=cap(rect.y-6,5,h-5),ex=cap(rect.x+rect.w+6,6,w-5),ey=cap(rect.y+rect.h+6,6,h-5)
 if(rx<x+bw&&ex>x&&ry<y+bh&&ey>y){if(above)ry=Math.min(ey-22,y+bh+13);else ey=Math.max(ry+22,y-13)}
 Object.assign(ring.current.style,{left:rx+'px',top:ry+'px',width:ex-rx+'px',height:ey-ry+'px'})
 Object.assign(b.style,{left:x+'px',top:y+'px'})
 }
 const resize=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(layout)}
 async function setup(){
 if(action){await delay(360);if(cancel)return;await activate(action,find);await delay(240)}
 let target=await find(selector)
 if(!target||cancel)return
 await delay(200)
 if(cancel)return
 if(!target.isConnected)target=locate(selector)
 if(!target)return
 if(!target.closest('.transaction-fab')&&!target.closest('.modal')&&!target.closest('.debt-world-navigation')&&target.ownerDocument===document)
 target.scrollIntoView({behavior:'instant',block:'center',inline:'nearest'})
 await delay(80)
 if(cancel)return
 dialog.showModal()
 layout();resize()
 show(true)
 const ro=new ResizeObserver(resize);ro.observe(box.current);ro.observe(target)
 shown.current=ro
 window.addEventListener('resize',resize)
 document.addEventListener('scroll',resize,true)
 box.current.querySelector('.forward').focus({preventScroll:true})
 }
 setup().catch(e=>{if(!cancel){console.error(e);failed()}})
 return ()=>{cancel=true;shown.current?.disconnect();cancelAnimationFrame(frame);window.removeEventListener('resize',resize);document.removeEventListener('scroll',resize,true);dialog.close()}
 },[])
 return <dialog ref={dlg} className={'tour-layer '+(ready?'show':'')} aria-labelledby="tour-title" aria-describedby="tour-body" onCancel={e=>{e.preventDefault();exit()}} onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();next()}if(e.key==='ArrowLeft'&&index){e.preventDefault();back()}}}>
 <div ref={ring} className="shine" aria-hidden="true"/>
 <article className="tip" ref={box}>
 <div className="tipnav"><span><tour.Icon size={17}/>{tour.name}</span><button onClick={exit} aria-label="Close tutorial"><X size={18}/></button></div>
 <div className="rail">{tour.steps.map((_,n)=><i key={n} className={index>=n?'lit':''}/>)}</div>
 <h2 id="tour-title">{title}</h2><p id="tour-body">{body}</p>
 <footer><small>{index+1} of {tour.steps.length}</small>{index>0&&<button onClick={back} className="back"><ChevronLeft size={16}/>Back</button>}
 <button className="forward" onClick={next}>{last?'Finish':'Next'}{last?<Check size={17}/>:<ArrowRight size={17}/>}</button></footer>
 </article></dialog>
}
function Walkthrough() {
 const params = React.useMemo(() => new URLSearchParams(window.name), [])
 const guide = tours.find(item => item.key === params.get('guide'))
 const tour = React.useMemo(() => {
   if (!guide || guide.key !== 'debt' || params.get('access') !== 'view') return guide
   return {...guide, steps: guide.steps.filter((_, index) => ![2,3,4].includes(index)).map(step => step[3] === 'more' ? [step[0],step[1],'Open More to find the tools available to you in this debt space.',step[3]] : step)}
 }, [guide,params])
 const [index, setIndex] = useState(0)
 const [failed, setFailed] = useState(false)
 const send = status => parent.postMessage({type:'budgetly-feature-guide', guide:tour?.key, status}, '*')
 const change = next => { reset(); setFailed(false); setIndex(next) }
 if (!tour) return null
 const step = tour.steps[index]
 const action = step[3]
 const route = tour.url + (viewFor[action] || '')
 if (failed) return <main className="library"><h1>{tour.name}</h1><p>The example could not load.</p><button onClick={()=>change(index)}>Try again</button> <button onClick={()=>send('closed')}>Close</button></main>
 return <><MemoryRouter initialEntries={[route]}><Screen key={index} tour={tour} action={action} exit={()=>send('closed')}/></MemoryRouter>
 <Coach key={index} tour={tour} index={index} step={step} back={()=>change(index-1)} next={()=>index+1===tour.steps.length?send('completed'):change(index+1)} exit={()=>send('skipped')} failed={()=>setFailed(true)}/></>
}
applyAppearance({theme:'dark',color_palette:'navy'})
createRoot(document.getElementById('root')).render(<MotionPreferences><Walkthrough/></MotionPreferences>)
