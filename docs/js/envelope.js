export class EnvelopeInputError extends Error {}
// A4 mm. Local coordinates follow the tilted front of the reference sheet.
export const W=111,H=220,angle=Math.atan2(402,794)
// Rotate the reference sheet, including its off-centre folds, around the A4 centre.
export const rotateSheet=([x,y])=>[210-x,297-y]
export const origin=rotateSheet([107+W*Math.cos(angle)-H*Math.sin(angle),24+W*Math.sin(angle)+H*Math.cos(angle)])
export function canvas(w,h,scale=10){
 const el=document.createElement('canvas');el.width=w*scale;el.height=h*scale
 const c=el.getContext('2d');c.scale(scale,scale);return c
}
export function fitPins(a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)
 if(d<1e-10) throw new EnvelopeInputError('両地点が同じ位置です。ピンを移動してください。')
 return {bearing:Math.atan2(dy,dx)*180/Math.PI,zoom:Math.min(17,Math.log2(pinSpacing/(512*d)))}
}

// Back coordinates in mm. The right fold carries the sender, the top fold the credit.
export const senderBox=[5,161,72,35], creditBox=[44,7,62,10]
// Preserve geographic registration while keeping the pin off the diagonal seam.
export const pinSpacing=512

// Original glue outlines in mm. Labels stay readable inside the printable area.
export const glueAreas=[
 {from:'bottom',to:'left',points:[[202,1],[210,1],[210,63],[202,63]],label:[5.3,257,Math.PI/2,2.3]},
 {from:'left',to:'top',points:[[120,248],[209,248],[209,294],[198,294],[198,259],[114,259]],label:[48,45,0]},
 {from:'top',to:'right',points:[[4,228],[14,228],[14,295],[4,295]],label:[199,28,Math.PI/2]},
 {from:'left',to:'right',points:[[198.5,99.5],[210,99.5],[210,241],[198.5,241]],label:[6,122,Math.PI/2]},
 {from:'bottom',to:'right',points:[[116,15.5],[161,38],[195,38],[195,48],[159,48],[111.5,24]],label:[62,263,angle]}
].map(area=>({...area,points:area.points.map(rotateSheet)}))
