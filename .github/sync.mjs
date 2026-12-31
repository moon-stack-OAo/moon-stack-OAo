import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const query = 'query {user(login:"moon-stack-OAo"){pinnedItems(first:6,types:[REPOSITORY]){nodes{... on Repository{nameWithOwner visibility description primaryLanguage{name}}}}}}'
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replace(/\s+/g,' ')

export function render(result) {
  const nodes = result.data?.user?.pinnedItems?.nodes
  if (result.errors?.length || !Array.isArray(nodes) || nodes.some(r => !r?.visibility || !/^[\w.-]+\/[\w.-]+$/.test(r.nameWithOwner))) {
    throw Error('GitHub 返回的置顶信息不完整')
  }
  const repos = nodes.filter(r => r.visibility === 'PUBLIC')
  const lines = ['<!-- 由 .github/sync.mjs 生成，请在脚本内调整布局 -->','','<img width="100%" src="./assets/orbit.svg" alt="Moon. — Full-stack developer">','']
  if (repos.length) {
    lines.push('### SELECTED WORK','','<table>')
    for (let i=0; i<repos.length; i+=2) {
      const pair = repos.slice(i,i+2)
      lines.push('<tr>')
      for (const r of pair) {
        const path = r.nameWithOwner
        const title = path.replace(/^moon-stack-OAo\//i,'')
        const desc = Array.from((r.description || '').split(/[（。；]/)[0] || r.description || '')
        const summary = escape(desc.slice(0,80).join('')) + (desc.length>80?'…':'')
        const lang = r.primaryLanguage ? '　<code>'+escape(r.primaryLanguage.name)+'</code>' : ''
        lines.push('<td '+(pair.length===1?'colspan="2"':'width="50%"')+' valign="top">',
          '<a href="https://github.com/'+path+'"><b>'+title+'</b></a>'+lang,
          summary ? '<br>'+summary : '<br>github.com/'+path,'</td>')
      }
      lines.push('</tr>')
    }
    lines.push('</table>','')
  }
  return lines.concat('**Java**　 /　 Spring Boot　 /　 Flutter　 /　 Cloudflare','').join('\n')
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const json = execFileSync('gh',['api','graphql','-f','query='+query],{encoding:'utf8'})
  writeFileSync('README.md',render(JSON.parse(json)))
}
