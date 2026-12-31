export const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;').replace(/\s+/g,' ')

function svg(width,height,body) {
  // 双列各留 6px 内边距，宽图对齐两张封面的外沿。
  const padding = width === 370 ? 6 : 0
  const display = width === 370 ? 370 : 728
  const viewport = width + padding*2
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${display}" height="${Math.round(height*display/viewport)}" viewBox="${-padding} 0 ${viewport} ${height}">
<style>
text{font-family:Inter,Arial,"Microsoft YaHei",sans-serif}
.ink{fill:#111525}.muted{fill:#505970}.paper{fill:#f0f4ff}.blue{fill:#315efb}
@media(prefers-color-scheme:dark){
  .ink{fill:#f4f7ff}.muted{fill:#acb6ca}.paper{fill:#151d31}.blue{fill:#7395ff}
  .cover{fill:var(--night)}
}
</style>
${body}
</svg>
`
}

export function banner(mobile,projects) {
  const w = mobile ? 370 : 760
  const h = mobile ? 154 : 244
  const ribbon = Array.from({length:39},(_,i)=>{
    const x = i*2, y = i*1.7
    return `<path stroke="rgb(${38+i*3},${73+i*3},250)" d="M${8+x} 244 C${124+x} 217 ${69+x} ${-45+y} ${190+x} ${84+y} S${305+x} ${145+y} ${364+x} 0"/>`
  }).join('\n')
  const stack = 'Java　/　Spring Boot　/　Flutter　/　Cloudflare'
  const section = projects ? `<text x="0" y="${h+(mobile?48:55)}" font-size="${mobile?21:24}" font-weight="bold" class="ink">Selected projects</text>` : ''
  const stacked = mobile && projects
  return svg(w,h+(stacked?90:76),`<defs><clipPath id="hero"><rect width="${w}" height="${h}" rx="18"/></clipPath></defs>
<g clip-path="url(#hero)">
<rect class="paper" width="${w}" height="${h}"/>
<g transform="${mobile?'translate(155 0) scale(.49 .632)':'translate(306 0)'}" fill="none" stroke-width="1.5">
${ribbon}
</g>
<text class="ink" x="${mobile?16:36}" y="${mobile?76:126}" font-size="${mobile?47:88}" font-weight="bold" letter-spacing="-2" textLength="${mobile?124:232}" lengthAdjust="spacingAndGlyphs">Moon</text>
<circle class="blue" cx="${mobile?148:284}" cy="${mobile?72:119}" r="${mobile?5:9}"/>
<text class="muted" x="${mobile?19:41}" y="${mobile?108:174}" font-size="${mobile?14:21}">Full-stack developer</text>
</g>
${section}
<text class="muted" x="${!mobile && projects?w:0}" y="${h+(stacked?80:54)}" text-anchor="${!mobile && projects?'end':'start'}" font-size="${mobile?13:14}">${stack}</text>`)
}

// 封面是功能示意；固定文案与动态仓库数据分开处理。
const covers = {
  DevCoffer: ['#c9daff','#203970',`<g transform="translate(43 23)">
<rect width="284" height="162" rx="10" fill="#14213b"/>
<circle cx="18" cy="16" r="3" fill="#ff856c"/><circle cx="29" cy="16" r="3" fill="#ffd679"/><circle cx="40" cy="16" r="3" fill="#62e4a7"/>
<text x="126" y="20" fill="#c6d1e5" font-size="11">JSON</text>
<path d="M0 31H284" stroke="#304264"/>
<text x="15" y="52" fill="#849dc9" font-size="11"><tspan x="15">1</tspan><tspan x="15" dy="19">2</tspan><tspan x="15" dy="19">3</tspan><tspan x="15" dy="19">4</tspan><tspan x="15" dy="19">5</tspan></text>
<text y="52" fill="#b1f6df" font-size="13"><tspan x="39">{</tspan><tspan x="54" dy="19">"name": "Moon",</tspan><tspan x="54" dy="19" fill="#8cc5ff">"tools": ["JSON", "Base64"],</tspan><tspan x="54" dy="19">"offline": true</tspan><tspan x="39" dy="19">}</tspan></text></g>`],

  qingying: ['#aee6d7','#13483f',`<g transform="translate(42 24)">
<rect width="286" height="114" rx="12" fill="white"/>
<rect x="15" y="15" width="48" height="39" rx="6" fill="#133e39"/>
<path d="M34 28l12 7-12 7Z" fill="#89f5d1"/>
<text x="75" y="29" font-weight="bold" font-size="15" fill="#19243a">Coastline.mp4</text>
<text x="75" y="47" font-size="11" fill="#586979">1080p　/　H.264　/　AAC</text>
<path d="M16 74H270" stroke="#def0eb" stroke-width="5"/><path d="M16 74H188" stroke="#0fa585" stroke-width="5"/>
<text x="16" y="97" font-size="11" fill="#00775e">Compressing video<tspan x="245">68%</tspan></text></g>`],

  wechat_tool: ['#d5eed1','#234136',`<rect x="45" y="21" width="221" height="106" rx="10" fill="#248675"/>
<path d="M62 36h.1m11 0h.1m11 0h.1" stroke="#9ce3c6" stroke-linecap="round" stroke-width="6"/>
<rect x="84" y="51" width="238" height="90" rx="11" fill="white" opacity=".92"/>
<text x="102" y="81" font-size="14" font-weight="bold" fill="#19243a">Window opacity<tspan x="269" fill="#137b60">75%</tspan></text>
<path d="M102 110H304" stroke="#c6dad4" stroke-width="5"/><path d="M102 110H253" stroke="#137b60" stroke-width="5"/>
<circle cx="253" cy="110" r="7" stroke="#137b60" stroke-width="5" fill="white"/>`],

  count_down_tool: ['#ffdbbe','#603b2c',`<rect x="54" y="28" width="262" height="106" rx="17" fill="#212027"/>
<text x="74" y="98" fill="white" font-size="53" font-weight="bold">24:08</text>
<circle cx="271" cy="78" r="22" fill="#ff693e"/>
<path d="M266 70v16m10-16v16" stroke="white" stroke-width="5"/>
<path d="M78 116H292" stroke="#53484a" stroke-width="3"/><path d="M78 116H242" stroke="#ff693e" stroke-width="3"/>`],

  Ai_Studio_Flutter: ['#dad6ff','#373567',`<g fill="#5043bb">
<rect width="524" height="176" rx="12" fill="white"/>
<path fill="#f3f2ff" d="M12 0H129V176H0V12Q0 0 12 0"/>
<text x="17" y="31" font-size="16" font-weight="bold">AI Studio</text>
<text x="17" y="62" font-size="12" fill="#19243a">+　New chat<tspan x="31" dy="30">History</tspan></text>
<rect x="295" y="17" width="210" height="33" rx="10" fill="#eceaff"/>
<text x="310" y="38" font-size="13">Transcribe this recording.</text>
<circle cx="162" cy="82" r="14"/><text x="155" y="87" font-size="13" fill="white">AI</text>
<text x="190" y="72" font-size="12" fill="#19243a">Audio<tspan x="455" y="90" fill="#5043bb">0:24</tspan></text>
<path stroke="#8576eb" stroke-width="3" d="${Array.from({length:50},(_,i)=>{
    const h = Math.round(2+10*Math.abs(Math.cos(i*.45)*Math.sin(i*1.25)))
    return `M${190+5*i} ${91-h}v${2*h}`
  }).join('')}"/>
<rect x="148" y="119" width="354" height="34" rx="10" fill="#f3f4fa"/></g>`]
}

const fallback = ['#dbe4fa','#253556',`<rect x="67" y="30" width="236" height="102" rx="12" fill="#172442"/>
<path d="M120 65l-15 16 15 16m32-32 15 16-15 16m-10-37-12 42" fill="none" stroke="#90baff" stroke-width="4"/>
<text x="184" y="87" font-size="17" fill="white">Repository</text>`]

function fit(text, pixels, size) {
  let out = ''
  for (const ch of text) {
    pixels -= size * (/[MWmw@]/.test(ch) ? 1 : /[A-Z]/.test(ch) ? .8 : ch.codePointAt(0)<128 ? .61 : 1)
    if (pixels < size) return escape(out.trimEnd()+'…')
    out += ch
  }
  return escape(out)
}

export function card({title,summary,language},wide) {
  const w = wide ? 760 : 370
  const [day,night,art] = Object.hasOwn(covers,title) ? covers[title] : fallback
  const transform = title === 'Ai_Studio_Flutter'
    ? (wide ? 'translate(118 20)' : 'translate(-86 25) scale(.8)')
    : `translate(${(w-370)/2} 0)`
  const label = fit(language,128,13)
  const reserve = Math.min(128,language.length*10+10)
  return svg(w,254,`<defs><clipPath id="panel"><rect width="${w}" height="162" rx="14"/></clipPath></defs>
<g clip-path="url(#panel)">
<rect class="cover" width="${w}" height="162" fill="${day}" style="--night:${night}"/>
<g transform="${transform}">${art}</g>
</g>
<text class="ink" x="1" y="196" font-size="19" font-weight="bold">${fit(title,w-40-reserve,19)}</text>
<text class="muted" x="${w-34}" y="195" text-anchor="end" font-size="13">${label}</text>
<path d="M${w-16} 195l12-12m-11 0h11v11" fill="none" stroke="#6583bb" stroke-width="2"/>
<text class="muted" x="1" y="224" font-size="14">${fit(summary,w-6,14)}</text>`)
}
