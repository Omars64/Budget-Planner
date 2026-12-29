const noop=()=>{}
const session={user:{id:'tutorial-sample',username:'Sam',role:'user'},settings:{currency:'KWD',support_popup_enabled:false,logo_style:'current'},appearance:{},spaceKey:'personal',activeSpace:null,spaces:[],bankInboxCount:0,isGuest:false,iconPalette:'aubergine',refresh:noop,reloadDebtSpaces:noop,notify:noop,confirm:async()=>false,lock:()=>window.dispatchEvent(new Event('p3:settings'))}
export function useApp(){return session}
