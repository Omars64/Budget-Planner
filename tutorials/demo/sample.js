import seed from './demo.json'
let data
const date = new Date().toISOString().slice(0,10), month=date.slice(0,7)
const records=['Groceries','Dining','Shopping','Transport','Coffee','Rent','Lending money','Bills','Travel','Fuel','Health','Gifts','Income'].map((name,i)=>({id:'r'+i,kind:i===1?'lent':'borrowed',reminder:null,name:['Car loan','Sam','Laptop'][i],items:[{id:'p'+i,month,due:month+'-28',amount:[75000,42000,30000][i],payments:[]}]}))
const entries=['Groceries','Dining','Shopping','Transport','Coffee','Rent','Lending money','Bills','Travel','Fuel','Health','Gifts','Income','Groceries','Groceries'].map((category_name,i)=>({id:i+1,wallet_name:'Main',type:i===12?'income':'expense',category_name,date:month+'-'+String(i%4+1).padStart(2,'0')+'T09:20:00Z',description:['Corner store','Cafe Azul','Harbour Mall','City bus','Sundays','Apartment','Sam','Phone service','Rail pass','Petrol','Pharmacy','Birthday','Payday','Market','Bakery'][i],amount:[7.35,3.9,11,2,1.25,280,42,10,16,5,8.4,19,1250,18.66,2.4][i]}))
export function reset(){
 data=structuredClone(seed)
 data.explore.day=data.explore.games.quiz.day=date
 data['debt-workspace'].records=structuredClone(records.slice(0,3))
 data['debt-workspace'].currency='KWD'
 const event=data['explore/events'].events[0]
 event.detail='Review your personal budget for this season.';event.starts_at=month+'-01T10:00:00Z';event.ends_at=month+'-28T20:00:00Z'
}
reset()
export async function sample(url,opts={}){
 const key=url.split('?')[0].slice(5)
 const m=data.explore.games
 if(key==='transactions')return structuredClone(entries)
 if(key==='explore/wrapped'){let p=new URLSearchParams(url.split('?')[1]).get('period');return {...data[key],period:p}}
 if(key==='explore/availability')return {available:true,level:4,wrapped:true,events:true,active_events:1}
 if(key==='explore/action'){
 const {move:v}=JSON.parse(opts.body||'{}')
 if(v?.kind==='start')m.path={job:v.job,goal:v.goal,steps:[]}
 if(v?.kind==='decide')m.path.steps.push({pick:v.pick,transfer:v.transfer})
 if(v?.kind==='undo')m.path.steps.pop()
 if(v?.kind==='answer'){m.quiz.answers.push(v.pick);m.quiz.review=true}
 if(v?.kind==='advance')m.quiz.review=false
 if(v?.kind==='practice')m.practice={pack:v.pack,answers:[],review:false,day:date}
 if(v?.kind==='setting')m.prefs[v.field]=v.value
 return structuredClone(data.explore)
 }
 if(key.startsWith('explore/events/')){
 const a=JSON.parse(opts.body).action,e=data['explore/events'].events[0]
 e.joined=a!=='withdraw';e.eligible=e.joined;e.claimed=a==='claim'
 return structuredClone(data['explore/events'])
 }
 return structuredClone(data[key]||{items:[],records:[],count:0})
}
