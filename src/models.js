import land from 'world-atlas/land-110m.json'
import {feature} from 'topojson-client'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const tau = Math.PI*2
const dark = 0x171325, red = 0xd80922, gold = 0xffae26, snow = 0xfffaf7
const shiny = new T.MeshPhongMaterial({vertexColors:true, shininess:65, specular:0x5b4336})
const soft = new T.MeshPhongMaterial({vertexColors:true, shininess:14, specular:0x110e10})
const lit = new T.MeshBasicMaterial({vertexColors:true})

// Build the little sculptures once, then batch by finish for a handful of draw calls.
function item(parent,geometry,color,x,y,z,material=soft) {
  const object = new T.Mesh(geometry,material)
  object.userData.color = color
  object.position.set(x,y,z)
  parent.add(object)
  return object
}
function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z)
  parent.add(g)
  return g
}
function ball(p,c,x,y,z,w,h=w,d=w,m=soft){
  const o=item(p,new T.SphereGeometry(1,w>.11?36:12,w>.11?24:9),c,x,y,z,m)
  o.scale.set(w,h,d)
  return o
}
function box(p,c,x,y,z,w,h,d,r=.012,m=soft){
  return item(p,new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z,m)
}
function cylinder(p,c,x,y,z,top,base,h,m=soft){
  return item(p,new T.CylinderGeometry(top,base,h,48),c,x,y,z,m)
}
function pipe(p,c,pts,r,m=soft){
  const curve=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)))
  return item(p,new T.TubeGeometry(curve,Math.max(12,pts.length*2),r,8),c,0,0,0,m)
}
function ring(p,c,x,y,z,r,t,m=shiny){
  return item(p,new T.TorusGeometry(r,t,12,72),c,x,y,z,m)
}
function plaque(p,c,points,thickness=.03,bevel=.012,m=shiny){
  const shape=new T.Shape(points.map(pt=>new T.Vector2(...pt)))
  const geo=new T.ExtrudeGeometry(shape,{depth:thickness,bevelSegments:3,bevelThickness:bevel,bevelSize:bevel})
  geo.translate(0,0,-thickness/2)
  return item(p,geo,c,0,0,0,m)
}
function star(p,x,y,z,r,c=gold){
  const pts=Array.from({length:10},(_,i)=>{
    const a=i*Math.PI/5,s=r*(i%2?.46:1)
    return [Math.sin(a)*s,Math.cos(a)*s]
  })
  const g=group(p,x,y,z)
  plaque(g,c,pts,.02,r*.06)
  const inner=plaque(g,0xffef97,pts,.005,.002,lit)
  inner.scale.setScalar(.78)
  inner.position.z=.023
  return g
}

function parcel(p,x,y,z,s,a){
  const g=group(p,x,y,z)
  g.rotation.y=a
  g.scale.setScalar(s)
  box(g,0xaf0318,0,.42,0,1,.84,1,.04,shiny)
  box(g,red,0,.86,0,1.06,.24,1.06,.04,shiny)
  for(let i=0;i<2;i++){
    const b=group(g)
    b.rotation.y=i*Math.PI/2
    box(b,gold,0,.5,0,.18,1,1.08,.01,shiny)
    const bow=ring(b,gold,i?.17:-.17,1.1,0,.19,.046)
    bow.scale.y=.52
    bow.rotation.z=i?.47:-.47
  }
  ball(g,gold,0,1.08,0,.11,.1,.12,shiny)
}
function snowman(p){
  const g=group(p,.49,-.49,.245)
  g.rotation.y=-.34
  ball(g,snow,0,.157,0,.182,.203,.168)
  ball(g,snow,0,.417,0,.145,.137,.14)
  for(const s of [-1,1]){
    ball(g,dark,s*.057,.449,.127,.016)
    ball(g,0xff896c,s*.088,.41,.105,.027,.015,.01)
    pipe(g,0x603121,[[s*.12,.23,0],[s*.225,.319,0],[s*.28,.374,0]],.012)
    pipe(g,0x603121,[[s*.22,.31,0],[s*.22,.37,0]],.009)
  }
  for(let i=-2;i<=2;i++)ball(g,dark,i*.023,.375+.004*i*i,.133-.002*i*i,.0065)
  for(let i=0;i<3;i++)ball(g,dark,0,.096+.071*i,.166,.014)
  cylinder(g,0xff6a09,0,.416,.188,.002,.027,.13).rotation.x=Math.PI/2
  const hat=group(g,0,.518,0)
  hat.rotation.z=-.2
  cylinder(hat,dark,0,0,0,.165,.165,.021)
  cylinder(hat,dark,0,.07,0,.112,.098,.14)
  cylinder(hat,red,0,.035,0,.104,.104,.035)
  ring(g,red,0,.316,0,.125,.034,soft).rotation.x=1.57
  box(g,red,.1,.207,.145,.061,.25,.046).rotation.z=.22
  for(let i=0;i<5;i++)box(g,red,.103+i*.012,.075,.145,.007,.044,.01)
}
function pine(p,glows){
  const g=group(p,-.035,-.515,-.09)
  cylinder(g,0x522717,0,.2,0,.05,.07,.39)
  // Tiers of scalloped boughs with a separate, uneven snow cap.
  for(let i=0;i<6;i++){
    const y=.12+i*.172, r=.451-i*.062
    const h=i===5?.294:.367
    for(const cap of [0,1]){
      const geo=new T.CylinderGeometry(.005,r,h,96,12)
      const pos=geo.attributes.position
      for(let j=0;j<pos.count;j++){
        let x=pos.getX(j),z=pos.getZ(j),v=pos.getY(j)
        const a=Math.atan2(x,z)+i, t=Math.hypot(x,z)/r
        const wave=Math.cos(13*a)+.46*Math.sin(23*a)+.22*Math.cos(31*a)
        const radius=1+t*.066*wave-(cap?.109:0)+.17*(1-t)
        pos.setXYZ(j,x*radius,v+t*t*(-.024*wave+cap*(.013*Math.sin(17*a)+.006*Math.sin(57*a))),z*radius)
      }
      geo.computeVertexNormals()
      item(g,geo,cap?snow:(i%2?0x06412a:0x075637),0,y+h/2+cap*.039,0)
    }
    for(let j=0;j<11-i;j++){
      const a=(j+.36*i)*tau/(11-i)
      const x=r*Math.cos(a),z=r*Math.sin(a)
      const c=j%3?0xc40817:gold
      ball(g,c,x,y+.016,z,.038,.041,.038,shiny)
      cylinder(g,gold,x,y+.06,z,.009,.009,.014,shiny)
    }
  }
  const strand=[]
  for(let i=0;i<=225;i++){
    const t=i/225,a=t*tau*5+.4,r=.48-t*.399
    const pt=[Math.cos(a)*r,.124+t*.992+.042*Math.cos(a*3),Math.sin(a)*r]
    strand.push(pt)
    if(i%2===0){
      ball(g,0xfff4ad,...pt,.012,.012,.012,lit)
      glows.push([pt[0]-.035,pt[1]*.962-.515,pt[2]-.09,.11])
    }
  }
  pipe(g,0xffbc51,strand,.005,lit)
  star(g,0,1.315,0,.127)
  glows.push([-.035,.754,-.04,.61])
  g.scale.y=.962
}
function christmas(p,glows){
  pine(p,glows)
  snowman(p)
  parcel(p,-.508,-.485,.24,.255,.15)
  parcel(p,-.335,-.485,.44,.179,-.26)
  parcel(p,-.493,-.495,.486,.12,.18)
}
function heart(p,x,y,z,s,c){
  const g=group(p,x,y,z)
  g.scale.setScalar(s)
  const pts=Array.from({length:84},(_,i)=>{
    const t=i*tau/84
    return [Math.sin(t)**3,(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16]
  })
  plaque(g,c,pts,.22,.105)
  return g
}
function flower(p,x,y,z,s,c){
  const g=group(p,x,y,z)
  g.scale.setScalar(s)
  pipe(g,0x208044,[[0,0,0],[.04,-.23,0],[0,-.8,0]],.028)
  for(const dir of [-1,1]) ball(g,0x55b531,dir*.149,-.475,.01,.18,.069,.05).rotation.z=dir*.5
  for(let i=0;i<9;i++){
    const a=i*tau/9
    ball(g,c,-Math.sin(a)*.242,Math.cos(a)*.242,0,.112,.187,.09,shiny).rotation.z=a
  }
  ball(g,gold,0,0,.061,.154,.154,.102,shiny)
}
function face(g,r){
  for(const s of [-1,1]) {
    ball(g,dark,s*r*.34,.16*r,r*.94,r*.07,r*.119,r*.06)
    ball(g,0xff7c55,s*r*.56,-.1*r,r*.83,r*.133,r*.07,r*.038)
  }
  pipe(g,dark,[[-.35*r,-.18*r,r*.93],[0,-.36*r,r*.94],[.35*r,-.18*r,r*.93]],.034*r)
}
let planetMaterial
function earthMaterial(){
  if(planetMaterial)return planetMaterial
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=512
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#1388db'
  ctx.fillRect(0,0,1024,512)
  ctx.fillStyle='#6bc450'
  const continent=feature(land,land.objects.land).features[0]
  for(const polygon of continent.geometry.coordinates){
    ctx.beginPath()
    for(const loop of polygon){
      for(const [lon,lat] of loop)ctx.lineTo((lon+180)*1024/360,(90-lat)*512/180)
      ctx.closePath()
    }
    ctx.fill('evenodd')
  }
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  planetMaterial=new T.MeshPhongMaterial({map:texture,shininess:23,specular:0x384660})
  return planetMaterial
}

function centerpiece(p,type,glows){
  const g=group(p,0,.14,0)
  switch(type){
    case 'year':
      star(g,0,.12,0,.47)
      glows.push([0,.27,.11,.96])
      for(let i=-1;i<=1;i++)parcel(g,i*.336,-.63,i===0?.22:0,i===0?.38:.28,i*-.34)
      break
    case 'book':
      for(let i=0;i<3;i++){
        const b=group(g,0,-.54+i*.15,0)
        b.rotation.y=[.24,-.18,.08][i]
        box(b,0xffecbd,0,0,0,.99,.12,.62)
        const color=[0x078483,0xa63037,0x27549d][i]
        for(const s of [-1,1])box(b,color,0,.063*s,0,1.06,.03,.66)
        box(b,color,0,0,.32,1.06,.145,.052,.025)
        for(const s of [-1,1])box(b,gold,.407*s,0,.345,.034,.13,.01)
      }
      cylinder(g,dark,0,-.017,0,.284,.28,.28)
      box(g,0x24213a,0,.147,0,.82,.058,.82).rotation.y=.74
      pipe(g,gold,[[0,.19,0],[.484,.167,.08],[.49,-.08,.081]],.014)
      cylinder(g,gold,.49,-.131,.081,.018,.053,.125)
      star(g,0,.408,0,.145)
      break
    case 'atom':
      ball(g,red,0,0,0,.178,.178,.178,shiny)
      for(let i=0;i<3;i++){
        const a=group(g)
        a.rotation.z=i*Math.PI/3+.4
        a.rotation.x=.26
        const orbit=ring(a,0x77edff,0,0,0,.604,.017)
        orbit.scale.y=.415
        ball(a,gold,.604,0,0,.067,.067,.067,shiny)
      }
      break
    case 'heart':heart(g,0,.02,0,.502,0xf20e42);break
    case 'family':
      heart(g,-.238,.02,-.09,.36,0xfe2148).rotation.z=.19
      heart(g,.239,-.09,.19,.31,gold).rotation.z=-.21
      heart(g,.16,.407,.02,.142,0xff6593)
      break
    case 'flower':
      for(const s of [-1,1])flower(g,s*.427,-.125,0,.6,s>0?0xffa427:0xffcce4)
      flower(g,0,.167,.1,1,0xe23c95)
      break
    case 'bee':
      for(const s of [-1,1]){
        ball(g,0xb5eeff,.145,.239,s*.132,.104,.26,.068,shiny).rotation.z=-s*.48
        pipe(g,dark,[[-.24,.15,s*.08],[-.26,.3,s*.107],[-.31,.359,s*.14]],.012)
        ball(g,dark,-.31,.359,s*.14,.03)
      }
      for(let i=0;i<5;i++)ball(g,i%2?dark:gold,.002+i*.089,0,0,.139,.232-i*i*.005,.232-i*i*.005)
      {const head=group(g,-.215,0,.08);head.rotation.y=-.53
      ball(head,0xffb71a,0,0,0,.245);face(head,.245)}
      for(const s of [-1,1])flower(g,s*.37,-.416,.14,.35,s>0?snow:0xff6f99)
      break
    case 'smile':ball(g,0xffb609,0,0,0,.488,.488,.488,shiny);face(g,.488);break
    case 'water':
      item(g,new T.LatheGeometry([[0,-.49],[.13,-.47],[.26,-.407],[.347,-.306],[.382,-.18],[.37,-.059],[.309,.078],[.17,.283],[.05,.505],[0,.64]].map(a=>new T.Vector2(...a)),72),0x08adfd,0,0,0,shiny)
      for(let i=0;i<3;i++)ring(g,0x57dbff,0,-.559,i*.015,.294+i*.128,.017).rotation.x=1.57
      break
    case 'earth':
      ball(g,snow,0,0,0,.515,.515,.515,earthMaterial()).rotation.set(.035,-.34,-.13)
      ring(g,gold,0,0,0,.674,.014).rotation.set(1.27,.32,0)
      break
    case 'plant':
      cylinder(g,0xbd4722,0,-.431,0,.34,.264,.422)
      cylinder(g,0xe66735,0,-.244,0,.37,.37,.091)
      cylinder(g,0x4d2212,0,-.193,0,.323,.321,.018)
      pipe(g,0x238532,[[0,-.2,0],[-.02,.1,0],[.02,.4,0]],.023)
      for(let i=0;i<4;i++)ball(g,i%2?0x58b91c:0x138240,(i%2?1:-1)*.208,i*.122,.01,.261,.111,.106,shiny).rotation.z=i%2?.46:-.46
      break
    case 'chess':
      for(let i=0;i<2;i++){
        const piece=group(g,i?.295:-.16,-.628,i?.165:0)
        const c=i?0x171934:0xffeac2
        piece.scale.setScalar(i?.71:1)
        item(piece,new T.LatheGeometry([[0,0],[.3,0],[.297,.094],[.247,.15],[.247,.193],[.179,.25],[.125,.51],[.115,.623],[.217,.67],[.217,.72],[.148,.74],[.196,.93],[0,.93]].map(a=>new T.Vector2(...a)),64),c,0,0,0,shiny)
        ring(piece,gold,0,.155,0,.248,.017).rotation.x=1.57
        box(piece,gold,0,1.059,0,.073,.29,.07)
        box(piece,gold,0,1.085,0,.223,.062,.07)
      }
      break
    case 'rocket':
      g.rotation.z=-.39
      ball(g,snow,0,.054,0,.2,.488,.2,shiny)
      cylinder(g,red,0,.465,0,.013,.165,.279,shiny)
      ring(g,gold,0,.096,.18,.103,.018)
      ball(g,0x1268bb,0,.096,.173,.1,.1,.041,shiny)
      for(const s of [-1,1])ball(g,red,s*.189,-.235,0,.082,.197,.072).rotation.z=s*.424
      ball(g,gold,0,-.428,0,.105,.218,.105,lit)
      glows.push([-.18,-.32,0,.58])
      break
    case 'peace':
      ring(g,gold,0,0,0,.514,.047)
      for(const s of [-1,1])pipe(g,gold,[[0,0,0],[s*.369,-.36,0]],.043,shiny)
      cylinder(g,gold,0,0,0,.042,.042,1.01,shiny)
      break
    case 'pumpkin':
      for(let i=0;i<10;i++)ball(g,0xf65908,.291*Math.sin(tau*i/10),-.2,.291*Math.cos(tau*i/10),.227,.421,.23,shiny)
      pipe(g,0x487021,[[0,.125,0],[0,.31,0],[.133,.413,0]],.06)
      for(const s of [-1,1])plaque(g,dark,[[s*.199,-.03],[s*.088,-.173],[s*.302,-.15]]).position.z=.493
      pipe(g,dark,[[-.272,-.26,.43],[-.156,-.348,.456],[0,-.306,.511],[.156,-.348,.456],[.272,-.26,.43]],.032)
      break
    case 'balloon':
      for(let i=0;i<3;i++){
        const x=(i-1)*.325,y=i===1?.242:0,z=i===1?.21:0
        ball(g,[red,gold,0x11a9f2][i],x,y,z,.223,.28,.23,shiny)
        pipe(g,snow,[[x,y-.258,z],[x*.72,-.43,z],[0,-.64,0]],.006)
      }
  }
  for(let i=0;i<6;i++){
    const a=i*tau/6+.18
    star(p,Math.sin(a)*.719,.12+Math.cos(a)*.564,-.2,.045+.015*(i%2))
  }
}

export {group,ball,box,cylinder,pipe,ring,plaque,star,parcel,heart,shiny,lit,soft,gold,snow,red,dark}

export function sculpture(type){
  const root=new T.Group(), glows=[]
  if(type==='christmas') christmas(root,glows)
  else centerpiece(root,type,glows)
  return {batch:batchParts(root),glows}
}

export function batchParts(root){
  const batch=new T.Group()
  root.updateMatrixWorld()
  const buckets=new Map()
  root.traverse(o=>{
    if(!o.isMesh)return
    let geom=o.geometry
    geom.applyMatrix4(o.matrixWorld)
    if(geom.index)geom=geom.toNonIndexed()
    const rgb=new Float32Array(geom.attributes.position.count*3)
    const color=new T.Color(o.userData.color)
    for(let i=0;i<rgb.length;i+=3)color.toArray(rgb,i)
    geom.setAttribute('color',new T.BufferAttribute(rgb,3))
    if(!buckets.has(o.material))buckets.set(o.material,[])
    buckets.get(o.material).push(geom)
  })
  for(const [m,geometries] of buckets){
    const mesh=new T.Mesh(mergeGeometries(geometries),m)
    mesh.castShadow=true
    mesh.receiveShadow=m===soft
    batch.add(mesh)
  }
  return batch
}
