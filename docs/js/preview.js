import {addressLines} from './address.js'
import {drawPin} from './pin.js'
import {EnvelopeInputError,canvas,W,H,origin,angle,senderBox,creditBox,glueAreas} from './envelope.js'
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
function face(map,i){
 const c=canvas(W,H)
 c.drawImage(map,-i*W,0,W*2,H)
 c.fillStyle='rgba(255,255,255,.36)';c.fillRect(0,0,W,H)
 return c.canvas
}
function address(c,i,p,person){
 const x=p.x-i*W
 if(x<4||x>W-4||(i&&x>35))throw new EnvelopeInputError('ピンが折り線に近すぎます。位置を調整してください。')
 drawPin(c,x,p.y,i,9)
 const [left,y,w,h]=i?senderBox:[8,51,95,43]
 c.fillStyle='rgba(255,255,255,.80)'
 c.beginPath()
 c.roundRect(left,y,w,h,i?3:4)
 c.fill()
 drawPin(c,left+(i?5:7),y+(i?10:13),i,i?7:9)
 const textX=left+(i?10:14),textWidth=i?w-13:76
 if(i)text(c,'〒 '+person.zip,textX,y+7,3.6,textWidth)
 else postalBoxes(c,person.zip)
 const lines=addressLines(person.address)
 if(lines.length>3)throw new EnvelopeInputError('住所を3行以内にしてください。')
 for(let j=0;j<lines.length;j++)text(c,lines[j],textX,y+(i?13:10)+j*5,i?3.5:3.8,textWidth)
 const name=person.honorific ? person.name+'　'+person.honorific : person.name
 if(person.name)text(c,name,textX,y+(i?31:37),i?4.6:6,textWidth)
 if(!i){c.strokeStyle='#82918d';c.lineWidth=.2;c.strokeRect(7,7,24,30);text(c,'切手',15,24,3,12,'#82918d')}
}
function addCredit(c,credit){
 const [x,y,w,h]=creditBox
 c.save()
 c.fillStyle='rgba(255,255,255,.50)'
 c.fillRect(x,y,w,h)
 c.textAlign='right'
 text(c,credit,x+w-2,y+4,2.5,w-4)
 text(c,'openstreetmap.org/copyright',x+w-2,y+8,2.5,w-4)
 c.restore()
}
export function render({map,points,credit},people){
 const front=face(map,0),back=face(map,1)
 address(front.getContext('2d'),0,points[0],people[0])
 const c=canvas(210,297)
 c.fillStyle='white';c.fillRect(0,0,210,297)
 c.save();c.translate(...origin);c.rotate(angle)
 c.drawImage(front,0,0,W,H)
 // Bottom and left are covered first. The credit stays on the top flap.
 c.drawImage(back,-W,0,W,H)
 for(const y of [2*H,0]){
  c.save();c.translate(W,y);c.rotate(Math.PI)
  c.drawImage(back,0,0,W,H)
  if(y===0)addCredit(c,credit)
  c.restore()
 }
 // The right flap closes last and carries the sender.
 c.save();c.translate(W,0)
 c.drawImage(back,0,0,W,H)
 address(c,1,points[1],people[1])
 c.restore()
 const reverse=back.getContext('2d')
 address(reverse,1,points[1],people[1])
 addCredit(reverse,credit)
 c.setLineDash([1.3,1]);c.strokeStyle='#548faa';c.lineWidth=.19
 for(const [x,y,r] of [[0,0,0],[W,0,Math.PI/2],[W,H,Math.PI],[0,H,-Math.PI/2]]){
  c.save();c.translate(x,y);c.rotate(r);c.beginPath();c.moveTo(-110,0);c.lineTo(340,0);c.stroke()
  c.restore()
 }
 c.restore()
 for(const {to,points:polygon,label:[x,y,rot,size=3]} of glueAreas){
  c.save()
  const color=to==='right'?'#c15b52':'#3386ad'
  c.fillStyle='#ffffff66';c.strokeStyle=color;c.lineWidth=.17
  c.beginPath();polygon.forEach(([u,v])=>c.lineTo(u,v));c.closePath();c.fill();c.stroke()
  c.translate(x,y);c.rotate(rot);c.fillStyle='white';c.fillRect(-.5,-size-.2,4*size+1,size+.6);text(c,'のりしろ',0,0,size,4*size,color);c.restore()
 }
 return {front,back,sheet:c.canvas}
}
