import * as T from 'three'
import {makeCat} from './cat-model.js'

// The camera includes headroom for the crown and the jumps. The floor
// stays at the same point when we switch to a pre-rendered frame.
export function catScene(canvas){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-1.42,1.42,2.68,-.16,.1,20)
  camera.position.set(0,.56,6)
  camera.lookAt(0,0,0)
  const key=new T.DirectionalLight(0xfff3dc,2.08)
  key.position.set(-3,4,4)
  const rim=new T.DirectionalLight(0xe2ecff,3.45)
  rim.position.set(2,2,-3)
  scene.add(key,rim,new T.HemisphereLight(0xfff9f5,0xc4cee9,1.61))
  const pose=makeCat(scene)
  return {
    resize(size){renderer.setSize(size,size,false)},
    render(state){pose(state);renderer.render(scene,camera)}
  }
}
