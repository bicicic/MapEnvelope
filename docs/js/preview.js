import {canvas,W,H,origin,angle} from './envelope.js'
function text(c,t,x,y,size,width,color='#162733'){
 c.fillStyle=color;c.font='bold '+size+'px "Noto Sans CJK JP","Yu Gothic",sans-serif';c.fillText(t,x,y,width)
}
function face(map,i,p,person,credit){
 const c=canvas(W,H),x=p.x-i*W
 if(x<2||x>W-2)throw Error('ピンが折り線に近すぎます。位置を調整してください。')
 c.drawImage(map,-i*W,0,W*2,H)
 c.fillStyle='rgba(255,255,255,.36)';c.fillRect(0,0,W,H)
 c.beginPath();c.arc(x,p.y,1.9,0,7);c.fillStyle=i?'#be4e29':'#106259';c.fill();c.lineWidth=.45;c.strokeStyle='white';c.stroke()
 const y=i?123:51
 c.fillStyle='rgba(255,255,255,.91)';c.fillRect(8,y,95,43)
 text(c,'〒 '+person.zip,13,y+9,4,81)
 const lines=Array.from(person.address)
 for(let j=0;j<3;j++) text(c,lines.slice(j*22,(j+1)*22).join(''),13,y+16+j*5,3.8,85)
 text(c,person.name,13,y+37,i?5:6,85)
 if(!i){c.strokeStyle='#82918d';c.lineWidth=.2;c.strokeRect(7,7,24,30);text(c,'切手',15,24,3,12,'#82918d')}
 c.fillStyle='#fff';c.fillRect(4,207,103,9)
 text(c,credit,6,210.5,2.3,99);text(c,'openstreetmap.org/copyright',6,214,2.3,99)
 return c.canvas
}
export function render({map,points,credit},people){
 const [front,back]=people.map((v,i)=>face(map,i,points[i],v,credit))
 const c=canvas(210,297)
 c.fillStyle='white';c.fillRect(0,0,210,297)
 c.save();c.translate(...origin);c.rotate(angle)
 c.drawImage(front,0,0,W,H)
 // The two side flaps are viewed from behind after folding.
 for(const x of [-W,W])c.drawImage(back,x,0,W,H)
 for(const y of [0,2*H]){
  c.save();c.translate(W,y);c.rotate(Math.PI);c.drawImage(back,0,0,W,H);c.restore()
 }
 c.setLineDash([1.3,1]);c.strokeStyle='#548faa';c.lineWidth=.19
 for(const [x,y,r,t] of [[0,0,0,'①'],[W,0,Math.PI/2,'②'],[W,H,Math.PI,'③'],[0,H,-Math.PI/2,'④']]){
  c.save();c.translate(x,y);c.rotate(r);c.beginPath();c.moveTo(-110,0);c.lineTo(340,0);c.stroke()
  if(t==='②')c.translate(200,0)
  if(t==='④')c.translate(220,0)
  c.fillStyle='#ffffffdc';c.fillRect(-21,-5,18,4.6);text(c,t+'山折り',-20,-1.5,2.7,16);c.restore()
 }
 c.restore()
 function glue(poly,x,y,rot,blue=false){
  c.save();const color=blue?'#3386ad':'#c15b52';c.fillStyle='#ffffff66';c.strokeStyle=color;c.lineWidth=.17
  c.beginPath();poly.forEach(([a,b])=>c.lineTo(a,b));c.closePath();c.fill();c.stroke()
  c.translate(x,y);c.rotate(rot);c.fillStyle='white';c.fillRect(-1,-3.4,16,4.4);text(c,'のりしろ',0,0,3,16,color);c.restore()
 }
 glue([[116,15.5],[161,38],[195,38],[195,48],[159,48],[111.5,24]],141,35,angle)
 glue([[202,1],[210,1],[210,63],[202,63]],205,26,Math.PI/2,true)
 glue([[198.5,99.5],[210,99.5],[210,241],[198.5,241]],203,165,Math.PI/2)
 glue([[4,228],[14,228],[14,295],[4,295]],8,253,Math.PI/2)
 glue([[120,248],[209,248],[209,294],[198,294],[198,259],[114,259]],157,255,0,true)
 return {front,back,sheet:c.canvas}
}
