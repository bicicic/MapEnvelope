import {test} from 'node:test'
import assert from 'node:assert/strict'
import {isDemoHosting} from '../docs/js/map.js'

test('無料ホスティングのHTTPSサイトではキー入力を隠す',()=>{
 for(const host of ['bicicic.github.io','demo.netlify.app','demo.vercel.app','demo.pages.dev','app.demo.workers.dev']){
  assert.equal(isDemoHosting(new URL('https://'+host+'/MapEnvelope/')),true,host)
 }
})
test('ローカルや独自ドメイン、対象外のURLではキー入力を残す',()=>{
 for(const url of ['http://127.0.0.1:8123','https://example.com','https://notgithub.io','https://demo.github.io.example.com','https://example.com/demo.github.io']){
  assert.equal(isDemoHosting(new URL(url)),false,url)
 }
})
