// Replay-only snapshots of earlier local review builds. The originals
// can finish a saved investigation, but can never be drawn afresh.
import {catalog} from './catalog.mjs'
const {abs:A,min:m,max:M,sign:S}=Math
export const editions=[
Object.freeze({retired:true,"id":"u01","level":1,"version":1,"demand":"absence","kind":0,"sense":"sight","history":false,"shield":false,"opening":[1,1,0,0],"forecast":[[2,1,-2,0],[2,0,-2,0]],"goal":{"from":[-2,1,2,0],"axis":0,"target":1},"hidden":[[-2,1,2,0],[-1,1,2,0],[0,1,2,0],[1,1,2,0],[2,1,2,0],[-2,1,-2,0],[0,1,-2,0],[1,-1,2,0],[1,0,2,0],[2,-1,-1,0],[2,-1,0,0],[2,1,-2,0],[2,0,-2,0]],rule:(x,y,z)=>[x===0||y===0||z===0]}),
Object.freeze({retired:true,"id":"u21","level":2,"version":1,"demand":"interference","kind":15,"sense":"sound","history":false,"shield":false,"opening":[-2,2,-2,0],"forecast":[[0,0,2,0],[0,1,2,0]],"goal":{"from":[1,2,2,0],"axis":0,"target":1},"hidden":[[-2,2,2,0],[-1,2,2,0],[0,2,2,0],[1,2,2,0],[2,2,2,0],[-1,-2,-2,0],[2,-2,-2,0],[-1,-1,-2,0],[-1,0,-2,0],[-1,-1,-1,0],[-1,-1,0,0],[0,0,2,0],[0,1,2,0]],rule:(x,y,z)=>[A(y)<=m(A(x),A(z))&&y!==0]}),
Object.freeze({retired:true,"id":"u07","level":1,"version":1,"demand":"neighbourhood","kind":6,"sense":"sight","history":false,"shield":false,"opening":[1,-1,-1,0],"forecast":[[-2,-1,1,0],[1,-1,1,0]],"goal":{"from":[0,-2,-1,0],"axis":1,"target":1},"hidden":[[0,-2,-1,0],[0,-1,-1,0],[0,0,-1,0],[0,1,-1,0],[0,2,-1,0],[0,-1,1,0],[2,-1,1,0],[-1,-1,0,0],[-1,2,0,0],[1,-1,-2,0],[1,-1,0,0],[-2,-1,1,0],[1,-1,1,0]],rule:(x,y,z)=>[[x,y,z].every(n=>A(n)<2)]}),
Object.freeze({retired:true,"id":"u05","level":1,"version":1,"demand":"partition","kind":4,"sense":"sound","history":false,"shield":false,"opening":[1,1,-1,0],"forecast":[[2,-1,0,0],[2,2,0,0]],"goal":{"from":[-1,2,-2,0],"axis":0,"target":1},"hidden":[[-2,2,-2,0],[-1,2,-2,0],[0,2,-2,0],[1,2,-2,0],[2,2,-2,0],[-1,-2,1,0],[1,-2,1,0],[1,-2,0,0],[1,2,0,0],[1,0,-1,0],[1,0,1,0],[2,-1,0,0],[2,2,0,0]],rule:(x,y,z)=>[[x,y,z].filter(v=>v>0).length>=2]}),
Object.freeze({retired:true,"id":"u08","level":1,"version":1,"demand":"interference","kind":7,"sense":"sight","history":false,"shield":false,"opening":[2,-1,-2,0],"forecast":[[1,1,1,0],[-2,1,1,0]],"goal":{"from":[-2,-2,2,0],"axis":1,"target":1},"hidden":[[-2,-2,2,0],[-2,-1,2,0],[-2,0,2,0],[-2,1,2,0],[-2,2,2,0],[0,-1,-1,0],[2,-1,-1,0],[2,0,-2,0],[2,2,-2,0],[1,1,-2,0],[1,1,0,0],[1,1,1,0],[-2,1,1,0]],rule:(x,y,z)=>[x*(x+y)>0&&x*(x+y+z)<=0]}),
Object.freeze({retired:true,"id":"u14","level":2,"version":1,"demand":"direction","kind":13,"sense":"sight","history":false,"shield":false,"opening":[-2,2,1,0],"forecast":[[2,0,1,0],[2,0,-1,0]],"goal":{"from":[1,-1,-2,0],"axis":1,"target":1},"hidden":[[1,-2,-2,0],[1,-1,-2,0],[1,0,-2,0],[1,1,-2,0],[1,2,-2,0],[-2,1,1,0],[0,1,1,0],[1,-1,0,0],[1,2,0,0],[2,2,-1,0],[2,2,1,0],[2,0,1,0],[2,0,-1,0]],rule:(x,y,z)=>[[x,y,z].filter(k=>k<0).length===1]}),
Object.freeze({retired:true,"id":"u26","level":3,"version":1,"demand":"direction","kind":30,"sense":"sight","history":false,"shield":false,"opening":[1,0,-1,0],"forecast":[[-1,0,-1,0],[2,0,-1,0]],"goal":{"from":[1,0,0,0],"axis":1,"target":1},"hidden":[[1,-2,0,0],[1,-1,0,0],[1,0,0,0],[1,1,0,0],[1,2,0,0],[-1,-1,2,0],[0,-1,2,0],[1,-2,-2,0],[1,0,-2,0],[2,-1,-2,0],[2,-1,2,0],[-1,0,-1,0],[2,0,-1,0]],rule:(x,y,z)=>[S(x)===S(y-z)]}),
Object.freeze({retired:true,"id":"u100","level":10,"version":1,"demand":"substitution","kind":104,"sense":"sight","history":true,"shield":true,"opening":[-1,0,0,0],"forecast":[[-2,-1,1,0],[-2,0,1,0]],"goal":{"from":[1,2,-2,1],"axis":0,"target":0},"hidden":[[-2,2,-2,1],[-1,2,-2,1],[0,2,-2,1],[1,2,-2,1],[2,2,-2,1],[-1,-2,0,-1],[2,-2,0,-1],[-1,-1,0,1],[-1,1,0,1],[1,0,0,-1],[1,0,2,-1],[1,2,-1,0],[1,2,-1,1],[-2,-1,1,0],[-2,0,1,0]],rule:(x,y,z,h)=>{const a=x-h,b=y+h;return [Math.abs(Math.abs(a)-Math.abs(b))>Math.abs(z),a*b<=0]}}),
Object.freeze({retired:true,"id":"u101","level":10,"version":1,"demand":"interference","kind":99,"sense":"sight","history":true,"shield":true,"opening":[0,-1,-2,0],"forecast":[[0,2,-2,1],[0,2,-2,-1]],"goal":{"from":[1,-2,2,1],"axis":2,"target":0},"hidden":[[1,-2,-2,1],[1,-2,-1,1],[1,-2,0,1],[1,-2,1,1],[1,-2,2,1],[-1,1,-1,-1],[2,1,-1,-1],[2,0,-2,1],[2,1,-2,1],[-1,-1,-2,0],[-1,-1,1,0],[-2,2,-2,-1],[-2,2,-2,0],[0,2,-2,1],[0,2,-2,-1]],rule:(x,y,z,h) => {
      const r = 2+h
      const openX = r*r-x*x, openY = r*r-y*y, mutual = r*z-x*y
      const possible = openX >= 0 && openY >= 0 && mutual*mutual <= openX*openY
      return [!possible,mutual>=0]
    }}),
Object.freeze({retired:true,"id":"u102","level":10,"version":1,"demand":"boundary","kind":105,"sense":"combined","history":true,"shield":true,"opening":[-1,0,1,0],"forecast":[[-1,2,0,-1],[2,2,0,-1]],"goal":{"from":[0,2,2,-1],"axis":1,"target":1},"hidden":[[0,-2,2,-1],[0,-1,2,-1],[0,0,2,-1],[0,1,2,-1],[0,2,2,-1],[0,-2,2,1],[1,-2,2,1],[-1,-2,0,-1],[-1,0,0,-1],[2,-1,-1,0],[2,-1,1,0],[0,1,1,-1],[0,1,1,1],[-1,2,0,-1],[2,2,0,-1]],rule:(x,y,z,h) => {
      const at = t => x*t*t+y*t+z
      const left=at(h-1), right=at(h+1)
      const vertex = x ? -y/(2*x) : h
      const local = Math.abs(vertex-h) <= 1 ? at(vertex) : at(h)
      return [Math.min(left,right,local) >= 0,right >= left]
    }}),
Object.freeze({retired:true,"id":"u103","level":10,"version":1,"demand":"transformation","kind":100,"sense":"sight","history":true,"shield":true,"opening":[-1,-2,-2,0],"forecast":[[0,-1,-1,1],[0,0,-1,1]],"goal":{"from":[0,2,1,0],"axis":1,"target":0},"hidden":[[0,-2,1,0],[0,-1,1,0],[0,0,1,0],[0,1,1,0],[0,2,1,0],[-1,-2,0,0],[0,-2,0,0],[1,0,0,1],[1,2,0,1],[0,2,-2,-1],[0,2,1,-1],[-2,-2,-1,0],[-2,-2,-1,1],[0,-1,-1,1],[0,0,-1,1]],rule:(x,y,z,h) => {
      const source = [h,x,y,z], next = [...source]
      for (let i=0; i<4; i++) {
        const j=(i+1)%4, amount=Math.sign(source[i]-source[j])
        next[i]-=amount
        next[j]+=amount
      }
      return [(h-y)*(next[0]-next[2])<0,(x-z)*(next[1]-next[3])>=0]
    }}),
Object.freeze({retired:true,"id":"u104","level":10,"version":1,"demand":"order","kind":106,"sense":"sound","history":true,"shield":true,"opening":[2,1,-2,0],"forecast":[[0,-1,0,-1],[0,-1,0,1]],"goal":{"from":[1,-2,2,1],"axis":0,"target":1},"hidden":[[-2,-2,2,1],[-1,-2,2,1],[0,-2,2,1],[1,-2,2,1],[2,-2,2,1],[-1,2,2,0],[1,2,2,0],[-2,-1,1,-1],[-2,0,1,-1],[2,-1,-2,-1],[2,-1,1,-1],[0,2,1,-1],[0,2,1,1],[0,-1,0,-1],[0,-1,0,1]],rule:(x,y,z,h) => {
      const notes = [h,x,y,z]
      const power = pattern => {
        let horizontal=0, vertical=0
        for (let i=0; i<4; i++) {
          const [a,b] = pattern[i%pattern.length]
          horizontal += a*notes[i]
          vertical += b*notes[i]
        }
        return horizontal*horizontal+vertical*vertical
      }
      const merged=power([[1,0]])
      const reversed=power([[1,0],[-1,0]])
      const turning=power([[1,0],[0,1],[-1,0],[0,-1]])
      return [turning>Math.max(merged,reversed),reversed>merged]
    }}),
Object.freeze({retired:true,"id":"u105","level":10,"version":1,"demand":"scale","kind":101,"sense":"combined","history":true,"shield":true,"opening":[-1,-2,0,0],"forecast":[[0,2,-2,1],[-1,2,-2,1]],"goal":{"from":[2,2,2,-1],"axis":0,"target":0},"hidden":[[-2,2,2,-1],[-1,2,2,-1],[0,2,2,-1],[1,2,2,-1],[2,2,2,-1],[-1,2,1,-1],[1,2,1,-1],[0,0,1,-1],[0,2,1,-1],[1,-1,-2,1],[1,-1,1,1],[2,0,1,-1],[2,0,1,0],[0,2,-2,1],[-1,2,-2,1]],rule:(x,y,z,h) => {
      const volume = t => (x+t)*(y+t)*(z+t)
      const v = volume(h)
      const earlier = v-volume(h-1), later = volume(h+1)-v
      return [earlier+later>0,later>=earlier]
    }}),
Object.freeze({retired:true,"id":"u106","level":10,"version":1,"demand":"correspondence","kind":107,"sense":"sight","history":true,"shield":true,"opening":[2,1,-2,0],"forecast":[[-1,-1,-1,0],[-1,-1,0,0]],"goal":{"from":[1,-1,1,1],"axis":0,"target":1},"hidden":[[-2,-1,1,1],[-1,-1,1,1],[0,-1,1,1],[1,-1,1,1],[2,-1,1,1],[0,2,-2,0],[2,2,-2,0],[2,-1,-1,0],[2,2,-1,0],[2,-2,-2,-1],[2,-2,1,-1],[0,1,-1,-1],[0,1,-1,0],[-1,-1,-1,0],[-1,-1,0,0]],rule:(x,y,z,h) => {
      const p = Math.max(Math.min(x,y),Math.min(z,h))
      const q = Math.max(Math.min(x,z),Math.min(y,h))
      return [p !== q,Math.min(x,h)>=Math.min(y,z)]
    }}),
Object.freeze({retired:true,"id":"u107","level":10,"version":1,"demand":"language","kind":102,"sense":"sight","history":true,"shield":true,"opening":[-2,2,0,0],"forecast":[[2,1,-1,0],[2,1,-1,-1]],"goal":{"from":[2,-2,0,1],"axis":2,"target":0},"hidden":[[2,-2,-2,1],[2,-2,-1,1],[2,-2,0,1],[2,-2,1,1],[2,-2,2,1],[-1,2,0,0],[2,2,0,0],[2,0,-1,-1],[2,2,-1,-1],[-2,2,-1,0],[-2,2,2,0],[-1,2,1,0],[-1,2,1,1],[2,1,-1,0],[2,1,-1,-1]],rule:(x,y,z,h) => {
      const marks = [h,x,y,z]
      let readings=0, broken=false
      function hear(start,cut) {
        if (start === marks.length) {
          readings++
          if (cut) broken=true
          return
        }
        let amount=0
        for (let i=start; i<Math.min(start+2,marks.length); i++) {
          amount += marks[i]
          if (amount>=0) hear(i+1,cut || i===1)
        }
      }
      hear(0,false)
      return [readings===1,!broken]
    }}),
Object.freeze({retired:true,"id":"u108","level":10,"version":1,"demand":"direction","kind":108,"sense":"combined","history":true,"shield":true,"opening":[-2,-1,0,0],"forecast":[[-2,-1,2,1],[-2,1,2,1]],"goal":{"from":[0,1,-1,0],"axis":1,"target":1},"hidden":[[0,-2,-1,0],[0,-1,-1,0],[0,0,-1,0],[0,1,-1,0],[0,2,-1,0],[1,1,0,0],[2,1,0,0],[2,0,-1,0],[2,2,-1,0],[1,0,-2,0],[1,0,1,0],[-1,1,2,0],[-1,1,2,1],[-2,-1,2,1],[-2,1,2,1]],rule:(x,y,z,h) => {
      const counts = [x,y,z].map(v => Math.abs(v-h))
      const factorial = n => {
        let ways=1
        for (let i=2; i<=n; i++) ways*=i
        return ways
      }
      const orderings = factorial(counts.reduce((a,b) => a+b,0))
      const routes = orderings/counts.reduce((n,c) => n*factorial(c),1)
      return [routes%2 !== 0,routes%3 !== 0]
    }}),
Object.freeze({retired:true,"id":"u109","level":10,"version":1,"demand":"history","kind":103,"sense":"sound","history":true,"shield":true,"opening":[2,-2,-1,0],"forecast":[[1,-1,2,1],[1,-1,2,-1]],"goal":{"from":[-2,2,-2,1],"axis":2,"target":0},"hidden":[[-2,2,-2,1],[-2,2,-1,1],[-2,2,0,1],[-2,2,1,1],[-2,2,2,1],[-2,2,1,0],[2,2,1,0],[0,-2,-1,1],[0,2,-1,1],[0,-1,-1,0],[0,-1,2,0],[0,1,2,-1],[0,1,2,1],[1,-1,2,1],[1,-1,2,-1]],rule:(x,y,z,h) => {
      const amounts = [h,x,y,z]
      const total = amounts.reduce((a,b) => a+b,0)
      const moment = degree => amounts.reduce((sum,value,i) => sum+value*i**degree,0)
      const first = moment(1), second = moment(2)
      if (total === 0) return [false,second === 0]
      const instant = first/total
      return [instant < 0 || instant > 3,second/total >= 0]
    }}),
Object.freeze({retired:true,"id":"u110","level":10,"version":1,"demand":"persistence","kind":109,"sense":"sight","history":true,"shield":true,"opening":[-1,2,2,0],"forecast":[[-2,2,-1,1],[-2,2,-1,-1]],"goal":{"from":[0,0,-1,1],"axis":2,"target":0},"hidden":[[0,0,-2,1],[0,0,-1,1],[0,0,0,1],[0,0,1,1],[0,0,2,1],[-2,1,-1,-1],[-1,1,-1,-1],[1,-2,-2,1],[1,-1,-2,1],[2,0,0,0],[2,0,2,0],[0,1,-1,0],[0,1,-1,1],[-2,2,-1,1],[-2,2,-1,-1]],rule:(x,y,z,h) => {
      const seats = [1,2,0]
      const move = (a,b,t) => {
        const direction = Math.sign(t)
        for (let i=0; i<Math.abs(t); i++) {
          const first=seats[a], second=seats[b]
          seats[a]=-direction*second
          seats[b]=direction*first
        }
      }
      move(0,1,h)
      move(1,2,x)
      move(2,0,y)
      move(0,1,z)
      return [seats[0]===1,seats[1]!==-2]
    }})
]
export const library=[...catalog,...editions]
