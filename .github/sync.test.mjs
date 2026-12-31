import test from 'node:test'
import assert from 'node:assert/strict'
import { render } from './sync.mjs'
const repo = {nameWithOwner:'moon-stack-OAo/demo',visibility:'PUBLIC',description:'<img> & **demo**',primaryLanguage:null}
const data = nodes => ({data:{user:{pinnedItems:{nodes}}}})
test('只展示公开仓库，保留顺序并转义描述',()=>{
  const {html,cards} = render(data([repo,{...repo,visibility:'PRIVATE',nameWithOwner:'secret/private'},{...repo,nameWithOwner:'other/second'},{...repo,nameWithOwner:'other/last'}]))
  assert.ok(!html.includes('secret') && cards[0].includes('&lt;img&gt; &amp;'))
  assert.match(html,/demo[\s\S]*second[\s\S]*work-3.svg[\s\S]*last/)
})
test('清空置顶时隐藏整段',()=>assert.ok(!render(data([])).html.includes('SELECTED WORK')))
test('错误或不完整响应不能覆盖主页',()=>{
  for (const input of [{},{...data([]),errors:[{}]},data([null]),data([{}])]) assert.throws(()=>render(input))
})
test('长文本、主题和链接',()=>{
  const {html,cards}=render(data([{...repo,description:'长'.repeat(150),primaryLanguage:{name:'C++'}}]))
  assert.match(cards[0],/…/)
  assert.match(cards[0],/prefers-color-scheme/)
  assert.match(html,/href="https:\/\/github.com\/moon-stack-OAo\/demo"/)
  assert.equal(render(data([])).cards.length,0)
})
