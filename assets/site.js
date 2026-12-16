const root=document.documentElement
try{root.classList.toggle('dark',localStorage.getItem('yan-theme')==='dark')}catch{}
const $=selector=>document.querySelector(selector)
document.addEventListener('DOMContentLoaded',()=>{
  const theme=$('#theme')
  theme.hidden=false
  theme.setAttribute('aria-pressed',root.classList.contains('dark'))
  theme.onclick=()=>{
    const dark=root.classList.toggle('dark')
    theme.setAttribute('aria-pressed',dark)
    try{localStorage.setItem('yan-theme',dark?'dark':'light')}catch{}
  }
  if($('.art canvas')) installation($('.art canvas'))
  if($('.gallery')) gallery()
  if($('.timeline')) timeline()
  if($('.flow-water')) flow()
  if($('.lead-stage')) leadStage()
  if($('.station-rail')) stationRail()
  if($('.ledger-art')) ledgerArt()
  revealPage()
  if($('.essay-toc')) tocSpy()
  if(location.pathname.endsWith('/archive.html')){
    const path={'思考':'research','创造':'create','经历':'life','热爱':'taste','人生':'life','品味':'taste','随笔':'life','研究':'research','探索':'research'}
    let route
    try{route=path[decodeURIComponent(location.hash.slice(1))]}catch{}
    location.replace((routesafe(route)?route:'index')+'.html')
  }
})
function routesafe(route){return typeof route==='string'&&/^[a-z]+$/.test(route)}

const {sin,cos,PI}=Math
function size(canvas){
  const ratio=Math.min(devicePixelRatio,2)
  canvas.width=Math.round(canvas.clientWidth*ratio)
  canvas.height=Math.round(canvas.clientHeight*ratio)
}
// Each filament sweeps a twisted ribbon in 3D. Project after yaw and pitch.
function render(canvas,t,yaw,pitch,twist,count,form=0,crop=-1){
  const ctx=canvas.getContext('2d')
  const w=canvas.width,h=canvas.height
  if(!w||!h)return
  let scale=Math.min(w/3.54,h/3.05)*([.82,2.3,1.27][crop]||1)
  const cx=w*[.5,.59,.98][crop]||w*.5,cy=h*[.5,.58,.71][crop]||h*.5
  ctx.resetTransform()
  ctx.clearRect(0,0,w,h)
  const a=.88+pitch+.10*sin(t*.5),b=yaw-.28+.16*sin(t*.45)
  const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b)
  const slices=280,axes=[]
  for(let j=0;j<=slices;j++){
    const u=j*2*PI/slices
    const k=2*u-.62+.41*sin(t*.57)+.84*form
    const r=1+.11*cos(3*u+.3+t*.25)+.05*sin(u*2+form)
    const z=.37*sin(2*u+.55+t*.42)+.11*cos(3*u+form)
    axes.push([cos(u),sin(u),r,z,cos(k)*.57*twist,sin(k)*.85*twist,sin(3*u+t*.3)])
  }
  // Fit the projected edges when the visitor rotates or stretches the ribbon.
  if(crop<1){
    let maxX=0,maxY=0
    for(const [c,s,r,z,dr,dz,wave] of axes){
      for(const v of [-1,0,1]){
        const R=r+dr*v+.13*v*v*wave
        const x=c*R,y=s*R,height=z+dz*v+.28*v*v
        const ry=y*ca-height*sa, perspective=1/(1-.09*(y*sa+height*ca))
        maxX=Math.max(maxX,Math.abs(x*cb-ry*sb)*perspective)
        maxY=Math.max(maxY,Math.abs(x*sb+ry*cb)*perspective)
      }
    }
    scale=Math.min(scale,w*.47/maxX,h*.47/maxY)
  }
  ctx.setTransform(scale,0,0,scale,cx,cy)
  const px=Math.min(devicePixelRatio,2)/scale
  ctx.lineJoin='round'
  for(let i=0;i<count;i++){
    const f=i/(count-1),v=f*2-1
    const strand=sin(i*781.34)
    const q=v+strand*.003
    const tone=.38+.19*cos(v*7+t*.3)+.16*cos(i*1.89)
    ctx.strokeStyle='rgba(248,246,237,'+Math.max(.09,tone)+')'
    ctx.lineWidth=px*(.55+.21*strand)
    ctx.beginPath()
    for(let j=0;j<=slices;j++){
      const [c,s,r,z,dr,dz,wave]=axes[j]
      const radius=r+dr*q+.13*q*q*wave
      const x=c*radius, y=s*radius, height=z+dz*q+.28*q*q
      const ry=y*ca-height*sa, depth=y*sa+height*ca
      const perspective=1/(1-.09*depth)
      ctx.lineTo((x*cb-ry*sb)*perspective,(x*sb+ry*cb)*perspective)
    }
    ctx.stroke()
  }
}
function installation(canvas){
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  let running=!motion.matches,visible=true,frame,last=0,t=0,yaw=0,pitch=0
  let grip=null
  const pause=$('#pause'),twist=$('#twist'),density=$('#density')
  const draw=()=>render(canvas,t,yaw,pitch,twist?twist.value/60:1,density?+density.value:138)
  function tick(now){
    if(now-last>=32){
      if(running&&!grip)t+=Math.min(60,now-last)*.00065
      last=now
      draw()
    }
    if(running&&!grip)frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame)
    if(visible&&!document.hidden&&(running&&!grip))frame=requestAnimationFrame(tick)
    pause.classList.toggle('paused',!running)
    pause.setAttribute('aria-label',running?'暂停流动':'播放流动')
  }
  $('.transport').hidden=false
  pause.onclick=()=>{running=!running;sync()}
  motion.onchange=()=>{running=!motion.matches;draw();sync()}
  new ResizeObserver(()=>{size(canvas);draw()}).observe(canvas)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas)
  document.addEventListener('visibilitychange',sync)
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    grip=[e.clientX,e.clientY,yaw,pitch];sync()
  }
  canvas.onpointermove=e=>{
    if(!grip)return
    yaw=grip[2]+(e.clientX-grip[0])*.009
    pitch=grip[3]+(e.clientY-grip[1])*.009
    draw()
  }
  canvas.onlostpointercapture=()=>{grip=null;sync()}
  canvas.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault()
    yaw+=e.key==='ArrowRight'?.15:e.key==='ArrowLeft'?-.15:0
    pitch+=e.key==='ArrowUp'?-.15:e.key==='ArrowDown'?.15:0
    draw()
  }
  if(twist){
    $('.tools').hidden=false
    for(const input of [twist,density])input.oninput=()=>{
      input.nextElementSibling.value=input.value
      draw()
    }
    $('#capture').onclick=event=>{
      const state=[t,yaw,pitch,Number(twist.value)/60,Number(density.value)]
      event.currentTarget.href='studies.html#shape='+state.map(n=>+n.toFixed(5)).join(',')
    }
    $('#reset').onclick=()=>{
      yaw=pitch=t=0
      for(const input of [twist,density]){input.value=input.defaultValue;input.oninput()}
    }
  }
  sync()
}
function gallery(){
  const dialog=$('dialog')
  const fields=location.hash.slice(7).split(',').map(Number)
  const custom=location.hash.startsWith('#shape=')&&fields.length===5&&
    fields.every(n=>Number.isFinite(n)&&Math.abs(n)<1000000)&&
    fields[3]>=0&&fields[3]<=1.67&&Number.isInteger(fields[4])&&fields[4]>=8&&fields[4]<=180
  const shape=custom?fields:[0,0,0,1,120]
  if(custom){
    $('.original').hidden=false
    $('.gallery .meta').textContent='即兴取景　/　来自你刚刚调整的形状'
  }
  function print(canvas,crop){
    size(canvas)
    render(canvas,...shape,0,crop)
  }
  let active=0
  for(const button of document.querySelectorAll('.print')){
    const crop=+button.dataset.crop
    new ResizeObserver(()=>print(button.firstChild,crop)).observe(button)
    button.onclick=()=>{
      active=crop
      dialog.setAttribute('aria-label',button.getAttribute('aria-label'))
      dialog.showModal()
      print(dialog.querySelector('canvas'),active)
    }
  }
  dialog.onclick=()=>dialog.close()
  new ResizeObserver(()=>{
    if(dialog.open)print(dialog.querySelector('canvas'),active)
  }).observe(dialog)
}
document.addEventListener('DOMContentLoaded',()=>{
  const zoom=$('.zoom')
  if(!zoom)return
  for(const button of document.querySelectorAll('button[data-view]')){
    button.onclick=()=>{
      zoom.querySelector('span').dataset.view=button.dataset.view
      zoom.setAttribute('aria-label',button.getAttribute('aria-label')||button.textContent)
      zoom.showModal()
    }
  }
  zoom.onclick=()=>zoom.close()
})

// Position dates on a daily scale, compressing long pauses between entries.
function timeline(){
  const ruler=$('.ruler'),ticks=$('.ticks'),readout=$('.ruler output')
  const groups=[...document.querySelectorAll('[data-day]')].reverse()
  const days=groups.map(g=>Date.parse(g.dataset.day)/86400000)
  const positions=[0],last=days.length-1
  for(let i=1;i<=last;i++)positions.push(positions[i-1]+Math.min(6,days[i]-days[i-1]))
  const iso=day=>new Date(day*86400000).toISOString().slice(0,10)
  const buttons=document.querySelectorAll('.timeline-tools button')
  let index=last,grip=null,unit
  const nearest=x=>positions.reduce((a,b,i)=>Math.abs(b-x)<Math.abs(positions[a]-x)?i:a,0)
  $('.scrubber').hidden=false
  function dateAt(x){
    const next=positions.findIndex(p=>p>=x)
    if(next<=0)return next===0?days[0]+x:days[last]+x-positions[last]
    const fraction=(x-positions[next-1])/(positions[next]-positions[next-1])
    return Math.round(days[next-1]+fraction*(days[next]-days[next-1]))
  }
  function paint(x){
    const center=Math.round(x),radius=Math.ceil(ruler.clientWidth/(2*unit))+1
    const fragment=document.createDocumentFragment()
    for(let n=center-radius;n<=center+radius;n++){
      const tick=document.createElement('span')
      tick.style.left=(n-center)*unit+'px'
      const record=positions.includes(n)
      if(record)tick.className='record'
      if(n%3===0&&Math.abs(n-x)*unit<ruler.clientWidth/2-22&&n!==center)tick.textContent=iso(dateAt(n)).slice(5).replace('-','.')
      fragment.append(tick)
    }
    ticks.replaceChildren(fragment)
    ticks.style.transform='translateX('+((center-x)*unit)+'px)'
    readout.textContent=iso(dateAt(center)).replaceAll('-','.')
  }
  function select(i){
    index=Math.min(last,Math.max(0,i))
    groups.forEach((g,j)=>g.hidden=j!==index)
    buttons[0].disabled=index===0
    buttons[1].disabled=index===last
    ruler.setAttribute('aria-valuenow',index+1)
    ruler.setAttribute('aria-valuetext',groups[index].dataset.day)
    paint(positions[index])
  }
  function resize(){
    unit=Math.max(38,Math.min(65,ruler.clientWidth/19))
    select(index)
  }
  resize()
  new ResizeObserver(resize).observe(ruler)
  for(const button of buttons){
    button.hidden=!last
    button.onclick=()=>select(index+Number(button.dataset.step))
  }
  ruler.onkeydown=e=>{
    const keys={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:last}
    if(Object.hasOwn(keys,e.key)){e.preventDefault();select(keys[e.key])}
  }
  ruler.onpointerdown=e=>{
    if(e.button!==0||grip)return
    grip={id:e.pointerId,start:e.clientX,index,x:positions[index]}
    ruler.setPointerCapture(e.pointerId)
  }
  ruler.onpointermove=e=>{
    if(grip?.id!==e.pointerId)return
    const delta=(grip.start-e.clientX)/unit
    const x=Math.max(-5,Math.min(positions[last]+5,positions[grip.index]+delta))
    grip.x=x
    const next=nearest(x)
    if(next!==index)select(next)
    paint(x)
  }
  ruler.onpointerup=e=>{
    if(grip?.id!==e.pointerId)return
    if(Math.abs(e.clientX-grip.start)<5){
      const offset=e.clientX-ruler.getBoundingClientRect().left-ruler.clientWidth/2
      index=nearest(positions[grip.index]+offset/unit)
    }
    const delta=(positions[index]-grip.x)*unit
    grip=null
    select(index)
    if(delta&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      ticks.animate([{transform:'translateX('+delta+'px)'},{transform:'translateX(0)'}],{duration:240,easing:'ease-out'})
  }
  ruler.onlostpointercapture=e=>{
    if(grip?.id!==e.pointerId)return
    select(grip.index)
    grip=null
  }
}

// The opening stage: water answers the pointer and a touch, lines emerge as
// the hero leaves, and the egret drifts slowly inside its frame (CSS).
function flow(){
  const hero=$('.home .hero'),canvas=$('.flow-water')
  if(!hero||!canvas)return
  const ctx=canvas.getContext('2d');if(!ctx)return
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const wide=matchMedia('(min-width:741px)')
  const clamp=n=>Math.max(0,Math.min(1,n))
  const hash=n=>{const x=Math.sin(n)*43758.5453;return x-Math.floor(x)}
  let w=0,h=0,raf=0,visible=true,ripples=[],last=0,lastFrame=0,seeds=[]
  function resize(){
    const d=Math.min(devicePixelRatio,2)
    w=hero.clientWidth;h=hero.clientHeight
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
    ctx.setTransform(d,0,0,d,0,0)
    const n=Math.round(Math.min(160,Math.max(26,w/9)))
    seeds=Array.from({length:n},(_,i)=>({
      x:hash(i*7.17+1)*w,
      y:(.26+.74*hash(i*11.31+4))*h,
      phase:hash(i*3.13+8)*6.283,
      speed:.45+hash(i*13.7)*.9,
      len:5+hash(i*2.71)*17
    }))
  }
  function progress(){
    if(motion.matches){hero.style.setProperty('--flow-progress','0');return 0}
    let p
    const stage=hero.closest('.hero-stage')
    if(stage&&wide.matches){
      const top=parseFloat(getComputedStyle(hero).top)||0
      const stageTop=window.scrollY+stage.getBoundingClientRect().top
      const start=stageTop+(parseFloat(getComputedStyle(hero).marginTop)||0)-top
      const end=stageTop+stage.offsetHeight-top-hero.offsetHeight
      p=end>start+1?clamp((window.scrollY-start)/(end-start)):0
    }else{
      p=h?clamp(window.scrollY/h):0
    }
    hero.style.setProperty('--flow-progress',p.toFixed(3))
    return p
  }
  function paint(now){
    raf=0
    if(motion.matches||!visible||document.hidden)return
    if(now-lastFrame<32){raf=requestAnimationFrame(paint);return}
    lastFrame=now
    ctx.clearRect(0,0,w,h)
    const p=progress()
    const t=now/1000
    // A quiet field of glints drifts across the water surface.
    for(const s of seeds){
      const x=(s.x+t*s.speed*11)%w
      const y=s.y+Math.sin(t*.25+s.phase)*4
      const ang=Math.sin(x/w*5.2+t*.3+s.phase)+Math.cos(y/h*4.4-t*.22+s.phase*.6)
      const len=s.len*(.55+.45*Math.sin(t*.33+s.phase))
      ctx.strokeStyle='rgba(236,244,229,'+(.28*(1-p*.5)*(.55+.45*Math.sin(t*.55+s.phase))).toFixed(3)+')'
      ctx.lineWidth=.8
      ctx.beginPath()
      ctx.moveTo(x,y)
      ctx.lineTo(x+Math.cos(ang)*len,y+Math.sin(ang)*len*.42)
      ctx.stroke()
    }
    ripples=ripples.filter(r=>now-r.t<1800)
    for(const r of ripples){
      const age=(now-r.t)/1800
      for(let ring=0;ring<2;ring++){
        const a=age-ring*.16
        if(a<0)continue
        ctx.strokeStyle='rgba(238,247,230,'+((ring?.12:.26)*(1-a))+')'
        ctx.lineWidth=.8
        ctx.beginPath()
        ctx.ellipse(r.x,r.y,8+a*145+ring*14,3+a*36+ring*4,0,0,Math.PI*2)
        ctx.stroke()
      }
    }
    if(p>0){
      const strength=Math.min(1,p*1.6)
      for(let i=0;i<24;i++){
        ctx.strokeStyle='rgba(232,241,225,'+(strength*.17*(.45+i/40))+')'
        ctx.lineWidth=.7
        ctx.beginPath()
        for(let x=0;x<=w;x+=12){
          const y=h*(.58+i*.018)+Math.sin(x/w*6+i*.23+p*3)*h*.06*p
          if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)
        }
        ctx.stroke()
      }
    }
    raf=requestAnimationFrame(paint)
  }
  function schedule(){
    if(raf||motion.matches||!visible||document.hidden)return
    raf=requestAnimationFrame(paint)
  }
  function drop(e,parallax){
    if(motion.matches||!w||!h)return
    const b=hero.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top
    if(parallax){
      hero.style.setProperty('--flow-x',((x/w-.5)*-12)+'px')
      hero.style.setProperty('--flow-y',((y/h-.5)*-8)+'px')
    }
    if(performance.now()-last>130){
      last=performance.now()
      ripples.push({x,y,t:last})
      schedule()
    }
  }
  function reset(){hero.style.removeProperty('--flow-x');hero.style.removeProperty('--flow-y')}
  hero.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')drop(e,true)})
  hero.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')drop(e,false)})
  hero.addEventListener('pointerleave',reset)
  window.addEventListener('scroll',()=>{progress();schedule()},{passive:true})
  new ResizeObserver(()=>{resize();progress();schedule()}).observe(hero)
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(!visible){cancelAnimationFrame(raf);raf=0;ripples=[]}else schedule()}).observe(hero)
  motion.addEventListener('change',()=>{
    reset();ripples=[];cancelAnimationFrame(raf);raf=0
    if(motion.matches)ctx.clearRect(0,0,w,h)
    progress();schedule()
  })
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(raf);raf=0;ripples=[]}
    else schedule()
  })
  resize();progress();schedule()
}

// Inside pages carry the same gauge as the hero, fixed in the right margin.
function stationRail(){
  let queued=false
  const update=()=>{
    queued=false
    const max=document.documentElement.scrollHeight-innerHeight
    const p=max>0?Math.min(1,Math.max(0,scrollY/max)):0
    document.documentElement.style.setProperty('--rail-progress',p.toFixed(4))
  }
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update)}},{passive:true})
  addEventListener('resize',update)
  update()
}

// The ledger shows still shapes for the two entries that have no cover.
function ledgerArt(){
  for(const canvas of document.querySelectorAll('.ledger-art')){
    const studies=canvas.dataset.art==='studies'
    const draw=()=>{
      if(!canvas.clientWidth)return
      size(canvas)
      render(canvas,0,0.2,0.1,1,120,0,studies?0:-1)
    }
    new ResizeObserver(draw).observe(canvas)
    draw()
  }
}

// Small entrance choreography for the whole archive; content is visible without JS.
function revealPage(){
  if(!('IntersectionObserver' in window))return
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const items=[...document.querySelectorAll('.ledger-row, .next-observation, .older > *, .prose > *, .reading figure, .timeline .moment, .exhibit .triptych, .prints')]
    .filter(item=>{
      if(item.matches('h1'))return false
      if(item.closest('.sr-only,dialog'))return false
      const name=getComputedStyle(item).viewTransitionName
      return !name||name==='none'
    })
  if(!items.length)return
  items.forEach((item,i)=>{item.classList.add('reveal-item');item.style.setProperty('--reveal-i',i%5)})
  root.classList.add('reveal')
  const io=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue
      entry.target.classList.add('in')
      io.unobserve(entry.target)
    }
  },{rootMargin:'0px 0px -8% 0px',threshold:.08})
  items.forEach(item=>io.observe(item))
}

// The four columns repeat the opening's scroll slow-down, a little shorter.
function leadStage(){
  const stages=[...document.querySelectorAll('.lead-stage')]
  if(!stages.length)return
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const wide=matchMedia('(min-width:741px)')
  const update=()=>{
    for(const stage of stages){
      const child=stage.firstElementChild
      if(!child||!wide.matches||motion.matches){stage.style.setProperty('--lead-progress','0');continue}
      const top=parseFloat(getComputedStyle(child).top)||0
      const stageTop=scrollY+stage.getBoundingClientRect().top
      const start=stageTop+(parseFloat(getComputedStyle(child).marginTop)||0)-top
      const end=stageTop+stage.offsetHeight-top-child.offsetHeight
      const p=end>start+1?Math.max(0,Math.min(1,(scrollY-start)/(end-start))):0
      stage.style.setProperty('--lead-progress',p.toFixed(3))
    }
  }
  let queued=false
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;update()})}},{passive:true})
  addEventListener('resize',update)
  motion.addEventListener('change',update)
  update()
}

// The essay index follows the section being read.
function tocSpy(){
  const links=[...document.querySelectorAll('.essay-toc a')]
  if(!links.length)return
  let queued=false
  const update=()=>{
    queued=false
    const y=scrollY+innerHeight*.28
    let current=links[0]
    for(const a of links){
      const target=document.getElementById(a.hash.slice(1))
      if(target&&target.getBoundingClientRect().top+scrollY<=y)current=a
    }
    for(const a of links){
      if(a===current)a.setAttribute('aria-current','true')
      else a.removeAttribute('aria-current')
    }
  }
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update)}},{passive:true})
  addEventListener('resize',update)
  update()
}
