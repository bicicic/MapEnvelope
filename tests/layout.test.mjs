import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fitPins,origin,W,H,angle} from '../docs/js/envelope.js'
test('同じ座標では修正を要求',()=>assert.throws(()=>fitPins([0,0],[0,0]),/同じ位置/))
test('各方位で宛先が左、差出人が右',()=>{
 for(const [x,y] of [[.02,.01],[-.01,.02],[0,-.001],[-.03,0]]){
  const {zoom,bearing}=fitPins([0,0],[x,y]),a=bearing*Math.PI/180
  assert.ok(Math.abs(y*Math.cos(a)-x*Math.sin(a))<1e-8)
  assert.ok(Math.abs((x*Math.cos(a)+y*Math.sin(a))*512*2**zoom-844.8)<1e-6)
 }
})
test('表面の四隅はA4内',()=>{
 for(const x of [0,W])for(const y of [0,H]){
 const u=origin[0]+x*Math.cos(angle)-y*Math.sin(angle)
 const v=origin[1]+x*Math.sin(angle)+y*Math.cos(angle)
 assert.ok(u>=0&&u<=210&&v>=0&&v<=297)
 }
})
