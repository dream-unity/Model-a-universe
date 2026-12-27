// Cross-domain comparison samples, not definitions of the worked mechanisms.
// Each projection calls a real development model. None participates in play.
import {pearlDepth,room,buds,voice,weight,sameOrganism} from './fixtures.mjs'
const grid=t=>Math.abs(t)
export const reserved=[
  {id:'example-1',history:false,premise:'Removal of a completely empty shared plane.',
    rule:(x,y,z)=>[pearlDepth([Math.min(3,x+2),Math.min(3,y+2),Number(z>0)])===2]},
  {id:'example-2',history:false,premise:'A single transverse passage makes a common interior.',
    rule:(x,y,z)=>[room([1.22*x+.006,.91*y+.003,.741*z+.002])]},
  {id:'example-3',history:true,premise:'Memory belongs to membership regions even after they are emptied.',
    rule:(x,y,z,h)=>{
      const moves=[[Math.abs(x)],[0,4],[3,5],[2,Math.abs(y)>1?7:6]]
      if(h!==0)moves.push([h>0?1:2])
      return [buds(moves)[Math.abs(z)]==='r']
    }},
  {id:'example-4',history:false,premise:'Handed volume assigns silence to one of two mouths.',
    rule:(x,y,z)=>[voice([0,0,0],[2,0,0],[0,3,0],[x,y,z+.5])==='A']},
  {id:'example-5',history:true,premise:'Weights are frequencies across surviving exact covers.',
    rule:(x,y,z,h)=>[weight([[grid(x),grid(y),grid(z)]],[h+1,1,2])>1/3]},
  {id:'example-6',history:true,premise:'Identity is indistinguishability for every future aperture word.',
    rule:(x,y,z,h)=>[sameOrganism('A0','B0',[[h>0?'A3':'B3','wide',[3+x,y,z]]])]}
]
