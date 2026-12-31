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
test('清空置顶时隐藏整段，保留署名和技术栈',()=>{
  const {html,banner} = render(data([]))
  assert.doesNotMatch(html + banner,/Selected projects|work-\d/)
  assert.match(banner,/Cloudflare/)
})
test('一至六个置顶项目：奇数末项有宽屏版，窄屏始终使用普通版',()=>{
  const nodes = Array.from({length:6},(_,i)=>({...repo,nameWithOwner:`other/item-${i}`}))
  for(let count=1;count<=6;count++){
    const {html,cards,wide}=render(data(nodes.slice(0,count)))
    assert.equal(cards.length,count)
    assert.equal(Boolean(wide),!!(count%2))
    assert.equal(html.includes('work-wide.svg'),!!wide)
    assert.match(html,/banner-mobile.svg/)
    assert.ok(cards.every(svg=>svg.includes('Repository') && svg.includes('width="370"')))
    if(wide) assert.ok(wide.includes(`other/item-${count-1}`))
  }
})
test('换序时封面跟随仓库，外部同名项目使用通用封面',()=>{
  const own = {...repo,nameWithOwner:'moon-stack-OAo/qingying'}
  const other = {...repo,nameWithOwner:'other/qingying'}
  const first=render(data([own,other]))
  const next=render(data([other,own]))
  assert.match(first.cards[0],/Coastline.mp4/)
  assert.doesNotMatch(first.cards[1],/Coastline.mp4/)
  assert.equal(first.cards[0],next.cards[1])
  assert.notEqual(first.html.match(/work-1.svg[^"]*/)[0],next.html.match(/work-1.svg[^"]*/)[0])
})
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
