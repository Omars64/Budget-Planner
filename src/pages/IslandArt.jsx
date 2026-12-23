import { useEffect, useRef, useState } from 'react'
import { drawDecoration, drawIsland, plotPoints } from './islandGeometry.js'

export function Decoration({item}) {
  const canvas=useRef(null)
  useEffect(()=>{
    let c
    try {c=canvas.current?.getContext('2d')} catch {return}
    if(c){c.clearRect(0,0,140,140);drawDecoration(c,item,70,112,.98)}
  },[item])
  return <canvas ref={canvas} width={140} height={140} className="island-decoration" aria-hidden="true"/>
}
export default function IslandArt({placements={}, catalog={}, onPlot}) {
  const canvas=useRef(null)
  const [canvasAvailable,setCanvasAvailable]=useState(true)
  useEffect(()=>{
    try {const c=canvas.current?.getContext('2d');if(c)drawIsland(c,placements);else setCanvasAvailable(false)}
    catch {setCanvasAvailable(false)}
  },[placements])
  return <><div className="island-art" hidden={!canvasAvailable}>
    <canvas ref={canvas} width="900" height="560" aria-hidden="true"/>
    {onPlot && plotPoints.map(([x,y],index)=><button key={index} type="button" className={'island-plot '+(placements[index]?'occupied':'')} style={{left:x/9+'%',top:y/5.6+'%'}} aria-label={placements[index]?`Edit ${catalog[placements[index]]?.name || 'decoration'} on plot ${index+1}`:`Decorate plot ${index+1}`} title={placements[index]?catalog[placements[index]]?.name:'Add decoration'} onClick={()=>onPlot(index)}>{placements[index]?'':'+'}</button>)}
  </div>
    {!canvasAvailable&&<p className="island-fallback">Your island layout</p>}
    {onPlot&&<div className={'island-plot-list'+(!canvasAvailable?' canvas-unavailable':'')} aria-label="Choose an island plot">
      {plotPoints.map((_,index)=><button key={index} type="button" className="button ghost small" onClick={()=>onPlot(index)}>{index+1} · {catalog[placements[index]]?.name||'Empty'}</button>)}
    </div>}
  </>
}
