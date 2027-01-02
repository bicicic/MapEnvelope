import {test} from 'node:test'
import assert from 'node:assert/strict'
import {addressLines,searchText} from '../docs/js/address.js'
test('印刷の改行は残し、住所検索では連結する',()=>{
 for(const br of ['\n','\r\n','\r']){
  const lines=['東京都千代田区','丸の内一丁目','テストビル 101']
  assert.deepEqual(addressLines(lines.join(br)),lines)
  assert.equal(searchText(lines.join(br)),lines.join(''))
 }
})
test('自動折り返し、空行、行数超過を保持する',()=>{
 const line='市'.repeat(22)
 assert.deepEqual(addressLines(line.repeat(3)),[line,line,line])
 assert.deepEqual(addressLines(line+'町\n\n101'),[line,'町','','101'])
})
