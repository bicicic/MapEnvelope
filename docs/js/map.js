import {themes} from './themes.js'
import {fitPins,W,H} from './envelope.js'
// https://docs.geolonia.com/explanation/free-referers/ の無料ホスティング・プレビュー
export function isDemoHosting({protocol,host}){
 return protocol==='https:' && ['.github.io','.netlify.app','.vercel.app','.pages.dev','.workers.dev'].some(domain=>host.endsWith(domain))
}
let sdk,activeKey,script
export function load(key){
 if(key!==activeKey){script?.remove();sdk=null;activeKey=key}
 if(!sdk)sdk=new Promise((resolve,reject)=>{
  const s=script=document.createElement('script')
  s.src='https://cdn.geolonia.com/embed/v6/embed?geolonia-api-key='+encodeURIComponent(key||'YOUR-API-KEY')
  s.onload=()=>window.geolonia?.Map?resolve():reject(Error('地図を読み込めませんでした。再試行してください。'))
  s.onerror=()=>{sdk=null;s.remove();reject(Error('地図を読み込めません。接続を確認して再試行してください。'))}
  document.head.append(s)
 })
 return sdk
}
export function create(container,options={}){
 return new geolonia.Map({container,style:themes[0].id,center:[137,36],zoom:4, ...options})
}
export async function snapshot(coords,style=themes[0].id,signal){
 const merc=coords.map(p=>geolonia.MercatorCoordinate.fromLngLat(p))
 const {bearing,zoom}=fitPins(...merc.map(p=>[p.x,p.y]))
 const center=new geolonia.MercatorCoordinate((merc[0].x+merc[1].x)/2,(merc[0].y+merc[1].y)/2).toLngLat()
 const div=document.createElement('div')
 div.style='position:fixed;left:-3000px;top:0;width:1680px;height:1665px'
 document.body.append(div)
 let map,timer,abort
 try{
  map=create(div,{style,center,bearing,zoom,interactive:false,pixelRatio:1,canvasContextAttributes:{preserveDrawingBuffer:true}})
  await new Promise((resolve,reject)=>{
   const fail=()=>reject(Error('印刷用の地図を取得できません。再試行してください。'))
   abort=()=>reject(signal.reason)
   signal?.addEventListener('abort',abort,{once:true})
   timer=setTimeout(fail,90000);map.on('error',e=>{if(fatal(e))fail()});map.once('idle',resolve)
  })
  const points=coords.map(p=>{const q=map.project(p);return {x:q.x*W*2/div.clientWidth,y:q.y*H/div.clientHeight}})
  if(points.some(p=>Math.abs(p.y-H/2)>5))throw Error('印刷用の地図を作成できませんでした。再試行してください。')
  const mapImage=document.createElement('canvas'),src=map.getCanvas()
  mapImage.width=src.width;mapImage.height=src.height
  const c=mapImage.getContext('2d');c.drawImage(src,0,0)
  if(!c.getImageData(src.width>>1,src.height>>1,1,1).data[3])throw Error('地図画像が空です。再試行してください。')
  const credit=div.querySelector('.maplibregl-ctrl-attrib-inner')?.textContent.trim()||'© Geolonia © OpenStreetMap © GSI Japan'
  return {map:mapImage,points,credit}
 }finally{signal?.removeEventListener('abort',abort);clearTimeout(timer);map?.remove();div.remove()}
}
// basic-v2 may reference optional source layers absent at a given zoom.
export function fatal(e){
 return !/^Source layer .* does not exist on source /.test(e.error?.message||'')
}
