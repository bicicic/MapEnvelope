export async function findAddress(zip,signal){
 const response=await fetch('https://zipcloud.ibsnet.co.jp/api/search?zipcode='+zip+'&limit=1000',
  {signal,cache:'no-store',referrerPolicy:'no-referrer'})
 if(!response.ok)throw Error()
 const {status,results}=await response.json()
 if(status!==200)throw Error()
 if(!results?.length)return null
 let address=''
 for(const key of ['address1','address2','address3']){
  const part=results[0][key]
  if(!part||!results.every(row=>row[key]===part))break
  address+=part
 }
 const {address1,address2,address3}=results[0]
 return {address,first:[address1,address2,address3].join('')}
}

export function bindPostal(zip,address,hint,{lookup=findAddress,onFill=()=>{}}={}){
 let filled='',request
 function cancel(){
  request?.abort()
  request=null
  hint.textContent=''
 }
 address.addEventListener('input',()=>{
  cancel()
  filled=''
 })
 function fill(value){
  address.value=value
  address.dispatchEvent(new Event('input',{bubbles:true}))
  filled=value
 }
 zip.addEventListener('input',async event=>{
  cancel()
  if(event.isComposing)return
  zip.value=zip.value.normalize('NFKC').replace(/[ー−‐]/g,'-')
  if(filled && address.value===filled)fill('')
  if(!/^\d{3}-?\d{4}$/.test(zip.value))return
  if(address.value.trim()){
   hint.textContent='入力済みの住所と郵便番号をご確認ください。'
   return
  }
  const current=request=new AbortController()
  const timer=setTimeout(()=>current.abort(),8000)
  hint.textContent='住所を検索しています…'
  try{
   const result=await lookup(zip.value.replace('-',''),current.signal)
   if(request!==current||address.value.trim())return
   const value=result?.address
   if(!value||value.length>66){
    hint.textContent='住所を特定できません。手入力してください。'
    return
   }
   fill(value)
   hint.textContent='住所を確認し、町名・番地などの続きを入力してください。'
   onFill(result)
  }catch{
   if(request===current)hint.textContent='住所を取得できません。手入力してください。'
  }finally{
   clearTimeout(timer)
   if(request===current)request=null
  }
 })
}
