const districts = [
  {name:'Ocean Drive',freq:'88.3',file:'drive',section:'Bank Inbox',action:'Review bank alerts',notes:[220,261.63,329.63,392]},
  {name:'Little Havana',freq:'94.7',file:'havana',section:'Transactions',action:'Review transactions',notes:[196,246.94,293.66,369.99]},
  {name:'Biscayne Bay',freq:'101.9',file:'bay',section:'Debt reminders',action:'Review debt reminders',notes:[174.61,220,261.63,329.63]}
];
const account = document.documentElement.dataset.account;
const $ = id => document.getElementById(id);
const key = 'budgetly.afterhours.v1.' + account;
const origin = new URL(document.baseURI).origin;
const defaults = districts.map(d => ['Welcome to '+d.name+'.',d.action+'.','All caught up. Enjoy the music.']);
const labels = ['Welcome','Something to review','All caught up'];
const clone = value => JSON.parse(JSON.stringify(value));
const maxAudioBytes = 50 * 1024 * 1024;
let stored = {};
try { stored = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch { /* Device storage can be unavailable. */ }
const state = {
  messages: stored.messages && typeof stored.messages === 'object' ? stored.messages : {},
  tracks: stored.tracks && typeof stored.tracks === 'object' ? stored.tracks : {},
  globalTrack: typeof stored.globalTrack === 'string' ? stored.globalTrack : '',
  mode: stored.mode === 'station' ? 'station' : 'continuous',
  motion: stored.motion !== false,
  volume: Number.isFinite(stored.volume) ? Math.max(0,Math.min(100,stored.volume)) : 60
};
let counts = [null,null,null], systemMotion = true, index = 0, editing = 0;
let playing = false, loading = false, engine = null, current = null, currentKey = null, timer, beat = 0, generation = 0, synthIndex = 0, synthVolume = 60;
let previewing = false, uploadGeneration = 0, editorGeneration = 0, drafts = {}, library = [], database;
const pendingPlayers = new Set();
const retired = new Set();
const nav = document.querySelector('.channels');
let previousFocus;

function messages(i) {
  const custom = state.messages[i];
  return defaults[i].map((value,j) => typeof custom?.[j] === 'string' && custom[j].trim() ? custom[j] : value);
}
const chosenTrack = (i,prefs=state) => prefs.mode === 'continuous' ? prefs.globalTrack : prefs.tracks[i] || '';
function savePreferences(next) {
  localStorage.setItem(key, JSON.stringify(next));
  Object.assign(state,next);
}
function showDialog(dialog) {
  if (dialog.hasAttribute('open')) return;
  previousFocus = document.activeElement;
  if (typeof dialog.showModal === 'function') {
    try { dialog.showModal(); } catch { /* Older WebViews can expose an incomplete dialog API. */ }
  }
  if (!dialog.hasAttribute('open')) {
    dialog.setAttribute('open','');
    dialog.setAttribute('aria-modal','true');
    dialog.classList.add('fallback-dialog');
    $('city').inert = true;
    $('city').setAttribute('aria-hidden','true');
    $('city').classList.add('dialog-inactive');
  }
  dialog.querySelector('button,select,input')?.focus();
}
function closeDialog(dialog) {
  if (!dialog.hasAttribute('open')) return;
  if (typeof dialog.close === 'function' && !dialog.classList.contains('fallback-dialog')) dialog.close();
  else { dialog.removeAttribute('open'); dialog.dispatchEvent(new Event('close')); }
}
function restoreFocus() {
  document.querySelectorAll('.fallback-dialog').forEach(dialog=>dialog.classList.remove('fallback-dialog'));
  $('city').inert = false;
  $('city').removeAttribute('aria-hidden');
  $('city').classList.remove('dialog-inactive');
  previousFocus?.focus();
}
function cancelDialog(dialog) {
  dialog.addEventListener('close',restoreFocus);
}
cancelDialog($('customize'));
cancelDialog($('stationInfo'));
document.addEventListener('keydown',event=>{
  const dialog = document.querySelector('dialog[open]');
  if(!dialog)return;
  if(event.key==='Escape'){event.preventDefault();closeDialog(dialog);}
  if(event.key==='Tab' && dialog.classList.contains('fallback-dialog')){
    const items=[...dialog.querySelectorAll('button:not(:disabled), select:not(:disabled), input:not(:disabled), summary')].filter(item=>item.offsetParent);
    if(!items.length)return;
    const last=items[items.length-1];
    if(event.shiftKey&&document.activeElement===items[0]){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();items[0].focus();}
  }
});

function openDatabase() {
  if (!database) database = new Promise((resolve,reject)=>{
    try {
      const req=indexedDB.open('budgetly-afterhours-local-audio-'+account,1);
      req.onupgradeneeded=()=>req.result.createObjectStore('tracks',{keyPath:'id'});
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
      req.onblocked=()=>reject(Error('Audio storage is busy.'));
    } catch(error){ reject(error); }
  }).catch(error=>{database=null;throw error;});
  return database;
}
async function access(mode,operation) {
  const db=await openDatabase();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('tracks',mode);
    const request=operation(tx.objectStore('tracks'));
    tx.oncomplete=()=>resolve(request.result);
    tx.onabort=()=>reject(tx.error);
    tx.onerror=()=>reject(tx.error);
  });
}
async function readLibrary(){
  const db=await openDatabase();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('tracks','readonly'),result=[];
    const cursor=tx.objectStore('tracks').openCursor();
    cursor.onsuccess=()=>{
      const row=cursor.result;
      if(!row)return;
      const {id,name,file,hash}=row.value;
      if(file) result.push({id,name,hash,size:file.size,lastModified:file.lastModified,type:file.type});
      row.continue();
    };
    tx.oncomplete=()=>resolve(result);
    tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);
  });
}

districts.forEach((district,i)=>{
  const button=document.createElement('button');
  button.className='channel';button.style.setProperty('--img','url('+district.file+'.webp)');
  button.onclick=()=>{index=i;draw();if(playing||loading)void tune(i);};
  nav.append(button);
});
function draw(){
  const district=districts[index],text=messages(index);
  document.body.classList.toggle('still',!state.motion||!systemMotion);
  document.querySelectorAll('.art').forEach((art,i)=>art.classList.toggle('live',index===i));
  [...nav.children].forEach((button,i)=>{
    const item=districts[i];
    button.innerHTML='<small>'+item.freq+' FM '+(counts[i]===0?'✓':'')+'</small><b>'+item.name+'</b>';
    button.setAttribute('aria-pressed',String(i===index));
  });
  $('station').textContent='After Hours FM · '+district.freq;
  $('infoFrequency').textContent=district.freq+' FM · '+district.name;
  $('title').innerHTML=district.name.split(' ').join('<br><em>')+'</em>';
  $('welcome').textContent=text[0];$('desc').textContent=text[counts[index]===0?2:1];
  $('action').textContent=counts[index]===0?'Revisit '+district.section:district.action;
  $('count').textContent=counts[index]===null?'':counts[index]===0?'All caught up':typeof counts[index]==='number'?counts[index]+' to review':'Review expenses';
  $('infoCount').textContent=$('count').textContent;
  $('radio').textContent=loading?'Cancel':playing?'Pause':'Play';
  $('radio').setAttribute('aria-label',loading?'Cancel loading audio':playing?'Pause radio':'Play radio');
  const track=chosenTrack(index);
  const name=track?(library.find(item=>item.id===track)?.name||'Saved device track'):'Built-in radio · '+district.freq+' FM';
  $('nowPlaying').textContent=name;$('nowPlaying').title=name;
  $('playerVolume').value=state.volume;$('playerVolumeLabel').textContent=state.volume+'%';
}
function dispose(player){
  if(!player)return;
  player.pause();
  if(player.src.startsWith('blob:'))URL.revokeObjectURL(player.src);
  player.removeAttribute('src');player.load();
  pendingPlayers.delete(player);retired.delete(player);
}
function closeEngine(){
  clearInterval(timer);
  if(engine){const old=engine;engine=null;void old.close().catch(()=>{});}
}
function stop(){
  generation++;closeEngine();
  dispose(current);current=null;
  for(const player of pendingPlayers)dispose(player);
  for(const player of retired)dispose(player);
  loading=false;playing=false;currentKey=null;draw();
}
function synthBeat(){
  if(!engine)return;
  const notes=districts[synthIndex].notes,t=engine.currentTime,pattern=[0,1,2,1,3,2,1,2];
  function voice(hz,vol,len){
    const osc=engine.createOscillator(),gain=engine.createGain();
    osc.type='sine';osc.frequency.value=hz;osc.connect(gain);gain.connect(engine.destination);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.0001,vol*synthVolume/100),t+.07);
    gain.gain.exponentialRampToValueAtTime(.0001,t+len);osc.start(t);osc.stop(t+len+.02);
    osc.onended=()=>{osc.disconnect();gain.disconnect();};
  }
  voice(notes[pattern[beat%8]],.075,.6);
  if(beat%4===0)voice(notes[0]/2,.085,1);
  if(counts.every(n=>n===0)&&beat%2===1)voice(notes[(beat+1)%4]*2,.035,.45);
  beat++;
}
function playbackError(message){
  $('status').textContent=message;
  $('playbackError').textContent=message;
  $('playbackError').hidden=$('customize').hasAttribute('open');
}
async function tune(i,id=chosenTrack(i),volume=state.volume){
  $('playbackError').hidden=true;
  const destination=id||'synth-'+i;
  if(playing&&currentKey===destination&&!loading){
    if(current)current.volume=volume/100;
    synthVolume=volume;return;
  }
  const token=++generation;
  for(const player of pendingPlayers)dispose(player);
  for(const player of retired)dispose(player);
  loading=true;draw();
  let next=null;
  try {
    if(id){
      const data=await access('readonly',store=>store.get(id));
      if(token!==generation)return;
      if(!data)throw Error('The saved track is missing. Choose another track.');
      next=new Audio(URL.createObjectURL(data.file));pendingPlayers.add(next);
      next.loop=true;next.volume=0;
      await next.play();
      if(token!==generation){dispose(next);return;}
      pendingPlayers.delete(next);
    }
    closeEngine();
    const old=current;
    current=next;if(old)retired.add(old);
    if(!next){
      const AudioEngine=window.AudioContext||window.webkitAudioContext;
      if(!AudioEngine)throw Error('Audio playback is unavailable.');
      const newEngine=new AudioEngine();engine=newEngine;
      await newEngine.resume();
      if(token!==generation){void newEngine.close().catch(()=>{});return;}
      synthIndex=i;synthVolume=volume;beat=0;synthBeat();timer=setInterval(synthBeat,430);
    }
    const started=performance.now(),oldVolume=old?.volume||0;
    function fade(now){
      if(token!==generation){if(old&&retired.has(old))dispose(old);return;}
      const factor=Math.min(1,(now-started)/350);
      if(next)next.volume=factor*volume/100;
      if(old)old.volume=oldVolume*(1-factor);
      if(factor<1)requestAnimationFrame(fade);else dispose(old);
    }
    if(next||old)requestAnimationFrame(fade);
    currentKey=destination;playing=true;loading=false;draw();
  }catch(error){
    if(next&&pendingPlayers.has(next))dispose(next);
    if(token!==generation)return;
    stop();playbackError(error.message==='The saved track is missing. Choose another track.'?error.message:'Playback unavailable. Choose a playable audio file or built-in radio.');
  }
}
$('stationHelp').onclick=()=>showDialog($('stationInfo'));
$('closeInfo').onclick=()=>closeDialog($('stationInfo'));
$('radio').onclick=()=>playing||loading?stop():void tune(index);
$('leave').onclick=()=>{stop();parent.postMessage({kind:'budgetly-station',destination:'more'},origin);};
$('action').onclick=()=>{stop();parent.postMessage({kind:'budgetly-station',destination:index},origin);};
$('playerVolume').oninput=()=>{
  const volume=Number($('playerVolume').value);
  state.volume=volume;synthVolume=volume;if(current)current.volume=volume/100;
  $('playerVolumeLabel').textContent=volume+'%';
};
$('playerVolume').onchange=()=>{try{savePreferences(state);}catch{playbackError('Volume could not be saved on this device.');}};
window.addEventListener('message',event=>{
  if(event.source===parent&&event.origin===origin&&event.data?.kind==='budgetly-station-state'){
    counts=event.data.counts;systemMotion=event.data.motion;draw();
  }
});
function loadFields(){
  $('districtPicker').value=editing;
  $('fields').replaceChildren();
  labels.forEach((label,i)=>{
    const row=document.createElement('label'),line=document.createElement('span'),input=document.createElement('input'),reset=document.createElement('button');
    line.className='field';input.type='text';input.maxLength=140;
    input.value=drafts.messages[editing][i];input.setAttribute('aria-label',label);
    input.oninput=()=>drafts.messages[editing][i]=input.value;
    reset.textContent='Restore original';reset.type='button';reset.onclick=event=>{event.preventDefault();input.value=defaults[editing][i];input.oninput();};
    line.append(label,reset);row.append(line,input);$('fields').append(row);
  });
  const selected=chosenTrack(editing,drafts);
  $('track').replaceChildren(new Option('Built-in station music',''),...library.map(track=>new Option(track.name,track.id)));
  if(selected&&!library.some(track=>track.id===selected))$('track').add(new Option('Saved track unavailable',selected));
  $('track').value=selected;
  $('track').title=$('track').selectedOptions[0]?.textContent||'';
}
async function openEditor(){
  if($('customize').hasAttribute('open'))return;
  stop();editing=index;drafts=clone(state);
  districts.forEach((_,i)=>drafts.messages[i]=[...messages(i)]);
  $('mode').value=drafts.mode;$('motion').checked=drafts.motion;$('volume').value=drafts.volume;
  $('previewCard').hidden=true;$('status').textContent='';
  $('districtPicker').replaceChildren(...districts.map((district,i)=>new Option(district.name,i)));
  loadFields();showDialog($('customize'));
  const token=++editorGeneration;
  $('save').disabled=true;
  try {
    const found=await readLibrary();
    if(token!==editorGeneration)return;
    library=found;loadFields();
  }catch{if(token===editorGeneration)$('status').textContent='Audio storage unavailable on this device.';}
  finally{if(token===editorGeneration)$('save').disabled=false;}
}
$('custom').onclick=openEditor;$('chooseAudio').onclick=openEditor;
function endPreview(){if(previewing){stop();previewing=false;}$('previewCard').hidden=true;}
$('districtPicker').onchange=()=>{endPreview();editing=+$('districtPicker').value;loadFields();};
$('mode').onchange=()=>{
  endPreview();const selected=$('track').value;drafts.mode=$('mode').value;
  if(drafts.mode==='continuous')drafts.globalTrack=selected;else drafts.tracks[editing]=selected;
  loadFields();
};
$('track').onchange=()=>{
  endPreview();
  if(drafts.mode==='continuous')drafts.globalTrack=$('track').value;else drafts.tracks[editing]=$('track').value;
  $('track').title=$('track').selectedOptions[0]?.textContent||'';
};
$('upload').onchange=async()=>{
  const file=$('upload').files[0];
  if(!file)return;
  if(file.size>maxAudioBytes||file.size===0){$('status').textContent='Choose an audio file up to 50 MB.';$('upload').value='';return;}
  const token=++uploadGeneration;
  $('status').textContent='Checking audio…';$('save').disabled=true;
  const test=new Audio(),url=URL.createObjectURL(file);
  let timeout;
  try{
    await new Promise((resolve,reject)=>{
      timeout=setTimeout(()=>reject(Error('Audio could not be read.')),12000);
      test.oncanplay=resolve;test.onerror=reject;test.preload='auto';test.src=url;
    });
    if(token!==uploadGeneration)return;
    let hash;
    if(window.crypto?.subtle){
      const digest=await window.crypto.subtle.digest('SHA-256',await file.arrayBuffer());
      hash=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
    }
    if(token!==uploadGeneration)return;
    const duplicate=library.find(item=>hash&&item.hash?item.hash===hash:item.name===file.name&&item.size===file.size&&item.lastModified===file.lastModified);
    const id=duplicate?.id || (window.crypto?.randomUUID?.() || Array.from(window.crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')).join(''));
    if(!duplicate){
      await access('readwrite',store=>store.put({id,name:file.name,file,hash}));
      if(token!==uploadGeneration)return;
      library.push({id,name:file.name,size:file.size,lastModified:file.lastModified,type:file.type,hash});
    }
    loadFields();$('track').value=id;$('track').onchange();
    $('status').textContent=duplicate?'This track is already on your device.':'Added to this device. Preview or save your choice.';
  }catch{if(token===uploadGeneration)$('status').textContent='Could not play or store this file. Try a playable MP3 or WAV.';}
  finally{
    clearTimeout(timeout);test.oncanplay=null;test.onerror=null;test.removeAttribute('src');test.load();URL.revokeObjectURL(url);
    if(token===uploadGeneration){$('save').disabled=false;$('upload').value='';}
  }
};
$('preview').onclick=()=>{
  const card=$('previewCard');card.hidden=false;card.style.backgroundImage='linear-gradient(#16092088,#160920bb),url('+districts[editing].file+'.webp)';
  card.replaceChildren();
  for(const i of [0,counts[editing]===0?2:1]){
    const p=document.createElement('p');p.textContent=drafts.messages[editing][i]||defaults[editing][i];card.append(p);
  }
  previewing=true;void tune(editing,$('track').value,+$('volume').value);
};
$('save').onclick=()=>{
  Object.keys(drafts.messages).forEach(i=>{drafts.messages[i]=drafts.messages[i].map((value,j)=>value.trim()||defaults[i][j]);});
  const updated={...state,messages:drafts.messages,tracks:drafts.tracks,globalTrack:drafts.globalTrack,mode:drafts.mode,volume:+$('volume').value,motion:$('motion').checked};
  try{savePreferences(updated);}catch{$('status').textContent='Could not save on this device. Your changes are still here.';return;}
  index=editing;closeDialog($('customize'));draw();
};
$('cancel').onclick=()=>closeDialog($('customize'));
$('customize').onclose=()=>{editorGeneration++;uploadGeneration++;$('save').disabled=false;$('upload').value='';endPreview();};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
window.addEventListener('pagehide',stop);
draw();
void readLibrary().then(found=>{library=found;draw();}).catch(()=>{});
