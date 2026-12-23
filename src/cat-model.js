import * as T from 'three'

const tau = Math.PI * 2
const ivory = 0xfff6e7
const graphite = 0x463f46
const bean = 0x412d38
const satin = new T.MeshStandardMaterial({vertexColors:true, roughness:.92})
const wool = new T.MeshLambertMaterial({vertexColors:true, side:T.DoubleSide})
// Both faces of each strand are lit from the same outward coat normal.
wool.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
    '#include <normal_fragment_begin>\nnormal *= faceDirection;')
}
const materials = new Map()
const sphere = new T.SphereGeometry(1,32,22)
const tint = hex => new T.Color(hex)
const smooth = (a,b,n) => T.MathUtils.smoothstep(n,a,b)
const bell = x => Math.exp(-x*x)

function material(color,finish='matte'){
  const key = color + finish
  if(!materials.has(key)){
    materials.set(key,finish==='glow' ? new T.MeshBasicMaterial({color})
      : new T.MeshStandardMaterial({color,roughness:finish==='glass' ? .17 : .82}))
  }
  return materials.get(key)
}
function put(parent,object,x=0,y=0,z=0){
  object.position.set(x,y,z)
  parent.add(object)
  return object
}
function group(parent,x,y,z){return put(parent,new T.Group(),x,y,z)}
function oval(parent,color,x,y,z,w,h=w,d=w,finish){
  const obj=put(parent,new T.Mesh(sphere,material(color,finish)),x,y,z)
  obj.scale.set(w,h,d)
  return obj
}
function curve(parent,color,points,radius){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const geo=new T.TubeGeometry(path,18,radius,6)
  return put(parent,new T.Mesh(geo,material(color)))
}

// The white blaze splits the tabby cap. The marks on either cheek differ in
// size and height, with a darker patch below the eye on the viewer's right.
function markings(x,y,z){
  const a=Math.abs(x)
  const noise=.013*Math.sin(146*x+13*y)+.008*Math.sin(53*x-221*y)+.004*Math.cos(317*z)
  const edge=a-.117+.074*y+noise+.015*Math.sin(y*16)
  const temple=y+.027+.047*x+.046*Math.sin(x*7)+noise
  let mask=smooth(-.032,.06,edge)*smooth(-.1,.088,temple)
  mask=Math.max(mask,smooth(.05,.41,-z)*smooth(-.31,.11,y))
  const cheek=(x>0?.84:.4)*smooth(.26,.44,a)*smooth(-.24,-.07,y+noise)*smooth(-.04,.15,z)
  const fur=tint(ivory).lerp(tint(0x998f87),Math.max(mask,cheek))
  const track=a+.032*Math.sin(y*11+.5)+.14*y+noise*.58
  const stripes=bell((track-.18)/.034)+bell((track-.313)/.049)+bell((track-.466)/.061)
  const lines=bell((y+.087-(a-.36)*.41+noise)/.025)+bell((y+.19-(a-.32)*.38+noise)/.032)
  const brow=bell((y-.096-(a-.25)*.37+noise)/.056)*smooth(.23,.41,a)
  const dark=mask*stripes*smooth(.065,.355,y)+cheek*lines+.68*brow
  return fur.lerp(tint(graphite),Math.min(.93,dark)).multiplyScalar(.98+noise*3)
}

// Tapered short strands follow the surface normals. A fixed seed keeps the
// coat continuous between frames and identical in the pre-rendered poses.
function plush(parent,x,y,z,rx,ry,rz,paint,count,length,face=false){
  const segments=face?144:48
  const geo=new T.SphereGeometry(1,segments,segments*.67|0)
  const pos=geo.attributes.position
  const colors=new Float32Array(pos.count*3)
  for(let i=0;i<pos.count;i++){
    const v=pos.getY(i)
    const u=pos.getX(i)*rx*(face?1-.105*v:1)
    const w=pos.getZ(i)*rz
    pos.setXYZ(i,u,v*ry,w)
    paint(u,v*ry,w).toArray(colors,i*3)
  }
  geo.setAttribute('color',new T.BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const base=put(parent,new T.Mesh(geo,satin),x,y,z)
  let seed=537
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const vertices=[], normals=[], shades=[]
  for(let i=0;i<count;i++){
    const v=random()*2-1, angle=random()*tau, r=Math.sqrt(1-v*v)
    const u=r*Math.cos(angle), w=r*Math.sin(angle)
    const start=new T.Vector3(u*rx*(face?1-.105*v:1),v*ry,w*rz)
    const n=new T.Vector3(u/rx,v/ry,w/rz).normalize()
    const side=new T.Vector3(-w,0,u).normalize().multiplyScalar(length*(.07+.16*random()))
    const end=start.clone().addScaledVector(n,length*(.25+.71*random()))
    end.y-=length*(.5+.5*random())
    end.x+=length*(u*.41+random()*.5-.25)
    const color=paint(start.x,start.y,start.z).multiplyScalar(.82+random()*.36)
    start.addScaledVector(n,-.0022)
    vertices.push(...start.clone().sub(side),...start.add(side),...end)
    for(let j=0;j<3;j++){
      normals.push(n.x,n.y,n.z)
      shades.push(color.r,color.g,color.b)
    }
  }
  const coat=new T.BufferGeometry()
  for(const [name,values] of Object.entries({position:vertices,normal:normals,color:shades})){
    coat.setAttribute(name,new T.Float32BufferAttribute(values,3))
  }
  put(base,new T.Mesh(coat,wool))
  return base
}

function ear(head,side){
  const joint=group(head,side*.392,.31,-.008)
  const outline=new T.Shape()
  outline.moveTo(-.244,-.026)
  outline.bezierCurveTo(-.186,.162,.019,.395,.119,.408)
  outline.bezierCurveTo(.19,.416,.239,.119,.149,-.098)
  outline.quadraticCurveTo(-.035,-.192,-.244,-.026)
  function layer(color,z,scale,round){
    const geo=new T.ExtrudeGeometry(outline,{depth:.038,bevelSize:round,bevelThickness:round,bevelSegments:5,curveSegments:20})
    const part=put(joint,new T.Mesh(geo,material(color)),.049*(1-scale),.116*(1-scale),z)
    part.scale.set(scale,scale,1)
  }
  layer(0x766c69,-.016,1,.049)
  layer(0xf2dac9,.047,.887,.023)
  layer(0xd28b85,.081,.745,.017)
  layer(0xf4b7a6,.101,.565,.01)
  for(let i=0;i<6;i++){
    const tuft=oval(joint,ivory,-.17+.047*i,.026+.04*Math.sin(i),.15,.024,.111-i*.008,.028)
    tuft.rotation.z=.58-.25*i
  }
  joint.scale.x=side
  return joint
}

function eye(head,side){
  const lid=group(head,side*.236,.004,.464)
  lid.rotation.y=side*.212
  const iris=group(lid,0,0,0)
  oval(iris,0x3c3035,0,0,.005,.14,.139,.066)
  oval(iris,0x33516c,0,-.002,.017,.127,.126,.073)
  oval(iris,0x78b9d1,0,-.017,.04,.116,.108,.067)
  oval(iris,0xa5dbec,0,-.038,.06,.102,.081,.05)
  const pupil=group(iris,-side*.011,.012,.078)
  oval(pupil,0x111420,0,0,0,.083,.1,.046,'glass')
  oval(pupil,0xffffff,-.027,.043,.044,.029,.025,.012,'glow')
  oval(pupil,0xf6faff,.044,-.041,.038,.013,.013,.009,'glow')
  const closed=curve(lid,0x4b3131,[[-.129,.002,.071],[0,-.034,.084],[.129,.007,.071]],.014)
  return (open,lookX,lookY)=>{
    iris.visible=open>.09
    closed.visible=!iris.visible
    iris.scale.y=Math.max(.03,open)
    pupil.position.set(lookX*.012-side*.011,.01+lookY*.009,.079)
  }
}

function face(head){
  plush(head,0,0,0,.645,.512,.502,markings,18600,.033,true)
  const eyes=[], ears=[]
  for(const side of [-1,1]){
    ears.push(ear(head,side))
    eyes.push(eye(head,side))
    oval(head,0xfff6ea,.113*side,-.157,.466,.151,.122,.093)
    oval(head,0xf8dbcb,.349*side,-.161,.391,.071,.027,.012).rotation.y=side*.46
    for(let i=0;i<3;i++){
      const y=-.14-.042*i
      oval(head,0x977269,side*(.147+.028*(i%2)),y+.009,.553,.009)
      curve(head,0xfff8ef,[[side*.18,y,.525],[side*.42,y+.032,.558],[side*(.753-.039*i),y+.046-.05*i,.482]],.0047)
    }
    curve(head,0x654345,[[0,-.198,.56],[side*.049,-.224,.56],[side*.099,-.216,.557]],.008)
  }
  const nose=group(head,0,-.102,.55)
  oval(nose,0x6c3937,0,.003,0,.071,.046,.031)
  oval(nose,0xcb7c70,0,.011,.009,.061,.033,.029)
  oval(nose,0xc57065,0,-.012,.011,.038,.04,.026)
  oval(nose,0xffc5b2,-.012,.025,.039,.018,.006,.004)
  curve(head,0x654345,[[0,-.134,.568],[0,-.17,.568],[0,-.202,.56]],.007)
  return {eyes,ears}
}

function foreleg(body,s){
  const arm=group(body,s*.166,.557,.23)
  const pattern=(x,y,z)=>tint(ivory).lerp(tint(0x8c817a),
    s>0?smooth(-.01,.105,y+z*.11+x*.68)*smooth(-.085,.058,x)*(.73+.23*Math.cos(48*y)):0)
  plush(arm,0,-.18,0,.139,.27,.15,pattern,1100,.021)
  const paw=group(arm,0,-.431,.085)
  oval(paw,ivory,0,0,0,.17,.122,.186)
  for(let j=-1;j<=1;j++){
    oval(paw,ivory,.088*j,-.018,.117-.017*Math.abs(j),.079,.097,.101)
    oval(paw,bean,.084*j,-.108,.099-.019*Math.abs(j),.031,.018,.042)
  }
  oval(paw,bean,0,-.123,-.021,.081,.019,.06)
  return {arm,paw}
}

function tail(body){
  const steps=52,sides=18
  const tube=new T.CylinderGeometry(1,1,1,sides,steps,true)
  const pos=tube.attributes.position, normal=tube.attributes.normal
  const shades=new Float32Array(pos.count*3)
  for(let i=0;i<pos.count;i++){
    const u=Math.floor(i/(sides+1))/steps
    const bands=smooth(-.5,.6,Math.sin(u*24+.3))
    tint(0x3b3540).lerp(tint(0x847b77),bands*(1-smooth(.65,.95,u))).toArray(shades,3*i)
  }
  tube.setAttribute('color',new T.BufferAttribute(shades,3))
  put(body,new T.Mesh(tube,satin))
  return t=>{
    const lift=.43+.48*Math.sin(t*2.38)
    let x=-.26, y=.214
    for(let i=0;i<=steps;i++){
      const u=i/steps
      const angle=-.61+1.13*u+lift*smooth(.31,.95,u)
      x-=.81/steps*Math.cos(angle)
      y+=.81/steps*Math.sin(angle)
      const radius=(.096-.013*u)*Math.sqrt(1-Math.max(0,(u-.9)*10)**2)
      for(let j=0;j<=sides;j++){
        const a=j*tau/sides,k=i*(sides+1)+j
        const nx=Math.sin(angle)*Math.cos(a),ny=Math.cos(angle)*Math.cos(a),nz=Math.sin(a)
        pos.setXYZ(k,x+nx*radius,y+ny*radius,-.13+.17*u+nz*radius)
        normal.setXYZ(k,nx,ny,nz)
      }
    }
    pos.needsUpdate=normal.needsUpdate=true
  }
}

function crown(head){
  const root=group(head,0,.472,.127)
  root.rotation.z=-.092
  const points=[]
  for(let i=0;i<13;i++){
    const a=tau*i/12
    const h=i%2?.094:.218
    points.push([.193*Math.sin(a),h,.193*Math.cos(a)])
    if(i%2===0)oval(root,0xffed9a,...points.at(-1),.023)
  }
  const vertices=[]
  for(let i=0;i<12;i++){
    const [x,y,z]=points[i],[a,b,c]=points[i+1]
    vertices.push(x,0,z,a,0,c,x,y,z, x,y,z,a,0,c,a,b,c)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({color:0xffbd26,side:T.DoubleSide,roughness:.25})
  put(root,new T.Mesh(geo,mat))
  const band=put(root,new T.Mesh(new T.TorusGeometry(.194,.022,10,48),material(0xffca38)),0,.025,0)
  band.rotation.x=Math.PI/2
  oval(root,0xff244e,0,.106,.195,.037,.045,.022,'glass')
  return root
}

export function makeCat(scene){
  const body=group(scene,0,0,0)
  const head=group(body,0,1.132,.025)
  const {ears,eyes}=face(head)
  const tiara=crown(head)
  const cream=()=>tint(ivory)
  plush(body,0,.533,-.064,.457,.53,.4,cream,6900,.038)
  for(const s of [-1,1]){
    oval(body,0xf7ede0,.325*s,.265,-.081,.218,.257,.281)
    oval(body,ivory,.375*s,.114,.072,.144,.101,.197)
  }
  const {arm,paw}=foreleg(body,-1)
  const wrist=new T.Quaternion(), handRotation=new T.Euler()
  foreleg(body,1)
  const sway=tail(body)
  const ground=put(scene,new T.Mesh(new T.PlaneGeometry(2.1,.31),
    new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 v; void main(){float w=length((v-.5)*2.);gl_FragColor=vec4(.005,.018,.074,.8*(1.-smoothstep(.12,1.,w)));}'
    })),0,.012,-.73)

  return function pose({time:t,party,elapsed,pet,lookX=0,lookY=0,reduced=false}){
    const s=Math.sin
    const greeting=pet<2.35
    const dance=party&&elapsed<7.2
    const active=dance||greeting
    const phase=active?(greeting?pet:elapsed):0
    const duration=greeting?2.35:7.2
    const wave=reduced?(active?1:0):smooth(0,.34,phase)*smooth(0,.39,duration-phase)
    const step=phase%.82/.82
    const jump=dance&&!reduced ? .29*4*step*(1-step)*wave : 0
    const breathing=.013*s(t*2.23)
    const blink=Math.min(Math.abs(t%4.7-2.12),Math.abs(t%7.93-3.61))
    const openness=reduced?1:greeting&&pet>.25&&pet<1.05?0:smooth(.018,.136,blink)
    body.position.y=jump
    body.scale.set(1,1+breathing-jump*.053,1)
    body.rotation.z=wave*.064*s(phase*7.67)
    ground.scale.x=1-jump*.55
    head.rotation.set(-.047-.06*s(t*1.18)-.13*lookY,.11+.14*s(t*.89)+lookX*.33,
      -.044+.056*s(t*1.64)+wave*.165*s(phase*5.9),'YXZ')
    head.position.y=1.132+breathing*.54
    eyes.forEach(move=>move(openness,lookX,lookY))
    ears.forEach((ear,i)=>{
      const flick=smooth(.948,1,Math.sin(1.44*t+i*2.8))
      ear.rotation.z=(i?1:-1)*(-.046-.174*flick*s(t*21))
    })
    arm.rotation.set(-2.19*wave,-.61*wave,wave*(.79+.34*s(phase*9.1)),'YZX')
    // Rotate the wrist independently to show the pads during the wave.
    handRotation.set(-1.64*wave,.14*wave,wave*(.38+.61*s(phase*9.1)),'ZXY')
    wrist.setFromEuler(handRotation)
    paw.quaternion.copy(arm.quaternion).invert().multiply(wrist)
    tiara.visible=party
    sway(t)
  }
}
