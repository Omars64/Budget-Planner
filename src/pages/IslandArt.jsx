import { useEffect, useRef } from 'react'
import { drawDecoration, drawIsland, plotPoints } from './islandGeometry.js'

export function Decoration({item}) {
  const canvas=useRef(null)
  useEffect(()=>{
    const c=canvas.current?.getContext('2d')
    if(c){c.clearRect(0,0,140,140);drawDecoration(c,item,70,112,.98)}
  },[item])
  return <canvas ref={canvas} width={140} height={140} className="island-decoration" aria-hidden="true"/>
}
export default function IslandArt({placements={}, catalog={}, onPlot}) {
  const canvas=useRef(null)
  useEffect(()=>{const c=canvas.current?.getContext('2d');if(c)drawIsland(c,placements)},[placements])
  return <div className="island-art">
    <canvas ref={canvas} width="900" height="560" aria-hidden="true"/>
    {onPlot && plotPoints.map(([x,y],index)=><button key={index} type="button" className={'island-plot '+(placements[index]?'occupied':'')} style={{left:x/9+'%',top:y/5.6+'%'}} aria-label={placements[index]?`Edit ${catalog[placements[index]]?.name || 'decoration'} on plot ${index+1}`:`Decorate plot ${index+1}`} title={placements[index]?catalog[placements[index]]?.name:'Add decoration'} onClick={()=>onPlot(index)}>{placements[index]?'':'+'}</button>)}
  </div>
}
