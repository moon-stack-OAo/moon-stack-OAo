import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { writeFileSync, rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { banner, card, escape } from './portfolio.mjs'

const owner = 'moon-stack-OAo'
const limit = 6
const query = `query {user(login:"${owner}"){pinnedItems(first:${limit},types:[REPOSITORY]){nodes{... on Repository{nameWithOwner visibility description primaryLanguage{name}}}}}}`

// 同一序号可能换项目，让图片缓存随内容更新。
function image(name, svg, alt, mobile) {
  const src = (file, content) => `./assets/${file}.svg?v=${createHash('sha256').update(content).digest('hex').slice(0,10)}`
  const img = `<img src="${src(name,svg)}" alt="${escape(alt)}">`
  if (!mobile) return img
  return `<picture><source media="(max-width: 1099px)" srcset="${src(mobile.name,mobile.svg)}">${img}</picture>`
}

export function render(result) {
  const nodes = result?.data?.user?.pinnedItems?.nodes
  if (result?.errors?.length || !Array.isArray(nodes) || nodes.length > limit ||
      nodes.some(r => !r?.visibility || !/^[\w.-]+\/[\w.-]+$/.test(r.nameWithOwner))) {
    throw Error('GitHub 返回的置顶信息不完整')
  }
  const repos = nodes.filter(r => r.visibility === 'PUBLIC')
  const header = banner(false, repos.length)
  const mobile = banner(true, repos.length)
  const alt = `Moon. — Full-stack developer · Java / Spring Boot / Flutter / Cloudflare${repos.length ? ' · Selected projects' : ''}`
  const lines = ['<!-- 由 .github/sync.mjs 生成，视觉模板见 .github/portfolio.mjs -->','',
    '<p align="center">',image('banner',header,alt,{name:'banner-mobile',svg:mobile}),'<br>']
  const cards = []
  let wide
  for (const r of repos) {
    const [user,name] = r.nameWithOwner.split('/')
    const title = user.toLowerCase() === owner.toLowerCase() ? name : r.nameWithOwner
    const raw = r.description?.trim() || r.nameWithOwner
    const summary = raw.replace(/（[^）]+）/g,'').split(/[。；]|，支持/)[0]
      .replace(/^一个基于 [\w .+-]+ 的/,'').trim() || raw
    const language = r.primaryLanguage?.name || 'Public repository'
    const info = {title,summary,language}
    const svg = card(info,false)
    cards.push(svg)
    const file = `work-${cards.length}`
    const label = `${title} · ${raw} · ${language}`
    const last = repos.length % 2 && cards.length === repos.length
    if (last) wide = card(info,true)
    const img = last ? image('work-wide',wide,label,{name:file,svg}) : image(file,svg,label)
    if (last && cards.length > 1) lines.push('<br>')
    lines.push(`<a href="https://github.com/${r.nameWithOwner}">${img}</a>`)
  }
  lines.push('</p>','')
  return {html:lines.join('\n'),cards,banner:header,mobile,wide}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const json = execFileSync('gh',['api','graphql','-f','query='+query],{encoding:'utf8'})
  const result = render(JSON.parse(json))
  function save(name, content) {
    const file = new URL('../'+name,import.meta.url)
    if (content === undefined) rmSync(file,{force:true})
    else writeFileSync(file,content)
  }
  save('assets/banner.svg',result.banner)
  save('assets/banner-mobile.svg',result.mobile)
  save('assets/work-wide.svg',result.wide)
  for (let i=0; i<limit; i++) save(`assets/work-${i+1}.svg`,result.cards[i])
  save('README.md',result.html)
}
