export function lookup(address){
 return new Promise(resolve=>{
  const timer=setTimeout(()=>resolve(null),12000)
  function finish(p){clearTimeout(timer);resolve(p)}
  if(!window.getLatLng)return finish(null)
  window.getLatLng(address,r=>finish(r.lng>120&&r.lat>19?[+r.lng,+r.lat]:null),()=>finish(null))
 })
}
