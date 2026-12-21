(()=>{
const chapters=[...document.querySelectorAll('section.chapter')]
const bar=document.createElement('div')
bar.className='atlas-bar no-print'
bar.innerHTML='<a href="../index.html">← 继续图解</a><a href="../index.html#library">检索 173 章</a><button type="button">展开源码与实验</button>'
document.body.prepend(bar)
const style=document.createElement('style')
style.textContent=`
html{scroll-behavior:auto!important}
.atlas-bar{display:flex;justify-content:center;align-items:center;gap:4vw;padding:9px 0;background:#102d3d;position:sticky;top:0;z-index:70;font-size:14px}
.atlas-bar a,.atlas-bar button{color:white;font:inherit}
.atlas-bar button{cursor:pointer;background:#006e61;padding:6px;border:none}
.chapter{scroll-margin-top:66px}
.atlas-note{color:#006e61;margin:14px 0}
@media screen{body.brief .chapter :is(.blk-chain,.blk-data,.blk-mistakes,.blk-hands,.arch-figure){display:none}
body.brief #m01-c01 .arch-figure{display:block}}
`
document.head.append(style)
const toggle=bar.querySelector('button')
function mode(short){
 document.body.classList.toggle('brief',short)
 toggle.textContent=short?'展开源码与实验':'收起源码与实验'
}
function change(){
 const el=chapters.find(c=>c.getBoundingClientRect().bottom>75)||chapters[0]
 const y=el.getBoundingClientRect().top
 mode(!document.body.classList.contains('brief'))
 scrollBy(0,el.getBoundingClientRect().top-y)
}
toggle.onclick=change
for(const c of chapters){
 const note=document.createElement('div')
 note.className='atlas-note no-print'
 const m=+c.id.slice(1,3)
 const r=[0,3,3,1,1,1,2,2,2,2,2,3,1,1,1,1,2,2][m]
 note.innerHTML='<a href="../index.html#lesson/'+(m+5)+'/'+r+'">先看本模块图解 →</a>　·　顶部可切换源码索引与实验'
 c.querySelector('.lead').after(note)
}
mode(!location.hash||/^#m\d+-c\d+$/.test(location.hash))
let current
function remember(){
 const c=chapters.find(el=>el.getBoundingClientRect().bottom>85 && el.getBoundingClientRect().top<innerHeight*.6)
 if(c&&current!==c.id){current=c.id;try{localStorage.setItem('agc.chapter',current)}catch{}}
}
addEventListener('scroll',remember,{passive:true})
addEventListener('pageshow',remember)
})()
