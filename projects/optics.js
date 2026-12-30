// A shared optical axis for the gallery and project index. All positions in CSS pixels.
(() => {
  'use strict'
  const canvas=document.getElementById('light'), c=canvas.getContext('2d')
  const root=document.documentElement
  const prism=document.getElementById('prism')
  const spectrum=['#fa4d58','#ff923b','#f7c12f','#59c67e','#18c5cd','#4795ff','#667df7','#8664f7','#c071ff']
  let width,height,scale,frame,time=0,last=0,visible=true,focus=-1,aim=0,slope=0
  const still=()=>root.classList.contains('still')||matchMedia('(prefers-reduced-motion:reduce)').matches
  const mix=(a,b,t)=>a+(b-a)*t
  const linear=(x,y,a,b,stops)=>{
    const gradient=c.createLinearGradient(x,y,a,b)
    for(const [i,col] of stops)gradient.addColorStop(i,col)
    return gradient
  }
  function poly(points,fill,stroke=null,weight=1){
    c.beginPath()
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
    if(points.length>2)c.closePath()
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=weight;c.strokeStyle=stroke;c.stroke()}
  }
  function spot(x,y,w,h,color,alpha){
    c.save()
    c.translate(x,y);c.scale(w,h)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
    c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(-1,-1,2,2)
    c.restore()
  }
  function dot(x,y,r,color,alpha=1){
    c.globalAlpha=alpha;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
    c.globalAlpha=1
  }
  function draw(){
    const dark=root.dataset.theme==='dark'
    const fg=dark?'#f5f9ff':'#252d39',ink=dark?'#b5c9e2':'#536379'
    const reach=Math.min(555,width/(2*scale))
    const wave=still()?0:time*.001
    const tilt=(0.012*Math.sin(wave*.85)+slope*.064)*Math.min(1,reach/350)
    const start=[-31,-8+tilt*48],exit=[30,1+tilt*26],xx=reach-30
    const y=exit[1]+xx*(.036+tilt)
    const spread=xx*(.075+.007*Math.sin(wave*.72))
    c.save()
    c.clearRect(0,0,width,height)
    c.translate(width*.5,height*.51);c.scale(scale,scale)
    c.lineJoin='round';c.lineCap='round'
    // The dots along the bench continue the original Black Prism halftone.
    const A=[-6,-54],B=[-64,46],C=[52,46],D=[9,-58],E=[67,41],F=[-49,41]
    for(let x=-reach;x<=reach;x+=3.5)dot(x,46,.55,ink,.2*(1-Math.abs(x)/reach))
    spot(3,46,112,5,ink,dark?.21:.22)
    spot(19,48,63,9,'#808aff',.13)
    const aY=start[1]+xx*.092
    const entrance=linear(-reach,0,-31,0,[[0,fg+'00'],[.5,fg+'4d'],[1,fg+'f0']])
    poly([[-reach,aY],start],null,entrance,.8)
    for(let i=0;i<xx;i+=2.65){
      const p=i/xx,pulse=Math.pow(.5+.5*Math.cos(i*.035+wave*2.2),9)
      const iy=start[1]+i*.092
      dot(-31-i,iy,.66+.62*pulse,fg,(1-p)*.93)
      for(const k of [-1,1]){
        dot(-31-i,iy+2.6*k,.58,ink,(1-p)*(.2+.48*pulse))
        dot(-31-i,iy+5.2*k,.38,ink,(1-p)*(.16+.19*pulse))
      }
    }
    // Each object pulls out one wavelength. A little reflected light remains on the glass.
    const selected=focus<0?-1:Math.round(focus*(spectrum.length-1)/8)
    for(let j=0;j<spectrum.length;j++){
      const color=spectrum[j],at=(j-4)/4.5
      const dy=y+spread*at, strength=selected===-1?1:selected===j?1.28:.33
      const r=linear(exit[0],0,reach,0,[[0,color+'ef'],[.32,color+'c3'],[.7,color+'50'],[1,color+'00']])
      c.globalAlpha=strength*.17
      poly([exit,[reach,dy-spread/5],[reach,dy+spread/5]],r)
      c.globalAlpha=strength*.61
      poly([exit,[reach,dy]],null,r,selected===j?1.7:.7)
      c.globalAlpha=1
      for(let k=0;k<xx;k+=3.15){
        const t=k/xx, strengthPulse=.45+.4*Math.pow(.5+.5*Math.cos(t*13-wave*2+j*.13),3)
        dot(30+k,mix(exit[1],dy,t),.88+strengthPulse*.58,color,Math.min(1,strength*(1-t)*(.56+strengthPulse)))
      }
      c.globalAlpha=1
    }
    // A cut optical prism, two parallel triangles with a narrow visible right face.
    const bright=dark?'#e2ecff':'#758297'
    poly([D,F,E],dark?'#c1dbff08':'#c8d8ff14',bright+'88',.65)
    poly([A,D,E,C],linear(6,-54,25,47,[[0,'#bcddff97'],[.23,'#97aff371'],[.43,'#f2f7ffcd'],[.51,'#85a5ceaa'],[.72,'#ebeeff59'],[1,'#8e9faead']]),bright+'dd',.8)
    poly([B,F,E,C],linear(-54,40,48,48,[[0,'#8ca4bba9'],[.13,'#c5daffa0'],[.44,'#8c9fbb76'],[.7,'#f9fcffdd'],[1,'#7e91bcba']]),bright+'bb',.65)
    poly([A,B,C],linear(-39,-33,24,51,dark?
      [[0,'#ffffff42'],[.22,'#99c1de32'],[.41,'#6a82ad11'],[.72,'#b2d4ff2b'],[1,'#ffffff0b']]:
      [[0,'#d9e6fcae'],[.25,'#ffffff78'],[.53,'#cce0f06b'],[.8,'#fff9ff4d'],[1,'#b0bee07a']]),bright+'ec',1.1)
    poly([[-6,-49],[-60,44],[-52,39]],'#acd4f775')
    poly([[-6,-53],[1,-44],[58,43],[52,46]],'#fffaff64')
    poly([[9,-58],[60,40],[66,41]],'#efffff9b')
    poly([[6,-49],[54,37],[57,37]],'#7586d273')
    poly([[-6,-49],[47,42],[-58,42]],null,dark?'#fcffff55':'#8097bd53',.7)
    poly([[-55,38],[8,-31],[-7,-38]],'#ffffff2f')
    for(const [a,b] of [[A,B],[B,C],[C,A]]) {
      for(let k=0;k<44;k++){
        const p=k/44
        dot(mix(a[0],b[0],p),mix(a[1],b[1],p),.8+.22*Math.cos(k*.6+wave*2),fg,.86)
      }
    }
    poly([start,[30,exit[1]-2],[33,exit[1]+5]],dark?'#ffffff49':'#7e8fa535')
    poly([start,exit],null,ink,.7)
    for(let i=0;i<23;i++)dot(-31+i*2.68,mix(start[1],exit[1],i/23),.72,fg,.78)
    for(let j=0;j<spectrum.length;j++) {
      const hue=spectrum[j]
      poly([[13,-1.8+tilt*28],[40,exit[1]+(j-3)*.98]],null,hue+'aa',.85)
      spot(30+j*1.3,exit[1]+(j-3)*.84,14,6,hue,selected===j?.69:.17)
      poly([[22+j*3.65,42],[29+j*3.8,45]],null,hue+'bf',.95)
      spot(27+j*4,47,11,3,hue,.29)
    }
    if(selected>=0)spot(3,12,46,36,spectrum[selected],dark?.26:.2)
    spot(start[0],start[1],15,12,'#aff2ff',.22)
    spot(start[0],start[1],4,4,'#ffffff',.93)
    spot(exit[0]+5,exit[1],5,5,'#ffffff',.91)
    c.restore()
  }
  function tick(now){
    frame=null
    if(document.hidden||!visible)return
    if(still()){slope=aim;draw();return}
    if(now-last>=33){time+=Math.min(now-last,60);last=now;slope+=(aim-slope)*.15;draw()}
    frame=requestAnimationFrame(tick)
  }
  function restart(){
    cancelAnimationFrame(frame)
    draw()
    if(!document.hidden&&visible&&!still())frame=requestAnimationFrame(tick)
  }
  function resize(){
    const d=Math.min(3,Math.max(devicePixelRatio,1.75))
    width=canvas.clientWidth;height=canvas.clientHeight
    scale=height/153
    canvas.width=Math.ceil(width*d);canvas.height=Math.ceil(height*d)
    c.setTransform(d,0,0,d,0,0)
    restart()
  }
  // A reflection follows the spacing between objects, keeping the captions clear.
  const path=document.getElementById('echo'),reflection=document.getElementById('reflection')
  function trace(id){
    if(id<0||document.body.dataset.view!=='gallery'){
      reflection.setAttribute('hidden','')
      return
    }
    const pieces=document.getElementById('shelf').children
    const item=pieces[id].querySelector('.specimen').getBoundingClientRect()
    const bounds=canvas.getBoundingClientRect()
    const x=width/2+scale*(25+id*3.4),y=height*.51+46*scale
    const tx=item.x+item.width/2-bounds.x,ty=item.top-bounds.y+item.height*.12
    const first=pieces[0].querySelector('.specimen').getBoundingClientRect()
    const ry=first.top-bounds.y,median=width/2
    const second=pieces[1].getBoundingClientRect(),pitch=second.left-first.left
    const mid=innerWidth<=660?median:median+((tx<median-5)?-1:1)*pitch/2
    let d='M'+x+' '+y
    if(ty-ry<60){
      d+=' Q'+((x+tx)/2)+' '+(y+9)+' '+tx+' '+ty
    }else{
      d+=' Q'+((x+mid)/2)+' '+(y+10)+' '+mid+' '+ry+' L'+mid+' '+(ty-38)+' L'+tx+' '+ty
    }
    reflection.removeAttribute('hidden')
    path.setAttribute('d',d)
    path.setAttribute('stroke-dasharray','0.1 '+Math.min(3.8,415/path.getTotalLength()))
    reflection.style.color=spectrum[id]
    if(!still())path.animate([{opacity:0},{opacity:1}],{duration:280,easing:'ease-out'})
  }
  window.refract=(id=-1)=>{
    focus=id;aim=id<0?0:(id%3-1)*.65+(Math.floor(id/3)-1)*.32
    trace(id)
    if(still())restart()
  }
  window.addEventListener('resize',()=>requestAnimationFrame(()=>trace(focus)))
  prism.onpointermove=e=>{const r=prism.getBoundingClientRect();aim=2*(e.clientY-r.top)/r.height-1}
  prism.onpointerleave=()=>window.refract()
  new ResizeObserver(resize).observe(canvas)
  new MutationObserver(restart).observe(root,{attributes:true,attributeFilter:['data-theme','class']})
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;restart()}).observe(canvas)
  document.addEventListener('visibilitychange',restart)
  resize()
})()
