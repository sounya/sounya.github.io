const root=document.documentElement
try{root.classList.toggle('light',localStorage.getItem('yan-theme')==='light')}catch{}
const $=selector=>document.querySelector(selector)
document.addEventListener('DOMContentLoaded',()=>{
  const theme=$('#theme')
  theme.hidden=false
  theme.setAttribute('aria-pressed',root.classList.contains('light'))
  theme.onclick=()=>{
    const light=root.classList.toggle('light')
    theme.setAttribute('aria-pressed',light)
    try{localStorage.setItem('yan-theme',light?'light':'dark')}catch{}
  }
  if($('.art canvas')) installation($('.art canvas'))
  if($('.gallery')) gallery()
  if(location.pathname.endsWith('/archive.html')){
    const path={'思考':'research','创造':'create','经历':'essays','热爱':'studies','随笔':'essays','研究':'research','探索':'research'}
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
  let grip=null,target=0,form=0
  const pause=$('#pause'),twist=$('#twist'),density=$('#density')
  const draw=()=>render(canvas,t,yaw,pitch,twist?twist.value/60:1,density?+density.value:138,form)
  function tick(now){
    if(now-last>=32){
      if(running&&!grip)t+=Math.min(60,now-last)*.00065
      last=now
      form+=(target-form)*.09
      if(Math.abs(target-form)<.002)form=target
      draw()
    }
    if((running&&!grip)||form!==target)frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame)
    if(visible&&!document.hidden&&((running&&!grip)||form!==target))frame=requestAnimationFrame(tick)
    pause.classList.toggle('paused',!running)
    pause.setAttribute('aria-label',running?'暂停流动':'播放流动')
  }
  $('.transport').hidden=false
  pause.onclick=()=>{running=!running;sync()}
  motion.onchange=()=>{running=!motion.matches;form=target;draw();sync()}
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
  document.querySelectorAll('.portal').forEach(link=>{
    const shift=value=>{
      target=value
      if(!running||motion.matches){form=target;draw()}
      sync()
    }
    link.onmouseenter=link.onfocus=()=>shift(+link.dataset.form)
    link.onmouseleave=link.onblur=()=>shift(0)
  })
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
