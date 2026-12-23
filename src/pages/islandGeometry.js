// One orthographic camera, palette and lighting model for every decoration.
// All artwork is original procedural canvas art; no emoji or mismatched sprite packs.
const paint = (c, color, points) => {
  c.fillStyle = color; c.beginPath()
  points.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y))
  c.closePath(); c.fill()
}
const ellipse = (c,x,y,rx,ry,color) => { c.fillStyle=color; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fill() }
const curved=(c, color, width, start, control, end)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(...start);c.quadraticCurveTo(...control,...end);c.stroke()}
const line=(c, points, color, width=2)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
const diamond=(c,x,y,w,h,color)=>paint(c,color,[[x,y-h],[x+w,y],[x,y+h],[x-w,y]])
const box=(c,x,y,w,d,h,top,left,right)=>{
 const a=[x,y-d],b=[x+w,y],e=[x,y+d],f=[x-w,y]
 paint(c,left,[f,e,[e[0],e[1]-h],[f[0],f[1]-h]])
 paint(c,right,[e,b,[b[0],b[1]-h],[e[0],e[1]-h]])
 paint(c,top,[[a[0],a[1]-h],[b[0],b[1]-h],[e[0],e[1]-h],[f[0],f[1]-h]])
}
const palette={sand:'#f5cf90',sandSide:'#c68d5a',grass:'#92c68c',grassDark:'#538d70',shade:'#356b59',pink:'#e7847c',cream:'#fce4bc',wood:'#976452',roof:'#cc6d63',leaf:'#418d70',lightLeaf:'#76ba85',sea:'#60b5b5'}
export const plotPoints=Array.from({length:9},(_,i)=>{const r=Math.floor(i/3),k=i%3;return [450+(k-r)*105,246+(r+k)*48]})
export function drawDecoration(c,item,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s)
 ellipse(c,6,7,30,13,'rgba(37,81,69,.24)')
 const p=palette
 if(item==='palm'){
  line(c,[[0,3],[-4,-19],[2,-45],[7,-76]],p.wood,8)
  line(c,[[0,-1],[-4,-19],[2,-45],[7,-76]],'#c68e63',3)
  for(const [a,b,d,e] of [[-36,-88,-54,-61], [32,-104,49,-79],[-22,-109,-43,-90],[35,-71,50,-41],[-29,-68,-47,-44],[10,-114,26,-92]]){
   c.fillStyle=p.leaf;c.beginPath();c.moveTo(7,-78);c.quadraticCurveTo(a,b,d,e);c.quadraticCurveTo(a*.72,b+16,7,-78);c.fill()
   curved(c,p.lightLeaf,1.5,[7,-78],[a,b],[d,e])
   for(let i=1;i<=3;i++){const t=i/5,xx=7+(d-7)*t,yy=-78+(e+78)*t;line(c,[[xx,yy],[xx+(d>0?-5:5),yy+4]],'#5d9e78',1)}
  }
  ellipse(c,7,-75,7,6,'#b78050')
 } else if(item==='flowers'){
  diamond(c,0,1,32,15,p.grassDark);diamond(c,0,-3,30,13,'#597f64')
  ;[[-16,-3],[-3,-12],[13,-4],[1,5]].forEach(([a,b],i)=>{
    line(c,[[a,b+4],[a,b-11]],p.shade,3);ellipse(c,a-5,b-3,6,3,p.lightLeaf)
    for(let j=0;j<5;j++)ellipse(c,a+Math.cos(j*1.257)*5,b-13+Math.sin(j*1.257)*4,4,3,i%2?'#f5b278':p.pink)
    ellipse(c,a,b-13,2.5,2.5,p.cream)
  })
 } else if(item==='bench'){
  box(c,0,0,24,10,6,'#ba8e65','#7d554a','#895946')
  line(c,[[-20,-3],[-20,-18],[18,-3],[18,11]],p.shade,4)
  box(c,0,-11,25,10,5,p.cream,'#b67f5c','#d49b6b')
  paint(c,p.wood,[[-25,-29],[12,-12],[12,-2],[-25,-19]])
  paint(c,'#eab783',[[-25,-31],[12,-14],[12,-7],[-25,-24]])
 } else if(item==='lantern'){
  box(c,0,1,11,5,5,p.cream,p.wood,'#b38660')
  line(c,[[0,-5],[0,-48]],p.shade,5)
  box(c,0,-48,11,6,17,'#e6b66e','#f9d49b','#ffe9bc')
  diamond(c,0,-67,15,8,p.roof);ellipse(c,0,-68,3,2,p.cream)
 } else if(item==='cottage'||item==='gazebo'){
  box(c,0,2,36,19,7,p.cream,p.wood,p.sandSide)
  if(item==='cottage'){
   box(c,0,-5,30,17,33,'#fff0cc','#f0ce9e','#e2b58b')
   paint(c,'#4a827f',[[8,-5],[19,-11],[19,-28],[8,-22]])
   paint(c,'#708e86',[[-22,-29],[-9,-23],[-9,-12],[-22,-18]])
  } else for(const [px,py] of [[-24,-10],[24,-10],[0,9],[0,-25]])line(c,[[px,py-5],[px,py-39]],p.wood,5)
  paint(c,p.roof,[[-40,-36],[0,-57],[39,-36],[0,-12]])
  paint(c,'#ac5a59',[[0,-74],[39,-36],[0,-12],[0,-42]])
  paint(c,'#f0aa87',[[-40,-36],[0,-74],[0,-42],[0,-12]])
  line(c,[[-42,-35],[0,-12],[40,-35]],'#f1c19e',3)
 } else if(item==='fountain'){
  ellipse(c,0,0,31,15,p.wood);ellipse(c,0,-5,31,14,p.cream);ellipse(c,0,-6,24,10,'#62aba9')
  box(c,0,-6,6,4,20,p.cream,'#c79c79','#dab88e')
  ellipse(c,0,-26,15,7,p.cream);ellipse(c,0,-29,11,4,'#70bdbc')
  line(c,[[0,-30],[0,-43]],'#e3f8eb',3)
  line(c,[[-2,-40],[-8,-36],[-11,-30]],'#d5f4ef',2)
  line(c,[[2,-40],[8,-36],[11,-30]],'#d5f4ef',2)
 } else if(item==='lighthouse'){
  box(c,0,0,17,9,7,p.cream,p.wood,'#ba8f68')
  paint(c,'#f7dfb7',[[-13,-6],[-8,-73],[8,-73],[14,-6],[0,2]])
  paint(c,'#d7b28e',[[0,2],[14,-6],[8,-73],[0,-69]])
  paint(c,p.roof,[[-10,-48],[10,-48],[12,-28],[-12,-28]])
  box(c,0,-73,13,7,12,'#ffdb9a','#6b9c91','#467971')
  diamond(c,0,-86,17,8,p.roof);paint(c,'#e38974',[[-17,-86],[0,-102],[17,-86],[0,-78]])
 } else if(item==='festival'){
  box(c,0,0,29,15,5,p.cream,p.wood,p.sandSide)
  line(c,[[-25,-4],[-25,-53]],p.wood,5)
  line(c,[[25,-4],[25,-53]],p.wood,5)
  curved(c,p.shade,2,[-25,-53],[0,-31],[25,-53])
  for(const [x,y] of [[-17,-47],[0,-42],[17,-47]]){
   box(c,x,y+8,6,4,10,'#ffe4a4','#dfab67','#f3cc83')
   diamond(c,x,y-2,7,4,p.roof)
  }
 } else if(item==='study'){
  box(c,0,0,28,16,5,p.cream,p.wood,p.sandSide)
  box(c,-2,-5,24,12,14,'#c28b60','#a97755','#e0ad7c')
  box(c,0,-20,12,8,4,'#fce4bc','#b97d65','#e3ba88')
  line(c,[[0,-25],[0,-19]],p.roof,2)
  box(c,18,-5,8,6,16,'#a5c68e','#648c70','#82a878')
 }
 c.restore()
}
function drawGuide(c,x,y){
 // A small, stationary turtle guide, drawn in the same camera and scale.
 ellipse(c,x+2,y+4,26,12,'rgba(37,81,69,.23)')
 ellipse(c,x-14,y+3,8,5,'#629b76');ellipse(c,x+13,y+7,9,5,'#629b76')
 ellipse(c,x-17,y-9,7,5,'#7fb68a');ellipse(c,x+12,y-10,8,5,'#7fb68a')
 ellipse(c,x,y-8,23,16,'#497d6a');ellipse(c,x-1,y-13,20,13,'#79ac79')
 diamond(c,x-1,y-15,11,6,'#b0c98c');line(c,[[x-11,y-16],[x-1,y-8],[x+10,y-16]],'#5c9471',2)
 ellipse(c,x+23,y-5,9,8,'#8cbd88');ellipse(c,x+27,y-7,1.9,2.2,'#284d49')
}
export function drawIsland(c,placements){
 const sea=c.createLinearGradient(0,0,900,550);sea.addColorStop(0,'#315d80');sea.addColorStop(.45,'#65a9ad');sea.addColorStop(1,'#add7c2')
 c.fillStyle=sea;c.fillRect(0,0,900,560)
 const glow=c.createRadialGradient(500,75,10,500,75,530);glow.addColorStop(0,'rgba(255,234,181,.32)');glow.addColorStop(1,'rgba(255,234,181,0)');c.fillStyle=glow;c.fillRect(0,0,900,560)
 const coast=(y,fill,scale=1)=>{
   c.save();c.translate(450,y);c.scale(scale,scale);c.fillStyle=fill;c.beginPath()
   c.moveTo(-343,4);c.bezierCurveTo(-344,-66,-257,-131,-118,-145);c.bezierCurveTo(0,-177,120,-144,237,-105)
   c.bezierCurveTo(348,-67,365,6,320,63);c.bezierCurveTo(276,114,158,148,50,158)
   c.bezierCurveTo(-76,170,-196,146,-272,102);c.bezierCurveTo(-327,70,-347,40,-343,4);c.closePath();c.fill();c.restore()
 }
 // Small curved ripples and a bright shallow-water shelf.
 for(let i=0;i<62;i++){const x=(i*149+17)%900,y=(i*79+27)%560,w=12+(i%5)*9;curved(c,'rgba(241,255,238,.20)',1.5,[x,y],[x+w*.5,y-4],[x+w,y])}
 coast(328,'rgba(216,246,220,.23)',1.11);coast(321,'rgba(224,246,223,.40)',1.055)
 coast(315,'#b27d57');coast(305,'#d5a36c');const sand=c.createLinearGradient(0,140,0,480);sand.addColorStop(0,'#ffe1a3');sand.addColorStop(1,'#e6b17e');coast(297,sand)
 // Hand-shaped inner garden, softly lit from the upper left.
 coast(283,'#678e70',.80)
 const grass=c.createLinearGradient(0,170,0,430);grass.addColorStop(0,'#b1d398');grass.addColorStop(1,'#7caf83');coast(278,grass,.78)
 for(let i=0;i<72;i++){
   const a=i*2.39996,r=.58+((i*19)%13)/35,x=450+Math.cos(a)*280*r,y=280+Math.sin(a)*123*r
   if(plotPoints.some(([px,py])=>Math.abs(x-px)<44&&Math.abs(y-py)<25))continue
   const h=3+i%4;line(c,[[x-3,y-h],[x,y],[x+4,y-h]],'rgba(75,124,89,.36)',1.5)
 }
 // Sand accents follow the shoreline, with no decorations blocking interactive plots.
 for(let i=0;i<34;i++){const a=i*2.4,x=450+Math.cos(a)*320,y=297+Math.sin(a)*143;ellipse(c,x,y,1.4+i%3,0.9+i%2,'rgba(176,131,87,.30)')}
 curved(c,'#d5ad7d',20,[300,365],[450,490],[600,365]);curved(c,'#f0ce99',15,[300,362],[450,475],[600,362])
 plotPoints.forEach(([x,y])=>{diamond(c,x,y,41,20,'#639b76');diamond(c,x,y-2,38,17,'#afd1a0');line(c,[[x-37,y-2],[x,y-19],[x+37,y-2]],'rgba(237,250,209,.37)',1.4)})
 Object.entries(placements).filter(([i])=>plotPoints[+i]).sort(([a],[b])=>plotPoints[+a][1]-plotPoints[+b][1]).forEach(([i,item])=>{
   const [x,y]=plotPoints[+i];drawDecoration(c,item,x,y,.88)
 })
 drawGuide(c,158,330)
 // A small dock, viewed in the same projection as the island.
 box(c,755,353,48,13,5,'#d7a570','#906952','#ad805e')
 for(let i=0;i<4;i++)line(c,[[720+i*18,341+i*3],[720+i*18,362+i*3]],'#946c55',2)
}
