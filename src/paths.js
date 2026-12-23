// Positions in viewport pixels. Both the live meshes and the pre-rendered
// characters follow these routes, so their clearance is identical.
export function sleighPath(t,w,h,portrait){
  const phase=t*.37-.84, u=Math.sin(phase), speed=Math.cos(phase)
  const size=portrait?Math.min(w*.109,h*.039):Math.min(h*.068,w*.046)
  const x=w*.5+(w*.47-2.06*size)*u
  const y=h*(portrait?.262:.331)+size*(portrait?.07:.31)*Math.sin(phase*2)
  return {phase,u,speed,size,x,y,scale:size*(.91+.09*speed)}
}

export function deerPath(i,t,w,h,portrait){
  const side=i===0?-1:1, small=i===2
  const motion=t*(portrait?.49:.31)+(side<0?-.8:2.86)
  const foot=h*(portrait?.73:.75)+(small?4:0)
  const height=portrait?Math.min(w*.099,h*.053):Math.min(w*.049,h*.089)
  const unit=height*(small?.665:i===1?.94:1)
  const gap=side>0?height*1.36:0
  const outer=w*.48-height*.82-gap
  // Reserve the patch of snow beside the globe for the cat.
  const catX=Math.max(.24*w,w*.5-.32*h)
  const catWidth=Math.min(.25*h,.175*w)
  const inner=portrait ? (i===0?-.071:.178)*w : i===0
    ? w*.5-catX+catWidth*.61+height*.84
    : Math.min(outer*.92,h*.25+height*.81)
  const limit=portrait&&i===0?.016*w:outer
  const span=(limit-inner)/2
  const center=w*.5+side*(inner+span)
  const pos=center+Math.sin(motion)*span+(small?gap:0)
  const heading=Math.cos(motion),left=heading<0
  // Accumulated distance keeps the walk cycle continuous at the turns.
  const distance=2*Math.floor((motion+Math.PI/2)/Math.PI)+(left?-1:1)*Math.sin(motion)
  const phase=distance*span/(unit*.124)+i*1.4
  return {pos,foot,unit,heading,left,phase}
}

export const pairing=[0,1,1,0,0,1]
export function visitorPath(i,t,w,h,portrait){
  const side=i%2?1:-1,row=Math.floor(i/2)
  const a=t*(.51+.041*i)+i*1.27
  const size=portrait?Math.min(w*.122,h*.064):Math.min(w*.065,h*.111)
  const depth=(row===0?.94:row===1?.59:.74)*(.93+.095*Math.cos(a))
  const horizontal=portrait ? [.148,.378,.263][row]+.051*Math.sin(a)
    : .302+.081*Math.sin(a)+.019*(row-1)
  let x=w*(.5+side*horizontal)
  if(i===4){
    x=portrait?w*(.513+.062*Math.sin(a)):w*(.114+.036*Math.sin(a))
  }
  const y=h*(portrait?(row===2?.704:.262)+.008*Math.cos(a*1.3):.316+row*.151+.032*Math.sin(a*1.58))
  return {a,x,y,direction:side*Math.cos(a),s:size*depth}
}
