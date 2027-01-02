import {drawPin} from './pin.js'
import {canvas,W,H,origin,angle} from './envelope.js'
function text(c,t,x,y,size,width,color='#162733'){
 c.fillStyle=color;c.font='bold '+size+'px "Noto Sans CJK JP","Yu Gothic",sans-serif';c.fillText(t,x,y,width)
}
function postalBoxes(c,zip){
 const digits=zip.replace(/-/g,'')
 c.save()
 c.strokeStyle='#d51d29'
 c.font='5.6px monospace'
 c.textAlign='center'
 c.textBaseline='middle'
 for(let j=0;j<7;j++){
  const x=W-60+j*7+(j>=3?2:0)
  c.fillStyle='#fff'
  c.fillRect(x,12,5.7,8)
  c.lineWidth=j < 3 ? 0.4 : 0.22
  c.strokeRect(x,12,5.7,8)
  c.fillStyle='#162733'
  c.fillText(digits[j]||'',x+2.85,16)
 }
 c.fillStyle=c.strokeStyle
 c.fillRect(W-39.6,15.8,1.9,.4)
 c.restore()
}
function face(map,i,p,person){
 const c=canvas(W,H),x=p.x-i*W
 if(x<4||x>W-4)throw Error('ピンが折り線に近すぎます。位置を調整してください。')
 c.drawImage(map,-i*W,0,W*2,H)
 c.fillStyle='rgba(255,255,255,.36)';c.fillRect(0,0,W,H)
 const pinHeight=9
 drawPin(c,x,p.y,i,pinHeight)
 const y=i?123:51
 c.fillStyle='rgba(255,255,255,.80)'
 c.beginPath()
 c.roundRect(8,y,95,43,4)
 c.fill()
 drawPin(c,15,y+13,i,pinHeight)
 const textX=22, textWidth=76
 if(i)text(c,'〒 '+person.zip,textX,y+9,4,textWidth)
 else postalBoxes(c,person.zip)
 const lines=Array.from(person.address)
 for(let j=0;j<3;j++) text(c,lines.slice(j*22,(j+1)*22).join(''),textX,y+(i?16:10)+j*5,3.8,textWidth)
 const name=person.honorific ? person.name+'　'+person.honorific : person.name
 if(person.name)text(c,name,textX,y+37,i?5:6,textWidth)
 if(!i){c.strokeStyle='#82918d';c.lineWidth=.2;c.strokeRect(7,7,24,30);text(c,'切手',15,24,3,12,'#82918d')}
 return c.canvas
}
function addCredit(back,credit){
 const c=back.getContext('2d')
 // Leave room for the diagonal fold and the glue strip on the bottom flap.
 const right=W-16, bottom=H-4
 c.save()
 c.fillStyle='rgba(255,255,255,.50)'
 c.fillRect(right-67,bottom-10,67,10)
 c.textAlign='right'
 text(c,credit,right-2,bottom-6,2.5,63)
 text(c,'openstreetmap.org/copyright',right-2,bottom-2,2.5,63)
 c.restore()
}
export function render({map,points,credit},people){
 const [front,back]=people.map((v,i)=>face(map,i,points[i],v))
 const c=canvas(210,297)
 c.fillStyle='white';c.fillRect(0,0,210,297)
 c.save();c.translate(...origin);c.rotate(angle)
 c.drawImage(front,0,0,W,H)
 // The two side flaps are viewed from behind after folding.
 for(const x of [-W,W])c.drawImage(back,x,0,W,H)
 for(const y of [0,2*H]){
  // Print the credit once, on the bottom flap only.
  if(y===2*H)addCredit(back,credit)
  c.save();c.translate(W,y);c.rotate(Math.PI);c.drawImage(back,0,0,W,H);c.restore()
 }
 c.setLineDash([1.3,1]);c.strokeStyle='#548faa';c.lineWidth=.19
 for(const [x,y,r] of [[0,0,0],[W,0,Math.PI/2],[W,H,Math.PI],[0,H,-Math.PI/2]]){
  c.save();c.translate(x,y);c.rotate(r);c.beginPath();c.moveTo(-110,0);c.lineTo(340,0);c.stroke()
  c.restore()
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
