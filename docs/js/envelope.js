// A4 mm. Local coordinates follow the tilted front of the reference sheet.
export const W=111,H=220,angle=Math.atan2(402,794),origin=[107,24]
export function canvas(w,h,scale=10){
 const el=document.createElement('canvas');el.width=w*scale;el.height=h*scale
 const c=el.getContext('2d');c.scale(scale,scale);return c
}
export function fitPins(a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)
 if(d<1e-10) throw Error('両地点が同じ位置です。ピンを移動してください。')
 return {bearing:Math.atan2(dy,dx)*180/Math.PI,zoom:Math.min(17,Math.log2(1.65/d))}
}
