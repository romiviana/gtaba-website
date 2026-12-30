const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const html = fs.readFileSync('index.html', 'utf8')
const app = fs.readFileSync('app.js', 'utf8')

// Check the actual scroll handler across section boundaries and the footer.
const positions = [0, 3500, 4500, 9000]
const links = ['#inicio', '#juego', '#memory', '#comunidad'].map((hash, i) => ({
 hash, attributes: {}, classList: { toggle() {} },
 setAttribute(k, v) { this.attributes[k] = v },
 removeAttribute(k) { delete this.attributes[k] }
}))
let scroll = 0
const context = {
 links, innerHeight: 1000, scrollY: 0, travel: 3000, filmFrame: 0,
 filmProgress: 3, target: 3,
 root: { classList: { contains: () => true } },
 header: { classList: { add() {} } },
 all: () => links,
 $: hash => ({ getBoundingClientRect: () => ({ top: positions[links.findIndex(l => l.hash === hash)] - scroll }) })
}
vm.createContext(context)
vm.runInContext(app.slice(app.indexOf('function scrollState(){'), app.indexOf("addEventListener('scroll',scrollState")), context)
for (const [y, expected] of [[0,0],[3100,1],[4100,2],[6000,2],[8600,3],[14000,3],[0,0]]) {
 scroll = context.scrollY = y
 vm.runInContext('scrollState()', context)
 assert.deepEqual(links.filter(l => l.attributes['aria-current']).map(l => l.hash), [links[expected].hash])
}

// Run the complete city renderer through its canvas fallback at each story stage.
let drawCount = 0, scrollProgress = 0, paused = false
const frames = [], observers = []
const gradient = { addColorStop() {} }
const ink = new Proxy({}, {
 get(t, key) {
  if (key in t) return t[key]
  if (/^create.*Gradient$/.test(key)) return () => gradient
  if (key === 'getImageData') return () => {
   const data = new Uint8ClampedArray(1200 * 360 * 4)
   for(let x=100;x<1100;x++)for(let y=80;y<260;y++) data[(y*1200+x)*4+3]=255
   return { data }
  }
  return (...args) => {
   for (const v of args) if (typeof v === 'number') assert(Number.isFinite(v), key)
   drawCount++
  }
 }, set(t,k,v) { t[k]=v; return true }
})
function element() {
 const properties = new Map()
 return {
  width: 0, height: 0, clientWidth: 1920, clientHeight: 1080,
  attributes: {}, style: {setProperty(k,v){properties.set(k,v)}},
  classList: {toggle(){},contains:()=>paused},
  setAttribute(k,v){this.attributes[k]=v}, addEventListener(){},
  getContext: kind => kind === 'webgl' ? null : ink,
  getBoundingClientRect: () => ({top:-scrollProgress*3400,bottom:4400-scrollProgress*3400,height:4400}),
  insertBefore(){}, replaceWith(){}, cloneNode:()=>element()
 }
}
const nodes = Object.fromEntries(['#viaje','.night-frame','.night-clock time','.night-question','#community-question','#comunidad','#windows','.night-clock'].map(s=>[s,element()]))
const captions = Array.from({length:4},element)
const cityContext = {
 $:s=>nodes[s],all:()=>captions,root:{classList:{contains:()=>paused}},
 document:{hidden:false,createElement:element,addEventListener(){}},
 window:{},baSky:{day:.5,rain:0},devicePixelRatio:2,
 requestAnimationFrame:f=>{frames.push(f);return frames.length},addEventListener(){},
 IntersectionObserver:class{constructor(f){this.f=f;observers.push(this)}observe(){}},
 MutationObserver:class{observe(){}},fetch:()=>new Promise(()=>{}),console,Intl,Date,Math
}
vm.runInNewContext(fs.readFileSync('city.js','utf8'),cityContext)
observers[0].f([{isIntersecting:true}])
let now=1000
for(const progress of [0,.2,.4,.6,.8,1]){
 scrollProgress=progress
 for(let i=0;i<90;i++) {const frame=frames.shift();if(frame)frame(now+=50)}
}
paused=true
const frame=frames.shift();if(frame)frame(now+=50)
assert(captions.every(el=>el.attributes['aria-hidden']==='false'))
assert(drawCount>1000)
for(const text of ['Times Square.','Hollywood.','Ocean Drive.','Nosotros tenemos'])assert(html.includes(text))
console.log('PASS: section navigation, full city canvas fallback through the timeline, finite drawing coordinates, paused story accessibility, original texts.')
