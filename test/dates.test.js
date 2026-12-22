import test from 'node:test'
import assert from 'node:assert/strict'
import {calendar,remaining,events} from '../src/dates.js'

test('Las fechas son únicas, válidas y cubren los doce meses',()=>{
  assert.equal(new Set(events.map(e=>e.id)).size,events.length)
  assert.equal(new Set(events.map(e=>e.month)).size,12)
  for(const e of calendar(new Date(2027,0,1))){
    assert.equal(e.date.getDate(),e.day)
    assert.equal(e.date.getMonth()+1,e.month)
  }
})
test('La celebración dura el día local completo y luego pasa a Año Nuevo',()=>{
  for(const hour of [0,11,23]){
    assert.equal(calendar(new Date(2026,11,25,hour,59,59))[0].name,'Navidad')
  }
  const next=calendar(new Date(2026,11,26))[0]
  assert.equal(next.name,'Año Nuevo')
  assert.equal(+next.date,+new Date(2027,0,1))
})
test('Nunca se muestra cero antes de medianoche ni un valor negativo',()=>{
  const d=new Date(2026,11,25)
  assert.deepEqual(remaining(d,+d-1),['00','00','00','01'])
  assert.deepEqual(remaining(d,+d+1),['00','00','00','00'])
  assert.deepEqual(remaining(d,+d-220*86400000-6371000),['220','01','46','11'])
})
test('Todas las celebraciones reaparecen el año siguiente',()=>{
  for(const e of events){
    const today=new Date(2028,e.month-1,e.day)
    assert.equal(calendar(today)[0].id,e.id)
    const next=new Date(2028,e.month-1,e.day+1)
    assert.equal(calendar(next).find(x=>x.id===e.id).date.getFullYear(),2029)
  }
})
