import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fitPins,origin,W,H,angle,senderBox,creditBox,glueAreas} from '../docs/js/envelope.js'
test('同じ座標では修正を要求',()=>assert.throws(()=>fitPins([0,0],[0,0]),/同じ位置/))
test('各方位で宛先が左、差出人が右',()=>{
 for(const [x,y] of [[.02,.01],[-.01,.02],[0,-.001],[-.03,0]]){
  const {zoom,bearing}=fitPins([0,0],[x,y]),a=bearing*Math.PI/180
  assert.ok(Math.abs(y*Math.cos(a)-x*Math.sin(a))<1e-8)
  assert.ok(Math.abs((x*Math.cos(a)+y*Math.sin(a))*512*2**zoom-512)<1e-6)
 }
})
test('表面の四隅はA4内',()=>{
 for(const x of [0,W])for(const y of [0,H]){
 const u=origin[0]+x*Math.cos(angle)-y*Math.sin(angle)
 const v=origin[1]+x*Math.sin(angle)+y*Math.cos(angle)
 assert.ok(u>=0&&u<=210&&v>=0&&v<=297)
 }
})

function onSheet(x,y){
 return [origin[0]+x*Math.cos(angle)-y*Math.sin(angle),origin[1]+x*Math.sin(angle)+y*Math.cos(angle)]
}
function inside([x,y],margin=0){
 return x>=margin&&y>=margin&&x<=210-margin&&y<=297-margin
}
function checkReverse([left,top,w,h],side,margin=5){
 for(const x of [left,left+w])for(const y of [top,top+h]){
  const right=onSheet(W+x,y)
  const point=side==='top'?onSheet(W-x,-y):right
  assert.ok(inside(point,margin),'裏面の印刷余白が'+margin+'mm未満')
  if(side==='top')assert.ok(!inside(right),'出典が右辺で隠れる')

 }
}
test('右辺の差出人欄に10mm、上辺の出典に5mmの余白を確保',()=>{
 checkReverse(senderBox,'right',10)
 checkReverse(creditBox,'top')
})
test('差出人ピン全体が右辺の印刷範囲に収まる',()=>{
 const {zoom}=fitPins([0,0],[.01,0])
 const x=.01*512*2**zoom*W/1680
 checkReverse([x-3.5,H/2-14,7,19],'right')
 checkReverse([4-3.5,H/2-14,7,19],'right')
})

test('当初ののりしろを180度回転し、元図の重なり精度を維持する',()=>{
 for(const {from,to,points} of glueAreas){
  for(const [x,y] of points){
   const u=(x-origin[0])*Math.cos(angle)+(y-origin[1])*Math.sin(angle)
   const v=-(x-origin[0])*Math.sin(angle)+(y-origin[1])*Math.cos(angle)
   const [a,b]=from==='left'?[u+W,v]:[W-u,from==='top'?-v:2*H-v]
   assert.ok(a>=0&&a<=W&&b>=0&&b<=H,from)
   const target=to==='top'?onSheet(W-a,-b):onSheet(a+(to==='left'?-W:W),b)
   // The original template extends slightly beyond two adjoining paper edges.
   const overhang=from==='bottom'&&to==='left' ? 0.062:from==='left'&&to==='right' ? 0.779:1e-9
   assert.ok(inside(target,-overhang),from+' → '+to)
  }
 }
})

test('当初の折り線の対角とのりしろの基準点がA4中心で点対称',()=>{
 const [x,y]=onSheet(W,H)
 assert.ok(Math.abs(x-103)<1e-8&&Math.abs(y-273)<1e-8)
 assert.deepEqual(glueAreas.map(area=>area.points[0]),[[8,296],[90,49],[206,69],[11.5,197.5],[94,281.5]])
})
