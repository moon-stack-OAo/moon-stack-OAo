import {execFileSync} from 'node:child_process'
import {writeFileSync,existsSync,unlinkSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const query = 'query {user(login:"moon-stack-OAo"){pinnedItems(first:6,types:[REPOSITORY]){nodes{... on Repository{nameWithOwner visibility description primaryLanguage{name}}}}}}'
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replace(/\s+/g,' ')

const icons = {
  DevCoffer: ['#dbe8ff','#284db1','M3 7h18v13H3z M8 7V4h8v3 M3 12h18 M10 12v2h4v-2'],
  qingying: ['#cef2e5','#136957','M3 5h18v14H3z M10 9l5 3-5 3z'],
  wechat_tool: ['#e8dfff','#6943ac','M3 4h14v12H3z M3 8h14 M8 16v4h13V9h-4'],
  count_down_tool: ['#ffead2','#99491c','M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M10 2h4 M12 2v4 M12 14l3-4 M18 8l2-2'],
  Ai_Studio_Flutter: ['#d7efff','#12648a','M4 4h16v13h-9l-6 4v-4H4z M8 9h8 M8 12h5']
}

// 中英文混排时按字符宽度预留空间，避免裁切 Unicode 代理对。
function fit(text, limit) {
  let out = ''
  for (const ch of text) {
    limit -= /[MW@]/.test(ch) ? 1 : /[A-Z]/.test(ch) ? .76 : ch.codePointAt(0)<128 ? .58 : 1
    if (limit < 0) return escape(out.trimEnd()+'…')
    out += ch
  }
  return escape(out)
}

function card(title, desc, language) {
  const [bg,ink,path] = Object.hasOwn(icons,title) ? icons[title] :
    ['#dfe6fc','#394e91','M5 4h14v16H5z M9 4v16 M12 9h4']
  return `<svg xmlns="http://www.w3.org/2000/svg" width="364" height="108" viewBox="0 0 364 108">
<style>
.panel{fill:#fff;stroke:#d7deea}text{font-family:Arial,"Microsoft YaHei",sans-serif;fill:#19243e}
.meta{fill:#586780}
@media(prefers-color-scheme:dark){.panel{fill:#121a29;stroke:#303d55}text{fill:#edf3ff}.meta{fill:#adbbd3}}
</style>
<rect class="panel" x="3.5" y="4.5" width="357" height="99" rx="13"/>
<rect x="19" y="22" width="43" height="43" rx="12" fill="${bg}"/>
<path transform="translate(27 30) scale(1.12)" d="${path}" stroke="${ink}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
<path d="M329 34l10-10m-9 0h9v9" fill="none" stroke="#8695ae" stroke-width="1.6"/>
<text x="76" y="37" font-size="17" font-weight="bold">${fit(title,13)}</text>
<text x="76" y="60" font-size="13" class="meta">${fit(desc,19)}</text>
<circle cx="80" cy="82" r="4" fill="${language==='Python'?'#5387bf':language==='Dart'?'#18b8ab':'#637dde'}"/>
<text x="91" y="86" class="meta" font-size="12">${fit(language,28)}</text>
</svg>
`
}

export function render(result) {
  const nodes = result.data?.user?.pinnedItems?.nodes
  if (result.errors?.length || !Array.isArray(nodes) || nodes.some(r => !r?.visibility || !/^[\w.-]+\/[\w.-]+$/.test(r.nameWithOwner))) {
    throw Error('GitHub 返回的置顶信息不完整')
  }
  const repos = nodes.filter(r => r.visibility === 'PUBLIC')
  const lines = ['<!-- 由 .github/sync.mjs 生成，请在脚本内调整布局 -->','','<img width="100%" src="./assets/orbit.svg" alt="Moon. — Full-stack developer">','']
  const cards = []
  if (repos.length) {
    lines.push('### SELECTED WORK','','<p align="center">')
    for (const r of repos) {
      const title = r.nameWithOwner.replace(/^moon-stack-OAo\//i,'')
      const desc = (r.description || '').split(/[（。；，]/)[0].trim().replace(/^一个基于 [A-Za-z0-9 .+-]+ 的/, '') || r.nameWithOwner
      const language = r.primaryLanguage?.name || 'Public repository'
      cards.push(card(title,desc,language))
      const alt = escape(title+' · '+desc+' · '+language).replaceAll('"','&quot;')
      lines.push(`<a href="https://github.com/${r.nameWithOwner}"><img width="364" src="./assets/work-${cards.length}.svg" alt="${alt}"></a>`)
    }
    lines.push('</p>','')
  }
  lines.push('<p align="center"><sub>Java　 ·　 Spring Boot　 ·　 Flutter　 ·　 Cloudflare</sub></p>','')
  return {html:lines.join('\n'),cards}
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const json = execFileSync('gh',['api','graphql','-f','query='+query],{encoding:'utf8'})
  const {html,cards} = render(JSON.parse(json))
  for (let i=0; i<6; i++) {
    const file = 'assets/work-'+(i+1)+'.svg'
    if (cards[i]) writeFileSync(file,cards[i])
    else if (existsSync(file)) unlinkSync(file)
  }
  writeFileSync('README.md',html)
}
