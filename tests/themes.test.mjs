import {test} from 'node:test'
import assert from 'node:assert/strict'
import {themes} from '../docs/js/themes.js'
import {create,snapshot} from '../docs/js/map.js'

test('位置確認と印刷に同じGeolonia公式スタイルを渡す',async t=>{
 const styles=[]
 let removed=0
 globalThis.document={createElement:()=>({style:{},remove(){}}),body:{append(){}}}
 globalThis.geolonia={
  Map:class{
   constructor(options){styles.push(options.style)}
   on(){} once(){}
   remove(){removed++}
  },
  MercatorCoordinate:class{
   static fromLngLat([x,y]){return {x,y}}
   toLngLat(){return [0,0]}
  }
 }
 t.after(()=>{delete globalThis.document;delete globalThis.geolonia})
 assert.deepEqual(themes.map(t=>t.id),['geolonia/basic-v2','geolonia/notebook','geolonia/midnight','geolonia/red-planet'])
 for(const {id} of themes){
  create('map',{style:id})
  const controller=new AbortController()
  const pending=snapshot([[0,0],[1,1]],id,controller.signal)
  controller.abort()
  await assert.rejects(pending,{name:'AbortError'})
  assert.deepEqual(styles.splice(0),[id,id])
 }
 assert.equal(removed,4)
})
