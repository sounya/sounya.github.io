const root=document.documentElement
try { root.classList.toggle('light',localStorage.getItem('yan-theme')==='light') } catch {}
document.addEventListener('DOMContentLoaded',()=>{
  const theme=document.querySelector('#theme')
  theme.hidden=false
  theme.setAttribute('aria-pressed',root.classList.contains('light'))
  theme.onclick=()=>{
    const light=root.classList.toggle('light')
    theme.setAttribute('aria-pressed',light)
    try { localStorage.setItem('yan-theme',light?'light':'dark') } catch {}
  }
  const filters=document.querySelector('#filters')
  if(filters){
    filters.hidden=false
    const tabs=[...filters.children], rows=[...document.querySelectorAll('.row')]
    function filter(){
      const active=tabs.find(t=>encodeURIComponent(t.textContent)===location.hash.slice(1))||tabs[0]
      tabs.forEach(t=>t.setAttribute('aria-pressed',t===active))
      rows.forEach(r=>r.hidden=active!==tabs[0]&&r.dataset.space!==active.textContent)
      document.querySelector('#empty').hidden=rows.some(r=>!r.hidden)
    }
    tabs.forEach(t=>t.onclick=()=>location.hash=t.textContent)
    window.addEventListener('hashchange',filter)
    filter()
  }
  const canvas=document.querySelector('canvas')
  if(canvas) flow(canvas)
})

function flow(canvas){
  const ctx=canvas.getContext('2d'), pause=document.querySelector('#pause')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const seed=parseInt(canvas.dataset.seed,16)
  const phase=seed%1000/1000*Math.PI*2, tilt=((seed>>>12)%100)/100-.5
  let w,h,t=0,last=0,frame,visible=true,playing=!reduced.matches,target=0,drift=0
  function draw(){
    ctx.clearRect(0,0,w,h)
    const n=w<600?27:36
    ctx.lineWidth=w<600?.85:1.05
    for(let i=0;i<n;i++){
      const f=i/(n-1), time=t*.38
      ctx.strokeStyle='rgba(255,255,255,'+(.38+.51*f)+')'
      ctx.beginPath()
      for(let x=0;x<=w+3;x+=3){
        const u=x/w
        const shift=.029*Math.sin(time+f*2)+.035*drift+.035*tilt
        const a=(u-.45+shift)*8.6+f*.22
        const envelope=.39+.05*Math.sin(4.8*u-2.1+tilt)+.018*Math.sin(phase+time+u*7)
        const wave=envelope*(1-Math.cos(a))*(1-.84*f)
        const bend=.031*Math.sin(10*u+phase+time)*Math.sin(f*3.14)
        const y=.934-.048*f-wave+bend+.022*Math.sin(11*u-time+f*2)
        ctx.lineTo(x,y*h)
      }
      ctx.stroke()
    }
  }
  function animate(now){
    if(now-last>=32){
      t+=Math.min(60,now-last)/1000
      last=now
      drift+=(target-drift)*.065
      draw()
    }
    frame=requestAnimationFrame(animate)
  }
  function sync(){
    cancelAnimationFrame(frame)
    pause.setAttribute('aria-label',playing?'暂停流动':'播放流动')
    pause.classList.toggle('paused',!playing)
    if(!playing){t=drift=0;draw()}
    if(playing&&visible&&!document.hidden) frame=requestAnimationFrame(animate)
  }
  new ResizeObserver(()=>{
    w=canvas.clientWidth;h=canvas.clientHeight
    const d=Math.min(devicePixelRatio,2)
    canvas.width=w*d;canvas.height=h*d
    ctx.setTransform(d,0,0,d,0,0)
    draw()
  }).observe(canvas)
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(canvas)
  canvas.onpointermove=e=>target=e.offsetX/w*2-1
  canvas.onpointerleave=()=>target=0
  pause.hidden=false
  pause.onclick=()=>{playing=!playing;sync()}
  reduced.onchange=()=>{playing=!reduced.matches;sync()}
  document.addEventListener('visibilitychange',sync)
  sync()
}
