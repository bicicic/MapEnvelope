import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bindPostal,findAddress} from '../docs/js/postal.js'
import {locate} from '../docs/js/geocoder.js'

function fields(lookup,onFill){
 const zip=new EventTarget(),address=new EventTarget(),hint={}
 address.value=''
 address.maxLength=66
 bindPostal(zip,address,hint,{lookup,onFill})
 return {zip,address,hint}
}
function input(field,value){
 field.value=value
 field.dispatchEvent(new Event('input'))
}
test('全角・ハイフンの正規化、番号の訂正、手入力の保護',async()=>{
 const calls=[]
 const {zip,address}=fields(async code=>{calls.push(code);return {address:'愛知県名古屋市中区三の丸'}})
 input(zip,'４６０－０００１')
 await Promise.resolve()
 assert.equal(address.value,'愛知県名古屋市中区三の丸')
 input(zip,'460000')
 assert.equal(address.value,'')
 input(zip,'4600001')
 await Promise.resolve()
 input(address,address.value+'1丁目')
 input(zip,'4600002')
 assert.equal(address.value,'愛知県名古屋市中区三の丸1丁目')
 assert.deepEqual(calls,['4600001','4600001'])
})
test('古い応答が手入力や新しい検索結果を上書きしない',async()=>{
 const pending=[],filled=[]
 const {zip,address}=fields(()=>new Promise(resolve=>pending.push(resolve)),result=>filled.push(result.address))
 input(zip,'1000001')
 input(zip,'1000002')
 pending[1]({address:'新住所'})
 pending[0]({address:'旧住所'})
 await Promise.resolve()
 assert.equal(address.value,'新住所')
 input(zip,'1000003')
 input(address,'手入力')
 pending[2]({address:'検索結果'})
 await Promise.resolve()
 assert.equal(address.value,'手入力')
 assert.deepEqual(filled,['新住所'])
})
test('複数候補では共通の市区町村まで補完',async t=>{
 const results=['甲町','乙町'].map(address3=>({address1:'東京都',address2:'千代田区',address3}))
 t.mock.method(globalThis,'fetch',async()=>Response.json({status:200,results}))
 assert.deepEqual(await findAddress('1000000'),{address:'東京都千代田区',first:'東京都千代田区甲町'})
})
test('通信失敗時は手入力を案内',async()=>{
 const {zip,hint}=fields(async()=>{throw Error()})
 input(zip,'1000001')
 await Promise.resolve()
 assert.match(hint.textContent,/手入力/)
})


test('補完住所が見つからない場合だけ別の先頭候補を検索する',async t=>{
 const calls=[]
 globalThis.window={getLatLng(address,ok,fail){
  calls.push(address)
  if(address==='甲町')ok({lng:139,lat:35})
  else fail()
 }}
 t.after(()=>delete globalThis.window)
 const current=()=>true
 assert.deepEqual(await locate('甲町','乙町',current),{point:[139,35],approximate:false})
 assert.deepEqual(await locate('市','甲町',current),{point:[139,35],approximate:true})
 assert.equal((await locate('町','町',current)).point,null)
 assert.equal((await locate('旧住所','甲町',()=>false)).point,null)
 assert.equal((await locate('区','乙町',current)).point,null)
 assert.deepEqual(calls,['甲町','市','甲町','町','旧住所','区','乙町'])
})
