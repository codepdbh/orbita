import * as T from 'three'
import {sculpture} from './models.js'
import {visitors} from './visitors.js'

const tau=Math.PI*2
const glass=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`
  varying vec3 v;
  void main(){v=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
  fragmentShader:`
  varying vec3 v;
  float spot(vec3 n,vec3 center,float width,float height){
    vec3 c=normalize(center);
    vec3 axis=normalize(vec3(c.y,-c.x,0.));
    vec3 d=n-c;
    return exp(-pow(dot(d,axis)/width,2.)-pow(dot(d,cross(c,axis))/height,2.)-dot(d,d)*5.);
  }
  void main(){
    vec3 n=normalize(v);
    float z=max(n.z,0.);
    float rim=pow(1.-z,3.);
    float band=exp(-pow((z-.21)*19.,2.))+.5*exp(-pow((z-.33)*40.,2.));
    float reflection=spot(n,vec3(-.51,.71,.47),.258,.066)
      +.7*spot(n,vec3(.88,.27,.41),.21,.065)
      +.54*spot(n,vec3(-.93,-.23,.21),.18,.038)
      +.5*spot(n,vec3(.56,-.78,.17),.2,.035);
    float g=sin(12.*n.x+3.*n.y)*.5+.5;
    vec3 color=mix(vec3(.64,.78,1.),vec3(1.,.8,.54),g*.82);
    color=mix(color,vec3(1.),min(1.,reflection*1.8+band*.66));
    float alpha=.048+.9*rim+.37*band+reflection*.96+.11*pow(max(n.y,0.),3.);
    gl_FragColor=vec4(color,min(1.,alpha));
  }`
})

function pedestal(scene,winter) {
  function part(shape,mat,y){
    const o=new T.Mesh(shape,mat)
    o.position.y=y
    scene.add(o)
    return o
  }
  const gold=new T.MeshPhongMaterial({color:0xe7a13a,shininess:34,specular:0xffffdd})
  const wood=new T.MeshPhongMaterial({color:0x401f19,shininess:19,specular:0x442526})
  wood.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float u=vViewPosition.x;
      float v=vViewPosition.y;
      float grain=sin(v*590.+2.*sin(12.*u+v*70.)+sin(u*6.+v*71.));
      diffuseColor.rgb*=.62+.15*grain+.18*sin(v*142.+sin(24.*u+v*22.)*2.);
    `)
  }
  const profile=[[0,-.948],[.914,-.948],[.954,-.938],[.96,-.903],[.951,-.877],[.921,-.862],[.892,-.724],[.874,-.694],[.834,-.692],[.825,-.645],[.807,-.601],[0,-.601]]
  part(new T.LatheGeometry(profile.map(pt=>new T.Vector2(...pt)),128),wood,0)
  for(const [r,h,t] of [[.923,-.866,.013],[.916,-.843,.005],[.862,-.693,.01],[.821,-.628,.018],[.811,-.601,.008]]){
    part(new T.TorusGeometry(r,t,12,128),gold,h).rotation.x=Math.PI/2
  }
  const ground=part(new T.SphereGeometry(1,100,50),new T.MeshPhongMaterial({color:winter?0xe0d8e5:0x183876,specular:0x212535}),-.601)
  ground.scale.set(.81,.141,.81)
  ground.receiveShadow=true
  const pos=ground.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i)
    pos.setY(i,pos.getY(i)*(1+.11*Math.sin(x*15)*Math.cos(z*12)+.032*Math.sin(50*x+z*21)))
  }
  ground.geometry.computeVertexNormals()
}

function sparkleTexture(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=64
  const ctx=canvas.getContext('2d')
  const gradient=ctx.createRadialGradient(32,32,0,32,32,32)
  for(const [t,a] of [[0,1],[.1,.85],[.3,.29],[.6,.08],[1,0]])gradient.addColorStop(t,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=gradient
  ctx.fillRect(0,0,64,64)
  return new T.CanvasTexture(canvas)
}

export function createGlobe(host,reduced){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  host.append(renderer.domElement)
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-1.079,1.079,1.079,-1.079,.1,20)
  camera.position.set(0,.534,6)
  camera.lookAt(0,0,0)
  const sun=new T.DirectionalLight(0xffe7c6,2.05)
  sun.position.set(-3,4,3)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-1.2,right:1.2,bottom:-1.2,top:1.2,near:3,far:9})
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.normalBias=.004
  sun.shadow.bias=-.00032
  sun.shadow.radius=3
  const edge=new T.DirectionalLight(0xb0cdff,1.84)
  edge.position.set(2,3,-3)
  const warm=new T.PointLight(0xffab46,.44,1.8)
  warm.position.set(-.45,.59,.59)
  scene.add(new T.HemisphereLight(0xfffaff,0xa3adff,1.12),sun,edge,warm)
  const shell=new T.Mesh(new T.SphereGeometry(1,128,96,0,tau,0,Math.acos(-.605)),glass)
  shell.renderOrder=3
  scene.add(shell)
  const base=new T.Group()
  scene.add(base)
  const flecks=new T.BufferGeometry()
  const xyz=new Float32Array(460*3)
  for(let i=0;i<xyz.length;i+=3){
    const r=Math.sqrt(Math.random())*.98,a=Math.random()*tau
    xyz[i]=r*Math.cos(a)
    xyz[i+1]=Math.random()*1.6-.6
    xyz[i+2]=r*Math.sin(a)
  }
  flecks.setAttribute('position',new T.BufferAttribute(xyz,3))
  const texture=sparkleTexture()
  const exterior=visitors(document.querySelector('#outside'),texture)
  const snow=new T.Points(flecks,new T.PointsMaterial({size:.035,map:texture,transparent:true,opacity:.96,depthWrite:false}))
  snow.renderOrder=2
  scene.add(snow)
  const light=new T.SpriteMaterial({map:texture,color:0xff9a21,transparent:true,opacity:.86,blending:T.AdditiveBlending,depthWrite:false})
  let model, lastType, target=0, angle=0, drag, shake=0, active=true, dirty=true, last=0
  function resize(){
    const width=Math.min(host.offsetWidth*Math.max(1.5,devicePixelRatio),1050)
    renderer.setSize(width,width,false)
    snow.material.size=width*.014
    dirty=true
  }
  new ResizeObserver(resize).observe(host)
  resize()
  function change(type){
    exterior.change(type)
    if(model){
      scene.remove(model)
      model.traverse(o=>{if(o.isMesh)o.geometry.dispose()})
    }
    const {batch,glows}=sculpture(type)
    model=batch
    for(const [x,y,z,s] of glows){
      const halo=new T.Sprite(light)
      halo.position.set(x,y,z)
      halo.scale.set(s,s,1)
      model.add(halo)
    }
    scene.add(model)
    const winter=type==='christmas'||type==='year'
    if(winter!==lastType){
      base.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
      base.clear()
      pedestal(base,winter)
      lastType=winter
    }
    snow.material.color.set(winter?0xffffff:0xffdb64)
    target=angle=0
    shake=reduced?0:.4
    dirty=true
  }
  function spin(){
    target+=tau
    shake=1
    if(reduced){target=angle=(angle+Math.PI/4)%tau;shake=0}
    dirty=true
  }
  host.onpointerdown=e=>{
    host.setPointerCapture(e.pointerId)
    drag={x:e.clientX,start:angle,distance:0}
    target=angle
  }
  host.onpointermove=e=>{
    if(!drag)return
    const dx=e.clientX-drag.x
    drag.distance=Math.max(drag.distance,Math.abs(dx))
    target=angle=drag.start+dx/host.clientWidth*tau
    shake=reduced?0:.58
    dirty=true
  }
  host.onpointerup=()=>{if(drag?.distance<5)spin();drag=null}
  host.onpointercancel=()=>{drag=null}
  host.onclick=e=>{if(e.detail===0)spin()}
  function frame(t){
    requestAnimationFrame(frame)
    if(!model||!active||(!dirty&&t-last<32))return
    const dt=Math.min((t-last)/1000,.06)
    last=t
    exterior.draw(dt,reduced)
    if(!dirty&&reduced)return
    dirty=false
    shake=Math.max(0,shake-dt*.55)
    angle+=(target-angle)*(1-Math.exp(-dt*3.3))
    model.rotation.y=angle+(reduced||drag?0:.085*Math.sin(t*.00062))
    snow.rotation.y=angle+(reduced?0:t*.0001)
    light.opacity=reduced?.85:.82+.16*Math.sin(t*.003)
    for(let i=0;i<xyz.length;i+=3){
      const ceiling=Math.sqrt(.975-xyz[i]**2-xyz[i+2]**2)
      const floor=-Math.min(.57,ceiling)
      xyz[i+1]+=reduced?0:dt*(shake*1.45-.086-(i%7)*.014)
      if(xyz[i+1]<floor)xyz[i+1]=ceiling
      if(xyz[i+1]>ceiling)xyz[i+1]=floor+Math.random()*(ceiling-floor)
    }
    flecks.attributes.position.needsUpdate=true
    renderer.render(scene,camera)
  }
  requestAnimationFrame(frame)
  document.addEventListener('visibilitychange',()=>{active=!document.hidden})
  return {change,spin}
}
