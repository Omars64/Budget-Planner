import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {build} from 'vite'
import react from '@vitejs/plugin-react'

const read=file=>readFileSync(file,'utf8')

const img=f=>'data:image/webp;base64,'+readFileSync(f).toString('base64')
const logo=readFileSync('public/brand/wallet-aubergine.png').toString('base64')
const main=read('src/main.jsx').split(/\r?\n/).filter(s=>/^import .*\.css'/.test(s)).join('\n')
const result=await build({configFile:false,base:'./',publicDir:false,logLevel:'error',plugins:[
 {name:'isolated-feature-walkthroughs',enforce:'pre',transform(source,id){
  if(id.endsWith('/src/lib/featureTutorials.js'))return 'export function useTutorialSync(){}'
  if(id.endsWith('/src/components/FeatureTutorial.jsx'))return 'export default function FeatureTutorial(){return null}'
  if(id.endsWith('/src/pages/SpendingMap.jsx'))return source.replace('/after-hours/region.webp',img('public/after-hours/region.webp'))
  if(id.endsWith('/src/main.jsx'))return main+'\nimport "../tutorials/demo/App.jsx"'
  if(id.endsWith('/src/App.jsx'))return 'export {useApp} from "../tutorials/demo/session.js"'
  if(id.endsWith('/src/lib/api.js'))return "import {sample} from '../../tutorials/demo/sample.js'\n"+source.replace('export function api(path, options = {}) {','export async function api(path, options={}) {return sample(path,options)} function originalApi(path, options = {}) {')
  if(id.endsWith('/src/components/BrandLogo.jsx'))return 'export default function BrandLogo(){return <img className="brand-logo" src="data:image/png;base64,'+logo+'" width="40" height="40" alt="Budgetly"/>}'
  if(id.endsWith('/src/components/AppShell.jsx'))return source.replace(/<AndroidUpdate .*$/m,'').replace(/<TransactionModal open=.*$/m,'').replace(/<SupportPrompt key=.*$/m,'').replace(/\{!isGuest && <><AppTutorial.*$/m,'')

  if(id.endsWith('/src/pages/island/SavingsIsland.jsx'))return source.replace('to="/more"','to="/mini-games"').replace('Back to Explore','Back to Mini games')
 }},react()
],build:{write:false,assetsInlineLimit:4000000,cssCodeSplit:false,rollupOptions:{input:resolve('src/main.jsx'),output:{inlineDynamicImports:true}}}})

const js=result.output.find(f=>f.type==='chunk').code,css=result.output.filter(f=>f.fileName.endsWith('.css')).map(f=>f.source).join('\n')

const embedded=read('src/pages/AfterHoursFrame.html').replace(/<base [^>]+>/,'').replace(/<script src="studio.js"><\/script>/,'').replace(/url\((\w+.webp)\)/g,(_,n)=>'url('+img('public/after-hours/'+n)+')')
let page='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Budgetly · Tutorials</title><style>'+css.replaceAll('/budgetly-symbol-gray.png','data:image/png;base64,'+logo)+'</style></head><body><div id="root"></div><script type="module">'+js.replaceAll('</script','<\\/script').replace('STATIONMARKUP',()=>JSON.stringify(embedded).slice(1,-1))+'</script></body></html>'
// Give the example its own in-memory storage, including for appearance and saved game preferences.
const storage = `<script>for(const key of ['localStorage','sessionStorage']){const values=new Map();Object.defineProperty(window,key,{value:{get length(){return values.size},key:i=>Array.from(values.keys())[i]??null,getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k),clear:()=>values.clear()}})}</script>`
page=page.replace('<head>', `<head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; frame-src 'self' about:; connect-src 'none'; form-action 'none'">`+storage)
mkdirSync('public/tutorials',{recursive:true})
writeFileSync('public/tutorials/walkthrough.html',page)
