// Observable bodies for the play instrument. Coordinates are in the same
// right-handed space as the probe. There is no data about the laws here.
// A surface is a parametric sheet sampled at three states. Along each
// filament we store a 3D quadratic path, not a sequence of screen images.
const {sin,cos,abs,sign,floor,PI}=Math
const TAU=2*PI
const mix=(a,b,t)=>a+(b-a)*t
const sq=x=>x*x
const power=(x,a)=>sign(x)*Math.pow(abs(x),a)
const times=(n,fn)=>{for(let i=0;i<n;i++)fn(i,i*TAU/n)}

const manifestations = [
  ['Whole','Three parts'],['Folded','In bloom'],['Separate','Joined'],
  ['Hollow','Filled'],['Level','Raised'],['Single','Twin'],
  ['Fragments','Unbroken'],['Still','Rippled'],['Downward','Upward'],
  ['Wrapped','Unwound'],['Narrow','Wide']
].map(Object.freeze)
export function outcomes(kind=0) {return manifestations[kind%manifestations.length]}

// Different radial sections give different silhouettes, including faceted,
// fluted and asymmetric ones. Sections survive in the low-detail version.
const sections=[
  (u,h)=>1+.12*cos(3*u+3*h)*sq(cos(h)),
  (u,h)=>1-.37*abs(sin(2*u))+.15*sin(h),
  (u,h)=>.76+.16*cos(5*u)*cos(3*h)-.25*sin(3*h),
  (u,h)=>.80+.24*cos(4*u-2*h),
  (u,h)=>.83+.17*abs(cos(2*u)),
  (u,h)=>.78+.25*sin(2*h+2*u)+.13*cos(3*h),
  (u,h)=>.71+.39*abs(sin(3*u+h))**5,
  (u,h)=>.74+.29*sin(3*u+6*h),
  (u,h)=>.81+.18*sin(u-.3)+.17*cos(u*2+h),
  (u,h)=>.86+.12*cos(7*u)*cos(3*h)+.12*sin(4*h)
]
// The weave travels with the surface. Redistribute interior threads to
// emphasise pleats, scallops, reeds and alternating spiral bands. The four
// corners stay fixed. Shared boundaries still agree point for point.
function weave(u,v,form){
  const interior=1-v*v
  switch(form){
    case 1:return [u+.023*sin(4*TAU*u),v+.13*interior*sin(2*TAU*u)]
    case 2:return [u,v+.20*interior*cos(4*TAU*u+.71*v)]
    case 3:return [u+.19*sin(PI*u)*v,v]
    case 4:return [u,v*.67+v*v*v*.33]
    case 5:return [u+.14*sin(PI*u)*sin(PI*v),v]
    case 6:return [u,v+.12*interior*sin(6*TAU*u)]
    case 7:return [u+.024*sin(4*TAU*u),v+.12*sin(TAU*v)]
    case 8:return [u,v+.24*interior*cos(TAU*u+1.4*v)]
    case 9:return [u+.026*sin(4*TAU*u),v+.11*interior*sin(4*TAU*u+1.52*v)]
    default:return [u,v]
  }
}
function sample(n,m,at,form=0) {
  const a=new Float32Array(3*n*m), delta=new Float32Array(a.length), curve=new Float32Array(a.length)
  let k=0
  for(let i=0;i<m;i++) for(let j=0;j<n;j++){
    const [u,v]=weave(n>1?j/(n-1):0,m>1?2*i/(m-1)-1:0,form)
    const p=at(u,v,0), q=at(u,v,1), b=at(u,v,.5)
    for(let axis=0;axis<3;axis++){
      a[k]=p[axis]
      delta[k]=q[axis]-p[axis]
      curve[k]=4*b[axis]-2*(p[axis]+q[axis])
      k++
    }
  }
  return {n,m,a,delta,curve,screen:new Float32Array(a.length)}
}

export function makeMaterial(kind,detail) {
  const family=kind%11, form=floor(kind/11)%sections.length
  const section=sections[form]
  const density=[.72,1,1.55][detail]
  const parts=[], lights=[]
  const palette=['gold','aqua','sunrise','ice','jade','opal','rose','sea','dusk','leaf']
  const hue=(i=0)=>palette[(form*3+family+3*i)%palette.length]
  function surface(segments,lines,at,ink=hue(),span=3,alpha=1,alphaEnd=alpha) {
    const n=Math.max(5,Math.round(segments*density))+1
    const m=Math.max(4,Math.round(lines*density))
    // Keep a flat sheet regularly ruled. Corrugation itself is evidence.
    const style=family===7||segments<24?0:form
    const gap=span*density*[1,.80,1.53,.9,.82,1.3,1.5,.78,1.6,.86][style]
    parts.push({...sample(n,m,at,style),colour:ink,weave:style,density:Math.max(1,Math.round(gap)),
      alpha,alphaEnd})
  }
  function light(at,radius,amber=true,end=radius) {
    lights.push({...sample(1,1,(_,v,a)=>at(a)),radius,end,amber})
  }
  // A shell about an arbitrary centre. Truncating its latitude creates
  // two genuinely complementary surfaces instead of duplicating an image.
  function shell(at,radius,ink,angle=0,half=0,stature=1) {
    const p=[1,1.55,.85,.75,.53,1.3,1,.70,1,1][form]
    const s=sin(angle), c=cos(angle)
    surface(64,half?14:22,(u,v,a)=>{
      const lon=u*TAU+.27*v
      const lat=PI/2*(half ? half*(v+1)*.5 : v)
      const [X,Y,Z]=at(a)
      const r=radius(a)
      const width=section(lon,lat)*power(cos(lat),p)
      const x=r*width*power(cos(lon),p)
      const y=r*stature*power(sin(lat),p)
      const z=r*width*power(sin(lon),p)
      return [X+c*x-s*y,Y+s*x+c*y,Z+z]
    },ink,2,.89)
  }

  switch(family) {
    case 0: {
      // A common centre resolves into three independently placed bodies.
      // Two smaller buds grow as the first contracts and draws away.
      const bias=.17*form
      times(3,(i,u)=>{
        const dir=u+PI/2+bias
        const centre=a=>[1.16*a*cos(dir),1.15*a*sin(dir),-.15*a*cos(dir+.5)]
        const r=a=>i===0?1.12*Math.cbrt(1-2.2*a/3):1.12*Math.cbrt(.8*a/3)
        shell(centre,r,hue(i),bias-.23,0,[1,.79,1.07,1,.88,.73,1.12,1.16,.95,1.04][form])
        light(centre,i===0?.135:0,i!==1,.098)
      })
      break
    }
    case 1: {
      // A crown of sails pivots out from a common foot.
      const blades=[5,3,6,4,7,5,8,4,6,7][form]
      times(blades,(i,az)=>{
        surface(27,10,(t,v,a)=>{
          const profile=[1,1.8,.56,1.1,.63,.9,.73,1.24,.81,.6][form]
          const lift=sin(PI*t)**profile*(1+.16*sin(t*PI*(form%4+2)))
          const bend=(1-a)*(.13+.42*lift)+a*(1.66*t+.22*lift)
          const angle=az+.12*v+(.19+.07*form)*t
            +[0,.41,-.33,.26,.16,-.49,.31,.2,-.23,-.35][form]*lift
          const width=v*(.57+.014*form)*lift*section(az+v*.33,t)
          const tip=[.86,.93,.63,1.36,1.15,.45,.68,.33,1.27,.78][form]
          const y=mix(-1+2.15*t,-.42+lift*.59+t*tip,a)
          return [bend*cos(angle)-width*sin(angle),y-.28*v*v*lift+.15*sin(az*2)*t,
            bend*sin(angle)+width*cos(angle)]
        },hue(i%2),3)
      })
      light(a=>[0,-.8+.42*a,0],.09)
      break
    }
    case 2: {
      // Two bowls acquire a shared lip. Both rims have the same meridian.
      const angle=1.46+.58*cos(1.7*form)
      for (const side of [-1,1]) {
        const centre=a=>[-sin(angle)*side*.88*(1-a),cos(angle)*side*.88*(1-a),0]
        shell(centre,()=>.96,hue(side===1?0:1),angle,side,.98)
        light(centre,.067,side===1,.088)
      }
      break
    }
    case 3: {
      // A toroidal opening accepts a solid centre.
      surface(76,14,(t,v)=>{
        const u=TAU*t, latitude=PI*v
        const p=[1,1.7,.67,1.3,.5,.95,1,.88,.61,1][form]
        const r=1.21+.26*(section(u,.21)-.85)+(.21*section(u,latitude))*cos(latitude)
        return [r*power(cos(u),p),r*power(sin(u),p),.33*sin(latitude)+.36*sin(u*(form%4+1))]
      },hue(),3)
      shell(()=>[0,0,0],a=>a*.96,hue(1),.24)
      light(()=>[0,0,0],0,true,.126)
      break
    }
    case 4: {
      // A suspended platform and a lift with a visible vertical clearance.
      surface(56,12,(t,v)=>{
        const u=t*TAU, r=(1.12+.38*v)*section(u,v*.23)
        return [cos(u)*r,-.69-.10*v,sin(u)*r]
      },hue(1),3)
      const centre=a=>[0,-.6+1.29*a,0]
      shell(centre,()=>.72,hue(),0,0,[.59,1.23,.48,.92,.61,.75,.68,1,.54,.73][form])
      light(centre,.085)
      times(3+form%3,(i,u)=>{
        surface(9,4,(t,v,a)=>{
          const r=.43+.1*sin(t*PI)+.016*v
          return [r*cos(u),-.7+t*(.1+1.29*a),r*sin(u)]
        },hue(i%2),4,.08,.66)
      })
      break
    }
    case 5: {
      // One branching plume produces a companion at a different place.
      for(const sign of [1,-1]){
        const centre=a=>[sign*a*.98,0,sign*a*.12]
        surface(52,17,(t,v,a)=>{
          const [x,,z]=centre(a)
          const u=TAU*t, f=sign===1?1:a
          const theta=(u+v*1.16)*(1+.09*form), d=section(theta,v)
          const r=(.53+.16*sin(theta*3))*(.94+.21*v)*f*d
          return [x+r*cos(theta),(.94*sin(u)+.29*v)*f,z+r*sin(theta)]
        },hue(),3)
        light(centre,sign===1?.09:0,false,.09)
      }
      break
    }
    case 6: {
      // A series of separate arches closes into one continuous filament.
      const n=[4,3,5,6,4,3,5,7,4,6][form]
      times(n,(i,phase)=>{
        surface(24,12,(t,v,a)=>{
          const u=phase+TAU/n*(.5+(t-.5)*(.57+.43*a))
          const r=1.12+.19*v+.56*(section(u,v)-.83)
          const twist=[.83,-.94,.64,.42,.69,-.8,.34,.71,.51,-.33][form]
          return [r*cos(u),r*sin(u),.42*cos(u*(form%4+1)+v*twist)]
        },hue(i%2),3)
        const beacon=1.12+.56*(section(phase,0)-.83)
        light(()=>[beacon*cos(phase),beacon*sin(phase),.42*cos(phase*(form%4+1))],.043,i%2===0)
      })
      break
    }
    case 7: {
      // Waves in a membrane. Every point is displaced from its rest plane
      // along the same normal. Extrema of the deformed surface remain legible.
      const twist=.12*(form-4)
      const amplitude=.42+.045*(form%4)
      surface(70,32,(u,v,a)=>{
        const edge=.89+.28*(section(TAU*u,.4)-.8)
        const x=(u-.5)*2.75,z=v*1.42*edge
        const w=(3.1+.29*form)*(form%2?Math.hypot(x,z):x+.54*sin(2*z+twist))
        const y=amplitude*a*sin(w)*section(w*.71,.47*z)
        return [cos(twist)*x+sin(twist)*z,y-.22*z,-sin(twist)*x+cos(twist)*z]
      },hue(1),3)
      break
    }
    case 8: {
      // A rayed spire turns around a hinge in the transverse plane.
      const n=3+form%5
      times(n,(i,az)=>{
        surface(25,8,(t,v,a)=>{
          const taper=[1,2,.52,.88,1.4,.75,1.16,.41,.7,1.1][form]
          const fluting=(.78+.26*section(az+v,t))*(1+.29*sin((form%4+1)*TAU*t))
          const r=(1-t)**taper*(.84+.18*v)*fluting
          const twist=[0,1.6,-1,.72,1.34,-.62,2.63,-1.6,.3,.89][form]
          const angle=az+v*.68+t*twist
          const x=r*cos(angle),z=r*sin(angle)
          const y=-.72+2.24*t+.10*section(az,v)
          return [x,y*cos((1-a)*PI)-z*sin(PI*a),z*cos((1-a)*PI)+y*sin(PI*a)]
        },hue(i%2),3)
      })
      light(a=>[0,1.53*cos((1-a)*PI),1.53*sin(PI*a)],.082)
      break
    }
    case 9: {
      // Two swathes unroll from a spindle into a transversely spanning sail.
      for (const side of [-1,1]) {
        surface(76,14,(t,v,a)=>{
          const u=TAU*t*(1.15+form*.093)+.36*v
          const r=.76+.17*v+.29*cos((1+form%4)*PI*t)
          const x=mix(r*cos(u),1.65*(t-.5)*2,a)
          const arc=(.51+.19*sin(form))*sin(TAU*t*(1+form%4))+.41*v*section(u,t)
          const y=mix(2.5*(t-.5),arc,a)
          const z=mix(r*sin(u),.19*cos(u),a)
          return [side*x,y+.16*a*side,side*z]
        },hue(side===1?1:0),4)
      }
      break
    }
    case 10: {
      // An iris with a throat whose walls move as one piece.
      const height=1.17-.045*(form%3)
      const bend=[.1,-.14,.46,0,-.08,.29,.16,.31,.33,-.17][form]
      const width=(u,v,a)=>(.21+1.04*a)*section(u,v*.62)*(.85+bend*v*v)
      surface(70,23,(t,v,a)=>{
        const u=t*TAU+.48*v
        const radius=width(u,v,a)
        return [radius*cos(u),height*v+.12*sin(3*u),radius*sin(u)]
      },hue(),3)
      for (const side of [-1,1]){
        surface(60,4,(t,v,a)=>{
          const u=t*TAU
          const r=width(u,side,a)*(1.02+.04*v)
          return [r*cos(u),side*height+.12*sin(3*u),r*sin(u)]
        },hue(1),4)
      }
      break
    }
  }
  return {parts,lights,detail}
}
