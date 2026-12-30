'use strict'
const $=id=>document.getElementById(id),homeEl=$('home'),readerEl=$('reader'),panel=$('panel'),light=$('light')
const url=n=>n?'art/'+Math.ceil(n/81)+'/'+n+'.webp':'cover.webp'
const icon=id=>'<svg><use href="#'+id+'"/></svg>'
const key='znrw-v1-',get=k=>{try{return Number(localStorage.getItem(key+k))||0}catch{return 0}},save=(k,v)=>{try{localStorage.setItem(key+k,v)}catch{}}
const order=Array.from(new Set([0,...pages.map(p=>p[1])]))
let pos=Math.max(0,Math.min(pages.length-1,get('page'))),pic=0,size=get('size'),token=0
function back(){readerEl.hidden=true;homeEl.hidden=false;$('begin').textContent=pos?'继续阅读':'开始阅读'}
back()
function applyFont(){document.documentElement.style.setProperty('--fs',['','21px','24px','16px'][size])}
function font(){size=(size+1)%4;save('size',size);applyFont()}
applyFont()
function readPage(n){
 if(n<0)return
 if(n>=pages.length){back();return}
 panel.close();pos=n;save('page',pos);readerEl.hidden=false;homeEl.hidden=true
 let [c,a,t]=pages[n],start=chapters[c][0],end=chapters[c+1]?.[0]??pages.length
 $('chapter').innerHTML=icon('list')+chapters[c][1]
 $('number').textContent=(pos-start+1)+' / '+(end-start)
 $('next').innerHTML=(pos===pages.length-1?'回封面':pos+1===end?'下一章':'下一页')+icon('right')
 $('copy').textContent=t
 $('copy').parentElement.scrollTop=0
 $('bar').style.width=(pos+1)*100/pages.length+'%'
 let req=++token,src=url(a),scene=$('scene')
 if(scene.getAttribute('src')!==src){
 let im=new Image()
 im.onload=()=>{if(req===token){scene.src=src;$('art').style.setProperty('--bg','url('+src+')')}}
 im.onerror=()=>{if(req===token){scene.src='cover.webp'}}
 im.src=src
 }
 if(n&&pages[n-1][1]===a&&scene.getAttribute('src')===src)return
 let next=a,len=0
 for(let i=n+1;i<pages.length&&len<2;i++)if(pages[i][1]!==next){
 let im=new Image();im.fetchPriority='low';im.src=url(next=pages[i][1]);len++;if(navigator.connection?.saveData)break}
}
function step(k){if(k<0&&!pos)back();else readPage(pos+k)}
function menu(g){
 let wrap=$('items');wrap.className=g?'gallery':'';wrap.replaceChildren()
 panel.querySelectorAll('header button').forEach((b,i)=>b.classList.toggle('on',i===g))
 let data=g?order.map((i)=>[i,'插画 '+i]):chapters
 data.forEach(([n,label],i)=>{
 let b=document.createElement('button'),im=new Image();im.loading='lazy';im.decoding='async';im.src=url(g?n:pages[n][1]);im.alt=g?label:'';b.append(im)
 if(!g){b.append(label);if(i===pages[pos][0])b.className='on'}
 b.onclick=()=>g?view(i):readPage(n)
 wrap.append(b)
 })
 if(!panel.open)panel.showModal();wrap.scrollTop=0
 if(!g)wrap.querySelector('.on')?.scrollIntoView({block:'nearest'})
}
function view(n){pic=(n+count+1)%(count+1);$('big').src=url(order[pic]);$('index').textContent=(pic+1)+' / '+(count+1);if(!light.open)light.showModal()}
function toScene(){
 light.close()
 readPage(pic?pages.findIndex(p=>p[1]===order[pic]):0)
}
async function expand(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
if(!navigator.connection?.saveData){let im=new Image();im.fetchPriority='low';im.src=url(pages[pos][1])}
if(!document.fullscreenEnabled)document.querySelectorAll('.expand').forEach(b=>b.hidden=true)
document.addEventListener('keydown',e=>{
 if(panel.open&&!light.open)return
 if(e.key==='Escape'&&!readerEl.hidden&&!light.open&&!document.fullscreenElement)back()
 if(homeEl.hidden||light.open){
 let k=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'||(e.key===' '&&document.activeElement.tagName!=='BUTTON')?1:0
 if(k){e.preventDefault();light.open?view(pic+k):step(k)}
 }
})
let startX,startY,swiped=0
document.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY},{passive:true})
document.addEventListener('touchend',e=>{
 let x=e.changedTouches[0].clientX-startX,y=e.changedTouches[0].clientY-startY
 if(Math.abs(x)>55&&Math.abs(x)>2*Math.abs(y)){
 let k=x>0?-1:1
 if(light.open)view(pic+k);else if(!panel.open&&homeEl.hidden)step(k);else return
 swiped=Date.now()
 }},{passive:true})
document.addEventListener('click',e=>{if(Date.now()-swiped<320){e.stopPropagation();e.preventDefault()}},true)
