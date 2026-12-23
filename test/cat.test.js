import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {makeCat} from '../src/cat-model.js'
import {deerPath} from '../src/paths.js'
import {readFileSync} from 'node:fs'

test('El gato salta al celebrar, vuelve al suelo y respeta la reducción de movimiento',()=>{
  const scene=new Scene()
  const pose=makeCat(scene)
  const cat=scene.children[0]
  const state={time:1,party:true,pet:Infinity,elapsed:.41}
  pose(state)
  assert.ok(cat.position.y>.2)
  pose({...state,reduced:true})
  assert.equal(cat.position.y,0)
  pose({...state,party:false})
  assert.equal(cat.position.y,0)
  pose({...state,elapsed:12})
  assert.equal(cat.position.y,0)
})

test('Los renos dejan libre el lugar del gato durante todo su recorrido',()=>{
  for(const [w,h] of [[320,568],[390,844],[768,1024],[900,900],[1280,720],[1672,941],[640,320]]){
    const portrait=w/h<=.8
    const center=portrait?w*.22:Math.max(.24*w,.5*w-.32*h)
    const size=portrait?Math.min(h*.17,w*.32):Math.min(h*.25,w*.175)
    for(let j=0;j<500;j++){
      for(let i=0;i<3;i++){
        const {pos,unit}=deerPath(i,j/20,w,h,portrait)
        assert.ok(pos+unit*.84<=center-size*.60 || pos-unit*.84>=center+size*.42)
      }
    }
  }
})

test('Hay una versión animada del gato para navegadores sin WebGL',()=>{
  const atlas=readFileSync(new URL('../public/cat.webp',import.meta.url))
  assert.equal(atlas.toString('ascii',8,12),'WEBP')
})
