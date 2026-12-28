import {makeMaterial} from './materials.mjs'
import {impact,sealAt} from './signal.mjs'
export {outcomes} from './materials.mjs'

// The Observatory. A transparent canvas with one orthographic camera. The paint
// code consumes observations only. It never chooses a case or advances the law.
const TAU = 2 * Math.PI
const {cos, sin, sqrt, PI, abs, min, max} = Math
const sq = x => x*x
const clamp = (x,a=0,b=1) => min(b, max(a,x))
const mix = (a,b,t) => a + (b-a)*t
function fade(a, b, x) {
  const y = clamp((x-a)/(b-a))
  return y*y*(3-2*y)
}
function randomSequence(seed) {
  let s = seed >>> 0
  return () => ((s = (Math.imul(s,1664525) + 1013904223) >>> 0) / 4294967296)
}
function halo(c,x,y,r,color,stops) {
  const g=c.createRadialGradient(x,y,0,x,y,r)
  for (const [k,a] of stops) g.addColorStop(k,'rgba('+color+','+a+')')
  c.fillStyle=g
  c.fillRect(x-r,y-r,r*2,r*2)
}
function disk(c,x,y,r,colour) {
  c.beginPath()
  c.arc(x,y,r,0,TAU)
  c.fillStyle=colour
  c.fill()
}
const warm = '255,162,75', moon = '143,245,227'
function star(c,x,y,r,amber,beams=false) {
  const color = amber ? warm : moon
  if (r>.88) halo(c,x,y,r*8,color,[[0,.4],[.18,.18],[.48,.045],[1,0]])
  if (beams) {
    c.save()
    c.translate(x,y)
    c.rotate(.12)
    for (let i=0; i<2; i++) {
      c.rotate(PI/2)
      const len = r*(i===0?6:11)
      c.fillStyle='rgba('+color+',.44)'
      c.beginPath()
      c.moveTo(-len,0)
      c.lineTo(0,-r*.38)
      c.lineTo(len,0)
      c.lineTo(0,r*.38)
      c.fill()
    }
    c.restore()
  }
  disk(c,x,y,r,amber?'#fff3d0':'#d7ffff')
}

// Paint only on resize/detail changes. The outermost pixels remain transparent
// so the sky meets a page of any size with no visible edge.
// Faint grains follow a distribution around one eccentric orbit. It is
// painted once. No movement or colour here carries information in play.
function dust(c,detail,rand) {
  const count=[1500,4100,7500][detail]
  const r=()=>rand()+rand()+rand()-1.5
  for(let i=0; i<count; i++) {
    const u=TAU*rand()
    const spread=r()
    const x=cos(u)*(324+spread*92)
    const y=sin(u)*(238+spread*88)
    const X=.806*x+.59*y+r()*25
    const Y=.806*y-.59*x+r()*22
    const weight=(1-.45*sin(u+.95))*fade(485,326,Math.hypot(X,Y))
    if(i<64) {
      const tint=X<0&&Y<0?'37,195,205':'231,157,79'
      halo(c,X,Y,70+rand()*100,tint,[[0,weight*.058],[.41,weight*.025],[1,0]])
    } else {
      c.globalAlpha=(.12+rand()*.36)*weight
      c.fillStyle=rand()<.68?'#91d9c9':'#ffb762'
      const size=rand()**4*.97+.39
      c.fillRect(X,Y,size,size)
    }
  }
  c.globalAlpha=1
}

function sky(c,hero,detail) {
  const rand=randomSequence(2823)
  const stars=hero?560:210
  halo(c,12,-16,465,'9,105,105',[[0,.36],[.50,.28],[.79,.11],[1,0]])
  halo(c,-62,-126,350,'6,90,108',[[0,.31],[.55,.13],[1,0]])
  halo(c,96,140,356,'32,104,74',[[0,.21],[.65,.08],[1,0]])
  c.globalCompositeOperation='lighter'
  if(hero)dust(c,detail,randomSequence(54317))
  for (let i=0; i<(detail===0?stars/2:stars); i++) {
    const angle=rand()*TAU, r=125+rand()*367
    const size = .26+1.33*rand()**6
    c.globalAlpha=(.14+rand()*.75)*fade(494,410,r)
    star(c,r*cos(angle),r*sin(angle),size,rand()>.58,size>1.52)
  }
  c.globalAlpha=1
  c.globalCompositeOperation='source-over'
}

// Ellipse in an arbitrary plane rotated about the viewing axis. Its z value
// controls which side of the sculpture it passes on.
function orbitPoint(u,r,e,tilt) {
  const x=r*cos(u),y=e*r*sin(u)
  return [cos(tilt)*x-sin(tilt)*y, cos(tilt)*y+sin(tilt)*x,
    r*sqrt(1-e*e)*sin(u)]
}
function orbit(c,r,e,tilt,colour,width,lo=0,hi=TAU) {
  c.beginPath()
  c.ellipse(0,0,r,r*e,tilt,lo,hi)
  c.strokeStyle=colour
  c.lineWidth=width
  c.stroke()
}
function engraving(c,detail) {
  const rand=randomSequence(251)
  c.globalCompositeOperation='lighter'
  orbit(c,371,.97,.28,'#92d9c232',.72)
  orbit(c,374,.97,.28,'#92d9c21d',.8,1.1,4.8)
  orbit(c,411,.71,-.93,'#c7a7704d',.55)
  orbit(c,421,.51,.51,'#4ed6d127',.7)
  orbit(c,404,.985,-.91,'#e2b8793a',.72,2.24,4.46)
  orbit(c,404,.985,-.91,'#e2b8792d',.68,-.72,.89)
  c.beginPath()
  for (let i=0; i<360; i++) {
    const angle=TAU*i/360
    if (cos(angle+.87)>.31) continue
    const a=orbitPoint(angle,398,.985,-.91)
    const b=orbitPoint(angle,398-(i%10===0?9:i%5===0?6:2),.985,-.91)
    c.moveTo(a[0],a[1])
    c.lineTo(b[0],b[1])
  }
  c.strokeStyle='#e4c78a88'
  c.lineWidth=.85
  c.stroke()
  for (let i=0;i<(detail===0?800:2200);i++) {
      const u=rand()*TAU, spread=rand()**2
      const [x,y]=orbitPoint(u,395+49*(rand()-.5)*spread,.25,-.48)
      c.globalAlpha=(.14+.41*rand())*(.65+.35*cos(u+.9))
      disk(c,x,y+18*(rand()-.5)*spread,.22+rand()*.68,rand()>.4?'#ffc68d':'#79e8ed')
  }
  c.globalAlpha=1
  c.globalCompositeOperation='source-over'
}

// A ribbon carries regularly spaced meridians across the threads of a
// parameterised surface. The projected mesh is shared by both sets of lines.
function mesh(n,m,at,colour,density=6) {
  const points=new Float32Array(n*m*3)
  let k=0
  for (let i=0;i<m;i++) for (let j=0;j<n;j++) {
    const [x,y,z]=at(j/(n-1), 2*i/(m-1)-1)
    points[k++]=x; points[k++]=y; points[k++]=z
  }
  return {n,m,points,screen:new Float32Array(points.length),colour,density}
}
function silk(detail) {
  const width = [15,27,45][detail]
  const n=[96,144,216][detail]+1
  return [0,1,2].map((i)=>mesh(n,width,(t,v)=>{
    const u = TAU*t
    const phase=2*u+i*TAU/3+.8*v+.32*cos(3*u-.5)
    const R=267+24*sin(3*u+.4)
    const r=R+64*cos(phase)+9*v + 5*sin(5*u+v+.7)
    const z=129*sin(phase)+43*sin(u+.4)
    const x=r*cos(u), y=r*sin(u)
    const tilt=.625, spin=-.51
    const Y=cos(tilt)*y-sin(tilt)*z
    return [cos(spin)*x-sin(spin)*Y,sin(spin)*x+cos(spin)*Y,sin(tilt)*y+cos(tilt)*z]
  },i===1?'gold':i===2?'opal':'aqua',detail===0?8:5))
}
const wirePalette={
  rose:['#efa9bc','#e692a8','#ffd4b0','#db7284','#fdcb99','#fff5e8'],
  leaf:['#7fc7a7','#ecf1ae','#fff4b0','#86d197','#c5efd3','#fffe9c'],
  dusk:['#9fccef','#c9bdff','#edecfe','#aea6db','#79dceb','#f1f5eb'],
  sea:['#62cac1','#7fefe5','#d4fefa','#36bdbb','#6db3e3','#c0dfec'],
  sunrise:['#f5bd9c','#faaa90','#ffe7ce','#d1726d','#f9a652','#ffe1b0'],
  jade:['#a8cb8a','#aeefcc','#dbffc0','#1da28c','#68ceb2','#bdeace'],
  ice:['#c1c5ff','#76c1eb','#e8efff','#538caf','#76c9db','#d1fdf8'],
  gold:['#ffa047','#ff7f48','#fff2c4','#d8571b','#ffc987','#ffb857'],
  aqua:['#40bbbe','#a4ffeb','#d6ffe8','#44a0a7','#51c4be','#affef8'],
  opal:['#f8955d','#ffb060','#e88653','#d66836','#ffad50','#ffedc8']
}
function inks(c,name) {
  const rgb=wirePalette[name]
  const g=c.createLinearGradient(-210,-236,226,216)
  for (let i=0;i<rgb.length;i++)g.addColorStop(i/(rgb.length-1),rgb[i])
  return g
}
function turn(s,yaw,pitch,roll=0,scale=1,dx=0,dy=0,dz=0){
  const sy=sin(yaw), cy=cos(yaw), sp=sin(pitch), cp=cos(pitch), sr=sin(roll), cr=cos(roll)
  const pts=s.points, out=s.screen
  for (let k=0;k<pts.length;k+=3) {
    const x=pts[k],y=pts[k+1],z=pts[k+2]
    const X=x*cy+z*sy, Z=-x*sy+z*cy, Y=y*cp-Z*sp
    out[k]=dx+scale*(cr*X-sr*Y)
    out[k+1]=dy+scale*(cr*Y+sr*X)
    out[k+2]=dz+scale*(y*sp+Z*cp)
  }
}

// Split each continuous path exactly at its intersections with the focal
// plane. No nearest-sample popping when a ribbon crosses the centre.
function drawLine(c,q,start,step,count,side) {
  let k=start
  let x=q[k], y=q[k+1], d=side*q[k+2]
  if(d>=0)c.moveTo(x,y)
  for (let i=1;i<count;i++) {
    k+=step
    const X=q[k],Y=q[k+1],D=side*q[k+2]
    if ((D>=0)!==(d>=0)) {
      const a=d/(d-D)
      if (D>=0)c.moveTo(mix(x,X,a),mix(y,Y,a))
      else c.lineTo(mix(x,X,a),mix(y,Y,a))
    }
    if(D>=0)c.lineTo(X,Y)
    x=X; y=Y; d=D
  }
}
function wires(c,s,side,opacity=1,width=1) {
  const {screen:q,n,m,colour,density}=s
  const alpha=opacity*(side>0?1:.68)
  c.lineJoin='round'
  c.strokeStyle=inks(c,colour)
  c.lineWidth=.94*width
  for (let i=0;i<m;i++) {
    if(i%3===0)c.beginPath()
    drawLine(c,q,i*n*3,3,n,side)
    if(i%3===2||i===m-1){
      const f=i/(m-1)
      c.globalAlpha=clamp(alpha*(i===0||i===m-1?.94:.36+.27*sq(cos(PI*f))))
      c.stroke()
    }
  }
  c.globalAlpha=clamp(alpha*.56)
  c.lineWidth=.72*width
  c.beginPath()
  for(let j=0;j<n-1;j+=density)drawLine(c,q,j*3,3*n,m,side)
  c.stroke()
  c.globalAlpha=1
}
function pearl(c,x,y,r,amber) {
  const a=amber?warm:moon
  halo(c,x,y,r*5,a,[[0,.75],[.22,.22],[.46,.06],[1,0]])
  const g=c.createRadialGradient(x-r*.29,y-r*.38,0,x,y,r)
  g.addColorStop(0,'#ffffff')
  g.addColorStop(.13,amber?'#fffae7':'#e6fffe')
  g.addColorStop(.31,amber?'#f6ba68':'#77dde7')
  g.addColorStop(.68,amber?'#8e4728':'#146468')
  g.addColorStop(.82,amber?'#522719':'#072026')
  g.addColorStop(.94,amber?'#c97237':'#47b2a2')
  g.addColorStop(1,amber?'#ffe3a6':'#cbffe6')
  disk(c,x,y,r,g)
}
function sparks(c,meshes,t) {
  for(let i=0;i<meshes.length;i++) {
    const {m,n,screen:q}=meshes[i]
    const first=i*.482, velocity=.067+i*.009
    for (let j=0; j<12; j++) {
      const cycle=first+j/12+velocity*t
      const f=(cycle-Math.floor(cycle))*(n-1)
      const index=(min(n-2,Math.floor(f))+(j*7%m)*n)*3
      const x=mix(q[index],q[index+3],f%1)
      const y=mix(q[index+1],q[index+4],f%1)
      const a=fade(-20,150,q[index+2])
      if (a<=0)continue
      c.globalAlpha=a*(.68+.32*cos(t*1.8+j))
      const r=j%6===0?2.3:j%3===0?1.48:.93
      star(c,x,y,r,i!==0,j%6===0)
    }
  }
  c.globalAlpha=1
}

function nuclei(c,phase,t) {
  const angle=t*.13-.43
  const spacing=phase*98
  c.globalCompositeOperation='lighter'
  // Fine, translucent curls catch the light radiating from each star.
  const curl=c.createRadialGradient(0,0,9,0,0,220)
  curl.addColorStop(0,'#ffe8ad44')
  curl.addColorStop(.4,'#ffcc7d24')
  curl.addColorStop(1,'#e1925700')
  c.strokeStyle=curl
  c.lineWidth=.78
  c.beginPath()
  for(let i=0;i<42;i++) {
    const u=i*TAU/42+angle
    const radius=172+27*sin(u*3-.6)
    const q=phase*.42+.59*sin(u*3+.37*t)
    const a=Math.floor(i/14)*TAU/3
    const [x,y]=orbitPoint(a+angle,spacing,.75,-.63)
    c.moveTo(x,y)
    c.bezierCurveTo(x*.85+98*cos(u+.8),y*.8+98*sin(u+.8),183*cos(u+1.14+q),183*sin(u+1.14+q),radius*cos(u+2),radius*sin(u+2))
  }
  c.stroke()
  halo(c,0,0,213,'219,138,70',[[0,.21],[.46,.06],[1,0]])
  for(let i=0;i<3;i++) {
    const [x,y]=orbitPoint(angle+TAU*i/3,spacing,.75,-.63)
    halo(c,x,y,157,warm,[[0,.49],[.16,.14],[.43,.034],[1,0]])
    star(c,x,y,6.5-phase*1.7,true,true)
    orbit(c,141+13*i,.44+i*.17,angle+i*.78,'#f8b46233',.71)
  }
  c.globalCompositeOperation='source-over'
}
const outer=[[459,.25,-.48,2.85,6],[451,.243,-.51,4.7,2.5],[436,.59,.80,5.34,4],[423,.52,-1.11,3.64,7]]
function heroPicture(c,meshes,seconds,scale) {
  const t=seconds
  const phase=fade(-.43,.65,sin(t*.54-.55))
  const yaw=.19*sin(.31*t), pitch=.18*sin(.23*t-.74)
  const roll=.14*sin(.25*t)
  for(const mesh of meshes)turn(mesh,yaw,pitch,roll,.989+.011*cos(.58*t))
  for (const side of [-1,1]) {
    c.globalCompositeOperation='lighter'
    for(const [r,e,a,s,w] of outer) {
      const u=s+t*.055*(1+w*.14)
      const [x,y,z]=orbitPoint(u,r,e,a)
      orbit(c,r,e,a,w>4?'#e9b86c85':'#8bded66e',w>4?.82:.62,side>0?0:PI,side>0?PI:TAU)
      if (side*z>=0) {
        c.globalCompositeOperation='source-over'
        pearl(c,x,y,w,w!==4)
        c.globalCompositeOperation='lighter'
      }
    }
    const width=min(1.27,1.05/scale)
    const gain=clamp(1.18/width,.89,1.46)
    for(const mesh of meshes)wires(c,mesh,side,gain,width)
    if(side>0)sparks(c,meshes,t)
    if (side===-1) {
      c.globalCompositeOperation='source-over'
      halo(c,0,0,302,'3,16,21',[[0,.83],[.46,.71],[.77,.24],[1,0]])
      nuclei(c,phase,t)
    }
  }
  c.globalCompositeOperation='source-over'
}

const defaults={hero:false,kind:0,point:[0,0,0],prior:null,result:null,guard:null,
  yaw:-.63,pitch:.33,zoom:1,section:false,contrast:false,motion:true,quality:'auto',
  progress:null,soundOnly:false}
// The grid, material, marker and pointer all share this orthographic basis.
// Zero tiny trigonometric residues so matching views stay pixel-identical.
function camera(o,cssSize,scale) {
  const clean=x=>abs(x)<1e-10?0:x
  const s=clean(sin(o.yaw)), c=clean(cos(o.yaw))
  const p=clean(sin(o.pitch)), q=clean(cos(o.pitch))
  const X=[c,0,s], Y=[-p*s,-q,p*c], Z=[-q*s,p,q*c]
  const plane=Z.map(abs).indexOf(max(...Z.map(abs)))
  const axes=[0,1,2].filter(i=>i!==plane)
  const fit=Math.max(1.24,abs(s)+abs(c),abs(q)+abs(p)*(abs(s)+abs(c)))
  const unit=clamp(o.zoom,.5,3)*197/fit
  const ui=clamp(660/cssSize,.82,2.15)
  const width=clamp(1/scale,.62,2.35)
  const project=(x,y,z)=>[unit*(x*X[0]+z*X[2]),unit*(x*Y[0]+y*Y[1]+z*Y[2]),
    unit*(x*Z[0]+y*Z[1]+z*Z[2])]
  return {X,Y,Z,axes,plane,unit,ui,width,project}
}
function pickPosition(rect,o,clientX,clientY) {
  const size=min(rect.width,rect.height)
  if (!size || o.hero || o.soundOnly || !o.point)return null
  const {X,Y,unit,axes:[a,b],plane} = camera(o,size,1)
  const held=o.point[plane]
  const x=(clientX-rect.left-rect.width/2)*1000/size/unit-held*X[plane]
  const y=(clientY-rect.top-rect.height/2)*1000/size/unit-held*Y[plane]
  // The selected normal has absolute cosine >= 1/sqrt(3) for every orbit,
  // so solving this 2D system never degenerates to division by zero.
  const det=X[a]*Y[b]-Y[a]*X[b]
  const pos=[0,0,0]
  pos[plane]=held
  pos[a]=Math.round((x*Y[b]-y*X[b])/det)||0
  pos[b]=Math.round((y*X[a]-x*Y[a])/det)||0
  return pos.every(x=>Number.isInteger(x)&&abs(x)<=2)?pos:null
}
function segment(c,a,b,ink,width) {
  c.beginPath()
  c.moveTo(a[0],a[1])
  c.lineTo(b[0],b[1])
  c.strokeStyle=ink
  c.lineWidth=width
  c.stroke()
}
function lattice(c,o,cam) {
  const {axes:[a,b],plane,project,unit,X,Y,ui}=cam
  const v=[0,0,0]
  const face=(u,t)=>{
    v[a]=u;v[b]=t;v[plane]=o.point[plane]
    return project(...v)
  }
  // Outer frame is independent of the fixed reading. In a face-on
  // projection every layer draws exactly the same instrument.
  c.save()
  const edge=o.contrast?'#accdc284':'#6fc7c345'
  const grid=o.section?'#a0f9e19c':o.contrast?'#c5ffeb83':'#69cdbb41'
  c.lineCap='round'
  for(const axis of [0,1,2]){
    const [r,s]=[0,1,2].filter(i=>i!==axis)
    for(const i of [-2,2])for(const j of [-2,2]) {
      v[r]=i; v[s]=j; v[axis]=-2
      const p=project(...v)
      v[axis]=2
      segment(c,p,project(...v),edge,1.05*ui)
    }
  }
  if(o.section){
    c.beginPath()
    for(const [i,j] of [[-2,-2],[2,-2],[2,2],[-2,2]]) {
      const [x,y]=face(i,j)
      c.lineTo(x,y)
    }
    c.fillStyle='#69f3d508'
    c.fill()
  }
  for(let i=-2;i<=2;i++) {
    segment(c,face(-2,i),face(2,i),grid,ui)
    segment(c,face(i,-2),face(i,2),grid,ui)
    for(let j=-2;j<=2;j++){
      const [x,y]=face(i,j)
      disk(c,x,y,o.section?3.4*ui:2.5*ui,o.section?'#c5f6e6':'#9de4d3ac')
    }
  }
  for(const axis of [0,1,2]){
    const d=Math.hypot(X[axis],Y[axis])
    if (d<.15)continue
    const x=unit*X[axis],y=unit*Y[axis]
    const colour=o.contrast?'#ecf5deba':'#99cbbe83'
    segment(c,[-2*x,-2*y],[2*x,2*y],colour,1.15*ui)
    const dx=-Y[axis]/d*5*ui,dy=X[axis]/d*5*ui
    for (const i of [-2,-1,1,2]){
      segment(c,[x*i-dx,y*i-dy],[x*i+dx,y*i+dy],colour,1.5*ui)
    }
  }
  c.restore()
}
function labels(c,o,cam) {
  const {X,Y,unit,ui}=cam
  const labels=[cam.project(...o.point)]
  c.save()
  c.font='500 '+(20.5*ui)+'px system-ui, sans-serif'
  c.textBaseline='middle'
  c.textAlign='center'
  for(let i=0;i<3;i++) {
    const d=Math.hypot(X[i],Y[i])
    if (d<.15) continue
    const room=o.guard==null?1.83:2.01
    const radius=min(max(unit*2*d+27*ui,room*unit+29*ui),464)
    const dx=X[i]/d,dy=Y[i]/d
    let x=radius*dx, y=radius*dy
    for(const [u,v] of labels) if(Math.hypot(u-x,v-y)<48*ui){
      const dir=(x-u)*(-dy)+(y-v)*dx>0?1:-1
      x-=dy*48*ui*dir;y+=dx*48*ui*dir
    }
    labels.push([x,y])
    segment(c,[2*unit*X[i],2*unit*Y[i]], [x,y],'#b3e6ce8d',1.2*ui)
    disk(c,x,y,18*ui,'#031516b9')
    c.fillStyle=o.contrast?'#fffffc':'#bef0df'
    c.fillText('XYZ'[i],x,y+.65*ui)
  }
  c.restore()
}
function track(c,o,cam) {
  const {project,axes,plane,ui}=cam
  const p=project(...o.point)
  const end=o.point.slice(0,3)
  end[plane]=0
  c.save()
  c.setLineDash([3*ui,5*ui])
  const color=o.contrast?'#ffffe0':'#ffe8adad'
  for (const i of axes) {
    const v=o.point.slice(0,3)
    v[i]=0
    segment(c,p,project(...v),color,1.25*ui)
  }
  segment(c,p,project(...end),color,1.25*ui)
  c.restore()
}
function needle(c,x,y,ui,prior=false,pulse=0) {
  const r=18*ui
  c.save()
  c.translate(x,y)
  c.lineJoin='round'
  if (!prior) {
    halo(c,0,0,r*(3+pulse),warm,[[0,.53],[.38,.28],[.65,.08],[1,0]])
  }
  c.beginPath()
  c.moveTo(0,-r*1.18)
  c.lineTo(r,0)
  c.lineTo(0,r*1.18)
  c.lineTo(-r,0)
  c.closePath()
  c.strokeStyle='#041312'
  c.lineWidth=5*ui
  c.stroke()
  if (prior)c.setLineDash([5*ui,4*ui])
  else {
    c.fillStyle='#132521'
    c.fill()
  }
  c.strokeStyle=prior?'#daf4dfc4':'#ffe8ad'
  c.lineWidth=prior?1.8*ui:2.8*ui
  c.stroke()
  if (!prior) {
    disk(c,0,0,5.7*ui,'#fff6cd')
    for(const dir of [-1,1])segment(c,[r*dir*1.12,0],[r*dir*1.51,0],'#ffe3a8',2.2*ui)
  }
  c.restore()
}
function ring(c,o,cam,phase) {
  // The protective rim is an instrument around the view, held face-on
  // for edge-on observations. A literal gap distinguishes open from sealed.
  const {ui,unit}=cam
  const gap=.66*(1-o.guard*phase)
  const lo=-PI/2+gap, hi=TAU-PI/2-gap
  const r=min(428,2.01*unit)
  c.save()
  c.lineCap='round'
  orbit(c,r,1,0,'#021a19dd',10*ui,lo,hi)
  orbit(c,r,1,0,'#e9c79333',7*ui,lo,hi)
  orbit(c,r,1,0,o.contrast?'#fff7b6':'#ffd69b',2.7*ui,lo,hi)
  if(gap>.01) {
    for(const a of [lo,hi])pearl(c,r*cos(a),r*sin(a),6.9*ui,true)
  } else {
    star(c,0,-r,3.7*ui,true,true)
  }
  c.restore()
}
// A listener has a fixed instrument case. Only the compass inside it
// moves, and only when the player changes their own bearing.
export function dialProfile(kind){
  const form=Math.floor(kind/11)%10
  const repeats=3+(kind%11+5*form)%11
  const colour=Object.keys(wirePalette)[(kind%11+4*form)%10]
  return {form,repeats,colour}
}
function receiver(kind,detail) {
  const {form,repeats,colour}=dialProfile(kind)
  const mould=[
    (u,v)=>cos(u+.94*v),
    (u,v)=>2*abs(sin(.5*u+.38*v))-1,
    (u,v)=>sin(u+1.13*cos(u)+.63*v),
    (u,v)=>.62*sin(u-.74*v)+.38*cos(2*u+.33*v),
    (u,v)=>Math.tanh(2.8*cos(u+.35*v)),
    (u,v)=>cos(u-1.62*v),
    (u,v)=>.78*cos(u+.39*v)+.22*sin(3*u-.65*v),
    (u,v)=>.75*sin(u+.65*v)+.25*sin(2*u+.31*v),
    (u,v)=>2*abs(cos(.5*u-.58*v))**4-1,
    (u,v)=>.65*cos(u+.27*v)+.35*sin(2*u-1.33*v)
  ][form]
  const n=repeats*[18,24,36][detail]+1
  return mesh(n,[8,12,17][detail],(t,v)=>{
    const u=t*TAU, a=u*repeats, wave=mould(a,v)
    const radius=352+39*wave+24*v
    const angle=u+form*.17
    return [radius*cos(angle),radius*sin(angle),38*sin(a+v*1.17)]
  },colour,4)
}
function listener(c,o,cam,collar) {
  // Position, prior state, outcome, protection and time are all concealed.
  const {ui,width}=cam
  const r=186
  c.save()
  turn(collar,0,0)
  c.globalCompositeOperation='lighter'
  for(const side of [-1,1])wires(c,collar,side,o.contrast?1.09:.76,width)
  c.globalCompositeOperation='source-over'
  for (const radius of [r, r+7, r+61, r+112]){
    orbit(c,radius,1,0,'#91ded976',1.02*ui)
  }
  for (let i=0;i<60;i++) {
    const u=i*TAU/60+o.yaw
    const x=cos(u),y=sin(u)
    const length=i%15===0?33:i%5===0?17:7
    segment(c,[x*255,y*255],[x*(255+length),y*(255+length)],'#94d6bc99',ui)
  }
  const az=o.yaw-PI/2
  pearl(c,cos(az)*247,sin(az)*247,6.8*ui,true)
  // The near half of the compass equator is heavier. A downward and an
  // upward view of equal elevation retain distinct, colour-free bearings.
  const tilt=clamp(abs(sin(o.pitch)),.01,1),near=sin(o.pitch)<0?PI:0
  orbit(c,r,tilt,0,'#aee9dd69',ui)
  orbit(c,r,tilt,0,'#caefe5bb',1.74*ui,near,near+PI)
  halo(c,0,0,161,moon,[[0,.28],[.6,.07],[1,0]])
  for (const sign of [-1,1]){
    for(const k of [0,1,2])orbit(c,55+k*25,1,sign===1?0:PI,'#c2ecda',2.7*ui,-.66,.66)
  }
  disk(c,0,0,9*ui,'#f8dfab')
  c.restore()
}
function projectPart(part,cam,a,size) {
  const {a:points,delta,curve,screen}=part
  const {X,Y,Z,unit}=cam
  const q=a*(1-a), u=unit*size
  let depth=0
  for (let k=0;k<points.length;k+=3) {
    const x=points[k]+delta[k]*a+curve[k]*q
    const y=points[k+1]+delta[k+1]*a+curve[k+1]*q
    const z=points[k+2]+delta[k+2]*a+curve[k+2]*q
    screen[k]=u*(X[0]*x+X[2]*z)
    screen[k+1]=u*(Y[0]*x+Y[1]*y+Y[2]*z)
    depth+=screen[k+2]=u*(Z[0]*x+Z[1]*y+Z[2]*z)
  }
  part.depth=depth*3/points.length
  // A distant shell still has a near and far surface relative to its core.
  for(let j=2;j<screen.length;j+=3)screen[j]-=part.depth
}
// Accumulate projected areas with consistent winding. A double layer shines
// through a single layer, while the dark rear wires still show the cross-section.
function membranes(c,p,opacity) {
  const {n,m,screen:q}=p
  const span=Math.max(1,Math.floor(n/32))
  c.fillStyle=inks(c,p.colour)
  c.globalAlpha=clamp(opacity*.118)
  c.beginPath()
  for(let row=0;row<m-1;row+=2){
    for(let j=0;j<n-1;j+=span) {
      const a=3*(row*n+j), b=a+3*min(span,n-1-j), len=3*n*min(2,m-1-row)
      const area=(q[b]-q[a])*(q[a+len+1]-q[a+1])-(q[b+1]-q[a+1])*(q[a+len]-q[a])
      if (area<0)continue
      c.moveTo(q[a],q[a+1])
      c.lineTo(q[b],q[b+1])
      c.lineTo(q[b+len],q[b+len+1])
      c.lineTo(q[a+len],q[a+len+1])
      c.closePath()
    }
  }
  c.fill()
  c.globalAlpha=1
}
// Raised threads catch the light on the near side of an engraved sheet.
function relief(c,p,ink,line) {
  const {screen:q,n,m,weave}=p
  if(m<6||n<16)return
  const radial=weave===1||weave===3||weave===5||weave===8
  const spacing=[6,8,5,6,4,11,5,6,7,4][weave]
  const inc=Math.max(2,Math.round((radial?n:m)/spacing))
  c.beginPath()
  if(radial)for(let j=0;j<n-1;j+=inc)drawLine(c,q,j*3,3*n,m,1)
  else for(let j=0;j<m;j+=inc)drawLine(c,q,j*n*3,3,n,1)
  c.strokeStyle=wirePalette[p.colour][2]
  c.lineWidth=1.55*line
  c.globalAlpha=clamp(.34*ink)
  c.stroke()
  c.globalAlpha=1
}
function body(c,o,cam,material,phase,pulse) {
  const {unit,width}=cam
  const {parts,lights}=material
  const a=o.result===1?phase:0, size=1+.043*pulse
  const alpha=(o.contrast?1.36:1.10)*(o.section?.23:1)
  const line=width*(o.contrast?1.46:1.05)
  for(const p of parts)projectPart(p,cam,a,size)
  const order=parts.slice().sort((p,q)=>p.depth-q.depth)
  c.save()
  c.globalCompositeOperation='lighter'
  for(const side of [-1,1]){
    for(const p of order) {
      const ink=alpha*mix(p.alpha,p.alphaEnd,a)
      if (ink<=.02)continue
      if (side===1 && !o.section && material.detail>0)membranes(c,p,ink)
      wires(c,p,side,ink,line)
      if (side===1 && !o.section && material.detail>0)relief(c,p,ink,line)
    }
    if(side===-1) {
      c.globalCompositeOperation='source-over'
      if(!o.section)halo(c,0,0,unit*1.46,'0,14,19',[[0,.68],[.65,.21],[1,0]])
      for(const p of lights) {
        projectPart(p,cam,a,size)
        const [x,y]=p.screen
        const r=unit*mix(p.radius,p.end,a)
        if(r<.1)continue
        c.globalAlpha=o.section?.33:1
        halo(c,x,y,r*9,p.amber?warm:moon,[[0,.46],[.32,.21],[.8,.024],[1,0]])
        pearl(c,x,y,r,p.amber)
        c.globalCompositeOperation='lighter'
        star(c,x-r*.27,y-r*.29,r*.22,p.amber,true)
        c.globalCompositeOperation='source-over'
      }
      c.globalAlpha=1
      c.globalCompositeOperation='lighter'
    }
  }
  if(pulse)halo(c,0,0,unit*1.76,warm,[[0,.18*pulse],[.52,.07*pulse],[1,0]])
  c.restore()
}
function observation(c,o,material,cam) {
  if(o.soundOnly){listener(c,o,cam,material);return}
  const progress=clamp(o.progress??1)
  const phase=fade(impact-.175,impact+.175,progress)
  const pulse=o.result==null?0:fade(.31,.55,progress)*fade(.95,.55,progress)
  if(o.point)lattice(c,o,cam)
  body(c,o,cam,material,phase,pulse)
  if(o.guard===0||o.guard===1)ring(c,o,cam,fade(impact+.09,sealAt,progress))
  if(o.point){
    track(c,o,cam)
    labels(c,o,cam)
    const [x,y]=cam.project(...o.point)
    if(o.prior){
      const [a,b]=cam.project(...o.prior)
      if(Math.hypot(x-a,y-b)>1)needle(c,a,b,cam.ui,true)
    }
    needle(c,x,y,cam.ui,false,pulse)
  }
}


export function createScene(canvas, options={}) {
  const c=canvas.getContext('2d',{alpha:true})
  const o={...defaults,...options}
  let raf=0, dead=false, backdrop=null, construction=null, stamp=''
  let skyKey='', meshKey='', scale=1, level=1
  const origin=performance.now()
  let previous=0, samples=0, cost=0, recovery=0, step=0
  let slowTitle=0,posterTime=null
  const steps=[1200,1620,2160,Infinity]
  const attempted=new Set()

  function cap(tier) {
    return tier<0?(o.hero?[0,1090,830,685]:[0,2160,1440,1080])[-tier]:Infinity
  }
  // Measure presentation cadence, not the time spent merely queuing GPU
  // commands. Sacrifice atmospheric detail first, then raster density only
  // under sustained pressure. Test a finer tier once after a stable run.
  function budget(ms) {
    const elapsed=previous?ms-previous:0
    previous=ms
    if (o.quality==='max' || !o.motion || o.soundOnly || elapsed<6 || elapsed>(o.hero?1300:220))return
    samples++
    cost+=min(90,elapsed)
    const mean=cost/samples
    if (samples<(mean>54?3:mean>33?6:18))return
    samples=0
    cost=0
    if (mean>20 && level> -3){
      const side=min(canvas.width,canvas.height)
      do {level--} while(level<0 && level> -3 && cap(level)>=side)
      recovery=0
    } else if (mean<17.15) {
      recovery++
      // Bring very large title canvases up in stages. Avoid blocking the
      // first input on a multi-megapixel CPU raster before measuring a frame.
      const target=min(canvas.clientWidth,canvas.clientHeight)*window.devicePixelRatio
      if (o.hero && level>=0 && target>steps[step]){
        step++
        recovery=0
        return
      }
      if (level<2 && (level<1 || window.devicePixelRatio>1.15) &&
          !attempted.has(level+1) && recovery>=(level===1?2:10)) {
        level++
        attempted.add(level)
        recovery=0
      }
    } else recovery=0
  }
  function paint(now) {
    if(dead)return
    const w=canvas.clientWidth, h=canvas.clientHeight
    if (w<1||h<1)return
    const dpr=window.devicePixelRatio || 1
    const fixedTitle=o.hero&&(!o.motion||posterTime!=null)
    const tier=o.quality==='max'||(fixedTitle&&dpr>1.15)?2:fixedTitle?1:level
    const detail=max(0,tier)
    const limit=o.hero&&!fixedTitle&&o.quality!=='max'?min(steps[step],cap(tier)):cap(tier)
    const ratio=min(dpr,8192/max(w,h),sqrt(16777216/(w*h)),limit/min(w,h))
    const W=Math.round(w*ratio), H=Math.round(h*ratio)
    // Geometry is independent of both pixel density and palette. The sky
    // depends on raster size but not the selected material, view or contrast.
    const skyId=[W,H,detail,o.hero].join(',')
    const meshId=[detail,o.hero,o.kind,o.soundOnly].join(',')
    const signature=[skyId,meshId,o.contrast].join(',')
    if(!o.hero){
      const t=o.progress??1
      const active=o.result!=null||o.guard!=null
      const moment=!active||t<.31?0:t>=.95?1:t
      const frame=o.soundOnly?[signature,w,h,o.yaw,o.pitch]:
        [signature,w,h,o.yaw,o.pitch,o.zoom,o.section,o.point,o.prior,o.result,o.guard,moment]
      const id=frame.join('|')
      // A replay can spend many ticks on the same still. Never credit
      // skipped frames as successful renders in the adaptive budget.
      if(id===stamp){
        previous=0
        return
      }
      stamp=id
    } else {
      const id=signature+'|'+now
      if(id===stamp)return
      stamp=id
    }
    if (skyKey!==skyId) {
      if (canvas.width!==W)canvas.width=W
      if (canvas.height!==H)canvas.height=H
      scale=min(W,H)/1000
      skyKey=skyId
      backdrop??=document.createElement('canvas')
      // Every star lies within 492 units, with beams under 18 units.
      // On the title dust stops at 485 + 170 for its largest glow.
      // Keep the same coordinate origin for subpixel coverage and gradient
      // dithering. Avoid allocating the unused transparent far margins.
      const radius=(o.hero?660:520)*scale+2
      backdrop.width=min(W,Math.ceil(W/2+radius))
      backdrop.height=min(H,Math.ceil(H/2+radius))
      const layer=backdrop.getContext('2d')
      layer.setTransform(scale,0,0,scale,W/2,H/2)
      sky(layer,o.hero,detail)
      if(o.hero)engraving(layer,detail)
    }
    if(meshKey!==meshId){
      meshKey=meshId
      construction=o.hero?silk(detail):o.soundOnly?receiver(o.kind,detail):makeMaterial(o.kind,detail)
    }
    c.resetTransform()
    c.globalCompositeOperation='copy'
    // The 'copy' operation also clears pixels outside the source, so
    // transparent margins cannot leave trails after panning or zooming.
    const x=W-backdrop.width, y=H-backdrop.height
    const width=W-2*x, height=H-2*y
    c.drawImage(backdrop,x,y,width,height,x,y,width,height)
    c.globalCompositeOperation='source-over'
    c.setTransform(scale,0,0,scale,W/2,H/2)
    c.save()
    if(o.hero)heroPicture(c,construction,now/1000,scale)
    else observation(c,o,construction,camera(o,min(w,h),scale))
    c.restore()
    o.onPresent?.()
  }
  function tick(now) {
    raf=0
    if(dead || !o.hero || !o.motion)return
    if(posterTime!=null)return
    if(!document.hidden){
      // A decorative title must not monopolise input. After repeated very
      // slow frames at reduced detail (or native maximum), keep a sharp
      // still of the same scene. This policy never runs during experiments.
      const elapsed=previous?now-previous:0
      if(elapsed>80&&(level<=0||o.quality==='max'))slowTitle++
      else slowTitle=0
      if(slowTitle>=3){
        posterTime=max(0,now-origin)
        paint(posterTime)
        return
      }
      budget(now)
      // In a new document the frame timestamp can precede module evaluation.
      paint(max(0,now-origin))
    }else{previous=0;slowTitle=0}
    raf=requestAnimationFrame(tick)
  }
  function refresh() {
    if(dead)return
    const elapsed=o.motion?(posterTime??performance.now()-origin):0
    paint(elapsed)
    if(o.hero&&o.motion&&!raf&&posterTime==null)raf=requestAnimationFrame(tick)
  }
  // ResizeObserver initially reports the same rectangle just painted by
  // refresh(). Avoid submitting a second full title raster on that callback.
  const monitor=new ResizeObserver(()=>{
    if(!o.hero||!o.motion||!raf)refresh()
  })
  monitor.observe(canvas)
  function restore(){
    skyKey=stamp=''
    backdrop=null
    refresh()
  }
  canvas.addEventListener('contextrestored',restore)
  refresh()
  return {
    pick(x,y){return dead?null:pickPosition(canvas.getBoundingClientRect(),o,x,y)},
    plane(){return camera(o,1000,1).plane},
    set(patch) {
      if((patch.motion!=null&&patch.motion!==o.motion)||(patch.quality&&patch.quality!==o.quality)){
        slowTitle=0;posterTime=null;previous=0
      }
      if((patch.quality&&patch.quality!==o.quality)||(patch.hero!=null&&patch.hero!==o.hero)){
        level=1
        attempted.clear()
        previous=samples=cost=recovery=step=0
      }
      if (!o.hero && patch.progress!=null && patch.progress!==o.progress)budget(performance.now())
      else if(!o.hero)previous=0
      Object.assign(o,patch)
      refresh()
    },
    draw(ms=0){paint(ms)},
    destroy(){
      dead=true
      cancelAnimationFrame(raf)
      monitor.disconnect()
      canvas.removeEventListener('contextrestored',restore)
      backdrop=construction=null
    }
  }
}
