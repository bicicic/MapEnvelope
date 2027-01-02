import {EnvelopeInputError} from './envelope.js'
import {addressLines,searchText} from './address.js'
import {themes} from './themes.js'
import {bindPostal} from './postal.js'
import {drawPin} from './pin.js'
import {isDemoHosting,load,create,snapshot,fatal} from './map.js'
import {locate} from './geocoder.js'
import {render} from './preview.js'
import {save} from './pdf.js'
const $=id=>document.getElementById(id), form=$('letters'),labels=['宛先','差出人']
const demoHosting=isDemoHosting(location)
$('keySettings').hidden=demoHosting
const mapError=demoHosting?'地図を読み込めません。接続を確認し、再試行してください。':'地図を読み込めません。接続とキーを確認し、再試行してください。'
$('people').innerHTML=labels.map((l,i)=>`<fieldset><legend>● ${l}</legend>
<label class="wide">郵便番号<input required name="zip${i}" inputmode="numeric" pattern="[0-9]{3}-?[0-9]{4}" placeholder="100-0001"></label>
<label class="wide">住所（印刷は最大3行）<textarea required name="address${i}" rows="3" placeholder="都道府県から入力" aria-describedby="limit${i}"></textarea><span id="limit${i}" class="limit" role="status"></span><span id="postal${i}" role="status"></span></label>
<label>氏名<input name="name${i}" maxlength="32"></label>
${i?'':'<label>敬称<select name="honorific"><option selected>様</option><option>御中</option><option>先生</option><option>殿</option><option value="">なし</option></select></label>'}
<div class="pin-action">
<button type="button" class="primary" id="place${i}" aria-describedby="result${i}">${l}住所から位置を検索</button>
<button type="button" class="manual" id="manual${i}" aria-pressed="false" aria-controls="map">直接地図をクリック</button>
<p>ピンはドラッグでも動かせます。</p>
<div id="result${i}" role="status"></div>
</div></fieldset>`).join('')
const postalMatches=[null,null]
labels.forEach((_,i)=>bindPostal(form.elements['zip'+i],form.elements['address'+i],$('postal'+i),{
 onFill(result){
  postalMatches[i]=result
  searchAddress(i)
 }
}))
const buttons=labels.map((_,i)=>$('manual'+i))
const people=()=>labels.map((_,i)=>Object.fromEntries([
 ...['zip','name','address'].map(k=>[k,form.elements[k+i].value.trim()]),
 ['honorific',i?'':form.elements.honorific.value]
]))
let map,loading,choice=-1,pending,pages,mapStyle,coords=[null,null],markers=[],tab='map',search=[0,0]
let retryTarget=null
function say(text,target=null){
 retryTarget=target
 $('retry').hidden=!target
 $('status').textContent=text
}
function reset(){cancelPreview();pages=null;$('save').disabled=true;show('map')}
function show(t){
 tab=t;$('edit').hidden=t!=='map';$('paper').hidden=t==='map'
 document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===t))
 if(t==='map'){
  if(map&&mapStyle!==theme)refreshMap()
  map?.resize()
 }
 else $('paper').replaceChildren(pages[t])
}
function select(i){choice=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}
function feedback(i,message='',error=false){
 const result=$('result'+i)
 result.classList.toggle('error',error)
 result.textContent=message
}
function cancelSearch(i){
 search[i]++
 $('place'+i).disabled=false
 feedback(i)
}
function place(i,p,manual=true){
 if(manual)cancelSearch(i)
 reset();coords[i]=p;markers[i]?.remove()
 const el=document.createElement('div');el.className='pin';el.title=labels[i]
 const icon=document.createElement('canvas')
 icon.width=90;icon.height=120
 drawPin(icon.getContext('2d'),45,120,i,120)
 el.append(icon)
 const marker=markers[i]=new geolonia.Marker({element:el,anchor:'bottom',draggable:true}).setLngLat(p).addTo(map)
 marker.on('dragend',()=>{place(i,marker.getLngLat().toArray());guide()})
}
function guide(force=false){
 if(!force&&retryTarget==='map')return
 const i=choice>=0&&!coords[choice]?choice:coords.indexOf(null);select(i)
 say(i>=0?labels[i]+'の位置を地図上で指定してください。':'ピンを確認し、上の「表面」で仕上がりを確認してください。')
}
function buildMap(view={}){
 map=create('map',{...view,style:theme})
 mapStyle=theme
  map.on('error',e=>{if(!fatal(e))return;cancelPreview();pages=null;$('save').disabled=true;say(mapError,'map')})
  map.on('click',e=>{if(choice>=0){place(choice,e.lngLat.toArray());guide()}})
}
function refreshMap(){
 const view={center:map.getCenter(),zoom:map.getZoom(),bearing:map.getBearing(),pitch:map.getPitch()}
 markers.forEach(marker=>marker?.remove())
 map.remove()
 map=null
 try{
  buildMap(view)
  guide(true)
  markers.forEach((marker,i)=>{if(coords[i])marker.addTo(map)})
 }catch{say(mapError,'map')}
}
async function init(){
 if(map&&retryTarget==='map')return false
 if(map)return true
 if(loading)return loading
 loading=(async()=>{
 try{
  say('地図を読み込んでいます…');await load(demoHosting?'':$('key').value.trim())
  buildMap()
  say('住所を検索するか、地図上で位置を指定してください。');return true
 }catch(e){say(e.message,'map');return false}
 })()
 try{return await loading}finally{loading=null}
}
buttons.forEach((b,i)=>b.onclick=async()=>{
 cancelSearch(i)
 show('map')
 if(!await init())return feedback(i,mapError,true)
 select(i)
 say(labels[i]+'の位置を地図上でクリックしてください。')
 $('map').scrollIntoView({block:'nearest'})
})
const queries=['','']
form.oninput=e=>{
 reset()
 if(e.target.name.startsWith('zip')){
  const i=Number(e.target.name.at(-1))
  postalMatches[i]=null
  cancelSearch(i)
 }
 if(e.target.name.startsWith('address')){
  const field=e.target,i=Number(field.name.at(-1))
  const query=searchText(field.value)
  const message=addressLines(field.value).length>3?'22文字ごとの折り返しを含め、住所を3行以内にしてください。':''
  field.setCustomValidity(message)
  $('limit'+i).textContent=message
  if(query!==queries[i]){
   if(postalMatches[i]&&!query.startsWith(postalMatches[i].address))postalMatches[i]=null
   queries[i]=query
   cancelSearch(i);markers[i]?.remove();coords[i]=null
  }
 }
 guide()
}
async function searchAddress(i){
 const address=searchText(form.elements['address'+i].value)
 if(!address)return feedback(i,labels[i]+'の住所を入力してください。',true)
 reset()
 const id=++search[i]
 $('place'+i).disabled=true
 feedback(i,'住所を検索しています…')
 try{
  const ready=await init()
  if(id!==search[i])return
  if(!ready)return feedback(i,mapError,true)
  const {point,approximate}=await locate(address,postalMatches[i]?.first,()=>id===search[i])
  if(id!==search[i])return
  if(!point){
   feedback(i,labels[i]+'の住所が見つかりません。住所を確認するか、地図上で位置を指定してください。',true)
   select(i);say(labels[i]+'の位置を地図上で指定してください。')
   return
  }
  place(i,point,false)
  if(coords.every(Boolean))map.fitBounds(new geolonia.LngLatBounds().extend(coords[0]).extend(coords[1]),{padding:55,maxZoom:16,duration:0})
  else map.jumpTo({center:point,zoom:11})
  feedback(i,approximate
   ? '「'+postalMatches[i].first+'」に仮のピンを置きました。位置を確認してください。'
   : labels[i]+'のピンを置きました。')
  guide()
 }catch{
  if(id===search[i])feedback(i,labels[i]+'の住所を検索できません。もう一度お試しください。',true)
 }finally{
  if(id===search[i])$('place'+i).disabled=false
 }
}
labels.forEach((_,i)=>{
 const button=$('place'+i)
 button.onclick=()=>searchAddress(i)

})
function cancelPreview(){
 pending?.controller.abort()
 pending=null
}
let theme=themes[0].id
$('themes').innerHTML=themes.map(({id,name,colors})=>
 `<label><input type="radio" name="theme" value="${id}" ${id===theme?'checked':''}>
 <span style="background:linear-gradient(120deg,${colors[0]} 35%,${colors[1]} 35% 68%,${colors[2]} 68%)"></span>${name}</label>`
).join('')
$('themes').onchange=e=>{
 theme=e.target.value
 const target=pending?.target||tab
 cancelPreview()
 pages=null
 $('save').disabled=true
 if(target!=='map')preview(target)
 else if(map)refreshMap()
 else init()
}
async function preview(t){
 if(t==='map'&&retryTarget&&retryTarget!=='map')guide()
 if(t==='map'||pages){
  if(pending){cancelPreview();guide()}
  show(t);return
 }
 if(retryTarget==='map')return
 if(pending){pending.target=t;return}
 if(!form.reportValidity())return
 if(people().some(p=>!p.address)){say("住所を入力してください。");return}
 if(coords.includes(null)){guide();return}
 const request=pending={target:t,controller:new AbortController()}
 say('印刷用の地図を準備しています…')
 if(tab!=='map')$('paper').replaceChildren('地図を読み込んでいます…')
 try{
  const result=await snapshot(coords.slice(),theme,request.controller.signal)
  if(pending!==request)return
  pages=render(result,people())
  show(request.target)
  $('save').disabled=false
  say('表裏のピンと住所を確認してから保存してください。')
 }catch(e){
  if(pending===request){
   show('map')
   if(retryTarget!=='map')say(e.message,e instanceof EnvelopeInputError?null:request.target)
  }
 }finally{
  if(pending===request)pending=null
 }
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>preview(b.dataset.tab))
$('save').onclick=async()=>{try{await save(pages.sheet)}catch{say('PDFの保存に失敗しました。もう一度「PDF を保存」を押してください。')}}
$('reload').onclick=async()=>{
 labels.forEach((_,i)=>cancelSearch(i))
 reset();map?.remove();map=null;markers=[]
 if(await init()){coords.forEach((p,i)=>{if(p)place(i,p)});guide()}
}
$('retry').onclick=()=>{
 if(retryTarget==='map')$('reload').click()
 else if(retryTarget)preview(retryTarget)
}
init()
