import {bindPostal} from './postal.js'
import {drawPin} from './pin.js'
import {load,create,snapshot,fatal} from './map.js'
import {lookup} from './geocoder.js'
import {render} from './preview.js'
import {save} from './pdf.js'
const $=id=>document.getElementById(id), form=$('letters'),labels=['宛先','差出人'],buttons=[$('a'),$('b')]
$('people').innerHTML=labels.map((l,i)=>`<fieldset><legend>● ${l}</legend>
<label>郵便番号<input required name="zip${i}" inputmode="numeric" pattern="[0-9]{3}-?[0-9]{4}" placeholder="100-0001"></label>
<label>氏名<input required name="name${i}" maxlength="32"></label>
${i?'':'<label>敬称<select name="honorific"><option selected>様</option><option>御中</option><option>先生</option><option>殿</option><option value="">なし</option></select></label>'}
<label>住所<input required name="address${i}" maxlength="66" placeholder="都道府県から入力"><span id="postal${i}" role="status"></span></label></fieldset>`).join('')
labels.forEach((_,i)=>bindPostal(form.elements['zip'+i],form.elements['address'+i],$('postal'+i)))
const people=()=>labels.map((_,i)=>Object.fromEntries([
 ...['zip','name','address'].map(k=>[k,form.elements[k+i].value.trim()]),
 ['honorific',i?'':form.elements.honorific.value]
]))
let map,loading,choice=-1,version=0,pages,coords=[null,null],markers=[],tab='map',search=0
const say=t=>$('status').textContent=t
function reset(){version++;pages=null;$('save').disabled=true;show('map')}
function show(t){
 tab=t;$('edit').hidden=t!=='map';$('paper').hidden=t==='map'
 document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===t))
 if(t==='map')map?.resize()
 else $('paper').replaceChildren(pages[t])
}
function select(i){choice=i;buttons.forEach((b,j)=>b.classList.toggle('active',i===j))}
function place(i,p){
 reset();coords[i]=p;markers[i]?.remove()
 const el=document.createElement('div');el.className='pin';el.title=labels[i]
 const icon=document.createElement('canvas')
 icon.width=90;icon.height=120
 drawPin(icon.getContext('2d'),45,120,i,120)
 el.append(icon)
 const marker=markers[i]=new geolonia.Marker({element:el,anchor:'bottom',draggable:true}).setLngLat(p).addTo(map)
 marker.on('dragend',()=>{search++;place(i,marker.getLngLat().toArray());guide()})
}
function guide(){
 const i=coords.indexOf(null);select(i)
 say(i>=0?labels[i]+'の位置を地図上で指定してください。':'ピンを確認し、上の「表面」で仕上がりを確認してください。')
}
async function init(){
 if(map)return true
 if(loading)return loading
 loading=(async()=>{
 try{
  say('地図を読み込んでいます…');await load($('key').value.trim())
  map=create('map')
  map.on('error',e=>{if(!fatal(e))return;version++;pages=null;$('save').disabled=true;say('地図を読み込めません。接続とキーを確認し、再試行してください。')})
  map.on('click',e=>{if(choice>=0){search++;place(choice,e.lngLat.toArray());guide()}})
  say('住所を検索するか、地図上で位置を指定してください。');return true
 }catch(e){say(e.message);return false}
 })()
 try{return await loading}finally{loading=null}
}
buttons.forEach((b,i)=>b.onclick=async()=>{if(await init()){select(i);say(labels[i]+'の位置をクリックしてください。')}})
form.oninput=e=>{
 search++;reset()
 if(e.target.name.startsWith('address')){const i=Number(e.target.name.at(-1));markers[i]?.remove();coords[i]=null}
 guide()
}
form.onsubmit=async e=>{
 e.preventDefault();reset();if(!await init())return
 const id=++search;say('住所を検索しています…')
 const result=await Promise.all(people().map(v=>lookup(v.address)))
 if(id!==search)return
 result.forEach((p,i)=>{markers[i]?.remove();coords[i]=null;if(p)place(i,p)})
 const found=result.filter(Boolean)
 if(found.length===2)map.fitBounds(new geolonia.LngLatBounds().extend(found[0]).extend(found[1]),{padding:55,maxZoom:16,duration:0})
 else if(found.length)map.jumpTo({center:found[0],zoom:11})
 guide();if(found.length<2)say('検索できなかった'+labels[choice]+'の位置を地図上で指定してください。')
}
async function preview(t){
 if(t==='map'||pages){version++;show(t);return}
 if(!form.reportValidity())return
 if(people().some(p=>!p.name||!p.address)){say("住所と氏名を入力してください。");return}
 if(coords.includes(null)){guide();return}
 const id=++version;say('印刷用の地図を準備しています…')
 try{
  const shot=await snapshot(coords.slice())
  if(id!==version)return
  pages=render(shot,people());show(t);$('save').disabled=false;say('表裏のピンと住所を確認してから保存してください。')
 }catch(e){if(id===version)say(e.message)}
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>preview(b.dataset.tab))
$('save').onclick=async()=>{try{await save(pages.sheet)}catch{say('PDFの保存に失敗しました。再試行してください。')}}
$('reload').onclick=async()=>{
 search++;reset();map?.remove();map=null;markers=[]
 if(await init()){coords.forEach((p,i)=>{if(p)place(i,p)});guide()}
}
$('retry').onclick=()=>coords.every(Boolean)&&map?preview('front'):$('reload').click()
init()
