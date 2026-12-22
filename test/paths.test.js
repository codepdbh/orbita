import test from 'node:test'
import assert from 'node:assert/strict'
import {events} from '../src/dates.js'
import {sleighPath,deerPath,visitorPath} from '../src/paths.js'
import {readFileSync} from 'node:fs'

test('Cada fecha tiene un atlas de personajes para equipos sin WebGL',()=>{
  for(const {model} of events){
    const image=readFileSync(new URL('../public/visitors/'+model+'.webp',import.meta.url))
    assert.equal(image.toString('ascii',8,12),'WEBP')
  }
})

for(const [width,height] of [[320,568],[390,844],[768,1024],[900,900],[1280,720],[1672,941],[640,320]]){
  test('Recorridos visibles a '+width+' × '+height,()=>{
    const portrait=width/height<=.8
    for(let frame=0;frame<600;frame++){
      const args=[frame/20,width,height,portrait]
      const flight=sleighPath(...args)
      assert.ok(flight.x-2*flight.scale>=0 && flight.x+2*flight.scale<=width)
      assert.ok(flight.y-flight.scale>height*.21)
      for(let i=0;i<3;i++){
        const {pos,unit,foot}=deerPath(i,...args)
        assert.ok(pos-unit*.81>0 && pos+unit*.81<width)
        assert.ok(foot<height*.77)
      }
      for(let i=0;i<6;i++){
        const {x,y,s}=visitorPath(i,...args)
        assert.ok(x-s>0 && x+s<width)
        assert.ok(y+s*.8<height*.76)
      }
    }
  })
}
