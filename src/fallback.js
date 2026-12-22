import {sleighPath,deerPath,visitorPath,pairing} from './paths.js'

// Two rows of eight poses, rendered from the same articulated models.
export function flatVisitors(host,reduced){
  const canvas=document.createElement('canvas')
  host.replaceChildren(canvas)
  const ctx=canvas.getContext('2d')
  let image,christmas,request,started
  function resize(){
    canvas.width=host.clientWidth
    canvas.height=host.clientHeight
    render()
  }
  function tile(row,frame,x,y,height,flip,angle=0){
    const h=image.naturalHeight/2
    const ratio=christmas&&!row?2:1
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(flip?-1:1,1)
    ctx.rotate(angle)
    const column=(Math.floor(frame)%8+8)%8
    ctx.drawImage(image,column*h*ratio,h*row,h*ratio,h,-height*ratio/2,-height/2,height*ratio,height)
    ctx.restore()
  }
  function render(){
    cancelAnimationFrame(request)
    const w=canvas.width,h=canvas.height
    ctx.clearRect(0,0,w,h)
    if(!image?.naturalWidth)return
    const portrait=matchMedia('(max-aspect-ratio: 4/5)').matches
    const t=reduced?0:(performance.now()-started)*.001
    if(christmas){
      const {x,y,scale,speed,phase}=sleighPath(t,w,h,portrait)
      tile(0,t*9,x,y,2.38*scale,speed<0,-.06*Math.sin(phase*2))
      for(let i=0;i<3;i++){
        const {unit,pos,foot,left,phase}=deerPath(i,t,w,h,portrait)
        tile(1,8+phase*4/Math.PI,pos,foot-unit*.98,2.38*unit,left)
      }
    }else{
      for(let i=0;i<6;i++){
        const {a,x,y,s,direction}=visitorPath(i,t,w,h,portrait)
        tile(pairing[i],t*10+i,x,y,1.84*s,direction<0,.21*Math.sin(a*2))
      }
    }
    if(!reduced)request=requestAnimationFrame(render)
  }
  new ResizeObserver(resize).observe(host)
  resize()
  return function change(type){
    christmas=type==='christmas'
    host.dataset.scene=type
    started=performance.now()
    image=new Image()
    image.onload=render
    image.src='./visitors/'+type+'.webp'
    render()
  }
}
