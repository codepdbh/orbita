import * as T from 'three'
import {sleighPath,deerPath} from './paths.js'
import {batchParts,group,ball,box,pipe,ring,plaque,star,parcel,shiny,lit,gold,snow,red,dark} from './models.js'

const fur=0xb5642b, muzzle=0xffdda3, hoof=0x382032, antler=0x70361b

// Each joint owns its local geometry, so mirrored animals share the same rig.
function part(parent,x,y,z,build){
  const local=new T.Group()
  build(local)
  const result=batchParts(local)
  result.position.set(x,y,z)
  parent.add(result)
  return result
}

function deerRig(){
  const root=new T.Group()
  const body=part(root,0,.65,0,g=>{
    ball(g,fur,0,0,0,.474,.302,.27)
    ball(g,muzzle,.02,-.104,0,.418,.207,.239)
    ball(g,fur,.315,.193,0,.204,.366,.211).rotation.z=-.4
    ball(g,muzzle,.435,.168,0,.13,.259,.163).rotation.z=-.28
    ball(g,snow,-.47,.135,0,.156,.065,.076).rotation.z=-.56
    const collar=ring(g,red,.349,.275,0,.204,.053)
    collar.rotation.set(Math.PI/2,.345,0)
    ball(g,gold,.493,.206,.15,.067,.067,.067,shiny)
    for(const side of [-1,1]){
      for(let i=0;i<4;i++){
        ball(g,muzzle,-.29+i*.093,.116+(i%2)*.05,side*(.17+.04*Math.sin(i)),.034)
      }
    }
  })
  const head=part(body,.396,.513,0,g=>{
    ball(g,fur,0,0,0,.326,.31,.309)
    ball(g,muzzle,.214,-.094,0,.219,.17,.229)
    ball(g,0xff171c,.414,-.025,0,.098,.093,.109,shiny)
    ball(g,0xffc8ad,.465,.023,.059,.022,.022,.022,lit)
    for(const s of [-1,1]){
      ball(g,fur,-.157,.14,s*.295,.105,.093,.193).rotation.x=-s*.45
      ball(g,0xff9d80,-.1,.159,s*.324,.065,.065,.128).rotation.x=-s*.45
      ball(g,dark,.155,.044,s*.248,.06,.078,.054,shiny)
      ball(g,snow,.181,.076,s*.285,.019,.019,.019,lit)
      ball(g,0xf58762,.077,-.053,s*.293,.056,.033,.018)
      const branch=[[-.082,.195,.138],[-.107,.379,.223],[-.21,.47,.238],[-.226,.603,.247]]
      for(const path of [branch,[branch[1],[.001,.48,.255],[.021,.572,.259]],[branch[2],[-.325,.532,.26]]]){
        const points=path.map(([x,y,z])=>[x,y,z*s])
        pipe(g,antler,points,.041)
        ball(g,antler,...points.at(-1),.041)
      }
    }
  })
  head.name='head'
  body.name='body'
  const leg=part(root,0,0,0,g=>{
    ball(g,fur,0,-.12,0,.103,.183,.091)
    pipe(g,fur,[[0,-.16,0],[-.015,-.33,0],[0,-.463,0]],.055)
    ball(g,muzzle,0,-.402,0,.064,.046,.062)
    ball(g,hoof,.018,-.477,0,.087,.066,.075)
  })
  for(let i=0;i<3;i++)root.add(leg.clone())
  return root
}

function stride(actor,phase,flying=false){
  const body=actor.children[0],head=body.getObjectByName('head')
  body.position.y=.65+.016*Math.cos(2*phase)
  head.rotation.z=.055*Math.sin(phase)+.045
  head.rotation.y=-.37+.13*Math.sin(phase*.45)
  for(let i=0;i<4;i++){
    const leg=actor.children[i+1],front=i<2
    const cycle=phase+(i%2)*Math.PI+(front?0:Math.PI*.65)
    const lift=Math.max(0,Math.sin(cycle))
    const bend=flying?(front?.75:-.68)+.41*Math.cos(cycle):.34*Math.cos(cycle)
    leg.rotation.z=bend
    leg.position.set(front?.28:-.275,.542*Math.cos(bend)+.092*lift,(i%2?1:-1)*.14)
    leg.scale.y=1-.09*lift
  }
}

function makeSleigh(parent){
  const craft=group(parent,-.92,-.99,0)
  part(craft,0,0,0,g=>{
    const silhouette=[[-1,.99],[-.85,.44],[-.61,.28],[.532,.28],[.788,.405],[.886,.78],[.72,.729],[.425,.592],[-.32,.602],[-.58,.962]]
    plaque(g,red,silhouette,.765,.05)
    for(const sign of [-1,1]){
      const z=.424*sign
      pipe(g,gold,[[-.975,.978,z],[-.605,.951,z],[-.29,.622,z],[.366,.593,z],[.86,.79,z]],.042,shiny)
      pipe(g,gold,[[-1.065,.097,z],[-.786,.047,z],[.765,.047,z],[1.038,.133,z],[1.017,.32,z],[.906,.262,z]],.038,shiny)
      for(const x of [-.583,.455])pipe(g,gold,[[x-.08,.052,z],[x,.356,z]],.037,shiny)
      star(g,-.05,.458,z*1.063,.119)
      for(const x of [-.42,.31])ball(g,gold,x,.452,z*1.06,.032)
    }
    ball(g,0x137453,-.692,1.018,0,.371,.329,.327)
    parcel(g,-.754,1.22,-.042,.329,.25)
    parcel(g,-.488,1.176,.147,.251,-.14)
    ball(g,red,.087,.849,0,.395,.429,.339)
    ball(g,dark,.084,.718,0,.393,.087,.35)
    box(g,gold,.192,.718,.34,.15,.116,.032)
    // Face, beard and the curved pom-pom hat.
    ball(g,0xffba8c,.087,1.38,0,.338,.323,.329)
    ball(g,snow,.165,1.129,.182,.351,.318,.244)
    for(let i=0;i<=8;i++){
      const a=i*Math.PI/8
      ball(g,snow,.13+.311*Math.cos(a),1.291-.327*Math.sin(a),.196,.108,.148,.133)
    }
    for(const s of [-1,1]){
      ball(g,dark,.185+s*.109,1.432,.294-s*.028,.033,.047,.028)
      ball(g,snow,.174+s*.122,1.506,.299-s*.027,.078,.022,.032).rotation.z=-s*.16
      ball(g,0xff826c,.184+s*.181,1.343,.259-s*.053,.06,.041,.051)
      ball(g,snow,.211+s*.098,1.248,.401,.138,.073,.066).rotation.z=-s*.25
    }
    ball(g,0xff9070,.21,1.331,.416,.078)
    ball(g,red,.058,1.679,0,.341,.282,.319)
    pipe(g,red,[[.034,1.787,0],[-.197,1.884,0],[-.434,1.694,.01]],.14)
    ball(g,snow,-.47,1.621,.042,.131)
    ball(g,snow,.088,1.571,0,.401,.094,.381)
    pipe(g,red,[[.367,1.015,-.121],[.587,.959,-.103],[.704,1.028,.008]],.101)
    ball(g,snow,.662,1,-.035,.117)
    ball(g,0x027359,.776,1.05,0,.115)
  })
  const hand=part(craft,-.199,1.002,.307,g=>{
    pipe(g,red,[[0,0,0],[-.2,.08,.149],[-.265,.303,.17]],.109)
    ball(g,snow,-.251,.291,.168,.143,.081,.132)
    ball(g,0x087651,-.275,.436,.18,.117,.148,.116)
    ball(g,0x087651,-.174,.403,.187,.061,.084,.06)
  })
  return hand
}

export function winterCast(parent,sparkTexture){
  const cast=group(parent)
  const train=group(cast)
  const waving=makeSleigh(train)
  const lead=deerRig()
  train.add(lead)
  lead.scale.setScalar(.936)
  lead.position.set(1.04,-.742,0)
  part(train,0,0,0,g=>{
    for(const sign of [-1,1]){
      pipe(g,gold,[[-.135,.049,0],[.34,-.198,sign*.172],[1.337,.104,sign*.202]],.016,shiny)
    }
  })
  const trail=new T.Group()
  cast.add(trail)
  const glowMat=new T.SpriteMaterial({map:sparkTexture,color:0xffb637,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const shadowMat=new T.SpriteMaterial({map:sparkTexture,color:0x050718,transparent:true,opacity:.9,depthWrite:false})
  for(let i=0;i<30;i++)trail.add(new T.Sprite(glowMat))
  const herd=Array.from({length:3},()=>{
    const actor=lead.clone(), shadow=new T.Sprite(shadowMat)
    cast.add(shadow,actor)
    return {actor,shadow}
  })
  return function animate(t,w,h,portrait){
    // The sleigh travels in an ellipse, turning in depth at each end.
    const {phase,u,speed,size,x,y,scale}=sleighPath(t,w,h,portrait)
    train.position.set(x,-y,0)
    train.scale.setScalar(scale)
    train.rotation.set(.085,0,.063*Math.sin(phase*2),'ZXY')
    // Keep Santa's waving arm facing the viewer on the return flight.
    train.scale.x*=speed<0?-1:1
    train.rotation.y=-Math.atan2(.24*Math.abs(u),Math.abs(speed))*(speed<0?-1:1)
    waving.rotation.z=.34*Math.sin(t*5)-.06
    stride(lead,t*7,true)
    lead.position.y=-.734+.048*Math.sin(t*7)
    trail.children.forEach((spark,i)=>{
      const progress=(i/30+t*.92)%1
      const back=phase-.35*progress
      const offset=Math.cos(back)*(2.02+progress)*scale
      spark.position.set(w*.5+(w*.47-2.06*size)*Math.sin(back)-offset,
        -y+size*(-.47+.24*Math.cos(6*progress)+.28*Math.sin(i*23)), -size)
      spark.scale.setScalar(scale*(.12+.24*(i%4)/3)*(1-progress))
    })
    herd.forEach(({actor,shadow},i)=>{
      const {pos,foot,unit,left,heading,phase}=deerPath(i,t,w,h,portrait)
      actor.position.set(pos,-foot,unit)
      actor.scale.set(left?-unit:unit,unit,unit)
      actor.rotation.y=(left?1:-1)*Math.atan2(.408,Math.abs(heading)*3)
      stride(actor,phase)
      shadow.position.set(pos,-foot,-unit)
      shadow.scale.set(unit*2.53,unit*.443,1)
    })
  }
}
