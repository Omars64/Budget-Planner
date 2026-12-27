import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import MiniGames from './MiniGames'

const mock=vi.hoisted(()=>({api:vi.fn()}))
vi.mock('../lib/api',()=>({api:mock.api,jsonBody:value=>({body:JSON.stringify(value)})}))
vi.mock('../lib/resourcePolicy',()=>({startReadPolling:read=>{void read();const stop=()=>{};stop.refresh=read;return stop}}))
vi.mock('../components/Modal',()=>({default:({open,title,children})=>open?<div role="dialog" aria-label={title}>{children}</div>:null}))
vi.mock('./IslandArt.jsx',()=>({default:({onPlot})=><button disabled={!onPlot} onClick={()=>onPlot?.(1)}>Decorate plot 2</button>,Decoration:()=>null}))
const fresh=()=>({revision:0,flags:{mini_games:true,island:true,rewards:true,achievements:true},opted_in:false,progress:null,catalog:{bench:{name:'Seaside bench',cost:35,level:1}},tasks:[],achievements:[]})
const joined=()=>({...fresh(),revision:1,opted_in:true,progress:{coins:100,xp:0,level:1,inventory:{},placements:{}},tasks:[{id:'budget',name:'Review a personal budget',route:'/budgets',claimed:false,eligible:true,coins:15,xp:15}],achievements:[{id:'welcome',name:'Island resident',earned:true,detail:'Start your island journey'}]})
let state
beforeEach(()=>{state=fresh();mock.api.mockReset();mock.api.mockImplementation(async(path,options)=>{
 if(path==='/api/explore/action'){
  const payload=JSON.parse(options.body)
  if(payload.action==='join')state=joined()
  if(payload.action==='buy_place')state={...state,revision:2,progress:{...state.progress,coins:65,inventory:{bench:1},placements:{1:'bench'}}}
  if(payload.action==='pause')state={...state,opted_in:false,progress:null}
 }
 return JSON.parse(JSON.stringify(state))
})})
afterEach(cleanup)
const renderPage=()=>render(<MemoryRouter><MiniGames/></MemoryRouter>)
it('joins voluntarily, uses authoritative purchase response, and pauses without spending real money',async()=>{
 renderPage()
 fireEvent.click(await screen.findByRole('button',{name:'Start my journey'}))
 await screen.findByText('100')
 fireEvent.click(screen.getByRole('button',{name:'Decorate plot 2'}))
 fireEvent.click(screen.getByRole('dialog').querySelector('button'))
 await screen.findByText('65')
 expect(mock.api).toHaveBeenCalledWith('/api/explore/action',expect.objectContaining({method:'POST',body:'{"revision":1,"action":"buy_place","slot":1,"item":"bench"}'}))
 fireEvent.click(screen.getByRole('button',{name:'Manage participation'}))
 fireEvent.click(screen.getByRole('button',{name:'Pause Mini games'}))
 await screen.findByRole('button',{name:'Start my journey'})
})
it('shows unavailable instead of silently hiding or allowing disabled features',async()=>{
 state={...joined(),flags:{mini_games:false,island:true,rewards:true,achievements:true},progress:null}
 renderPage()
 await screen.findByText(/Temporarily unavailable/)
 expect(screen.getByRole('button',{name:'Decorate plot 2'})).toBeDisabled()
 expect(screen.getAllByText('Unavailable')).toHaveLength(3)
 expect(screen.queryByRole('button',{name:'Start my journey'})).not.toBeInTheDocument()
 state={...joined(),flags:{mini_games:true,island:false,rewards:true,achievements:false}}
 fireEvent.click(screen.getByRole('button',{name:'Refresh mini games'}))
 await waitFor(()=>expect(screen.getByText(/Savings Island is unavailable/)).toBeVisible())
 fireEvent.click(screen.getByRole('button',{name:'Achievements',exact:true}))
 expect(screen.getByText('Achievements are unavailable.')).toBeVisible()
})

it('shows only server-allowed challenges and submits choices against the saved revision',async()=>{
  state={
    ...joined(), flags:{...joined().flags,life_path:true,price_guess:false,island:false},
    games:{prefs:{life:true,guess:true,island:true},earned:{},reduce:true},
  }
  renderPage()
  fireEvent.click(await screen.findByRole('button',{name:/Start story/}))
  expect(screen.queryByText('Price Guess')).toBeNull()
  expect(screen.queryByText('Savings Island')).toBeNull()
  fireEvent.click(screen.getByRole('button',{name:/Begin month 1/}))
  await waitFor(()=>expect(mock.api).toHaveBeenCalledWith('/api/explore/action',expect.anything()))
  expect(JSON.parse(mock.api.mock.calls.find(([url])=>url==='/api/explore/action')[1].body)).toEqual({
    action:'game',revision:1,move:{kind:'start',job:0,goal:0},
  })
})
