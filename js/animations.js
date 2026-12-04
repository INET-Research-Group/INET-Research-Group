/* ======================================================================
   INet Lab — Animations
   - initGlobe(canvas)            the hero: a rotating network globe (the logo, alive)
   - initNetworkCanvas(canvas,o)  message-passing graph for page heroes and panels
   - initScrollReveal(root)       [data-reveal], [data-stagger], [data-split], [data-count]
   - tilt + spotlight cards, magnetic buttons, cursor aura, timeline progress, eyebrow scramble
   Everything respects prefers-reduced-motion.
   ====================================================================== */
(function(){
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const BLUE=[61,139,255], SKY=[108,199,255], ORANGE=[255,122,26], AMBER=[255,176,87], WHITE=[238,243,255];
  const rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${Math.max(0,Math.min(1,a)).toFixed(3)})`;
  const easeOut=t=>1-Math.pow(1-t,3);

  function fit(cv){
    const dpr=Math.min(2,window.devicePixelRatio||1), w=cv.clientWidth, h=cv.clientHeight;
    cv.width=Math.max(1,Math.round(w*dpr)); cv.height=Math.max(1,Math.round(h*dpr));
    const ctx=cv.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0);
    return { w, h, ctx };
  }
  function watch(el){ const s={ on:true }; if('IntersectionObserver' in window) new IntersectionObserver(e=>{ s.on=e[0].isIntersecting; }).observe(el); return s; }

  /* ------------------------------------------------------------------
     HERO GLOBE
     ------------------------------------------------------------------ */
  function initGlobe(cv){
    if(!cv || cv.dataset.ready) return; cv.dataset.ready='1';
    let S=fit(cv); const vis=watch(cv);
    const N = window.innerWidth<700 ? 150 : 250, P=[];
    const ga=Math.PI*(3-Math.sqrt(5));
    for(let i=0;i<N;i++){ const y=1-(i/(N-1))*2, r=Math.sqrt(1-y*y), th=ga*i; P.push({ x:Math.cos(th)*r, y, z:Math.sin(th)*r, hub:i%13===5, ph:Math.random()*6.283 }); }
    const nb=P.map((p,i)=>P.map((q,j)=>[p.x*q.x+p.y*q.y+p.z*q.z,j]).filter(a=>a[1]!==i).sort((a,b)=>b[0]-a[0]).slice(0,3).map(a=>a[1]));
    const E=[]; nb.forEach((l,i)=>l.forEach(j=>{ if(i<j || !nb[j].includes(i)) E.push([i,j]); }));
    const PK=Array.from({length:window.innerWidth<700?10:18},()=>{ const a=Math.floor(Math.random()*N); return { a, b:nb[a][0], t:Math.random(), sp:.00055+Math.random()*.0005 }; });
    const stars=Array.from({length:70},()=>({ x:Math.random(), y:Math.random(), r:Math.random()*1.2+.3, ph:Math.random()*6.283 }));
    let mx=0,my=0,sx=0,sy=0,last=0,t0=performance.now(),scrollY=0;
    const proj=[];

    window.addEventListener('pointermove',e=>{ mx=(e.clientX/window.innerWidth)*2-1; my=(e.clientY/window.innerHeight)*2-1; },{passive:true});
    window.addEventListener('scroll',()=>{ scrollY=window.scrollY; },{passive:true});
    new ResizeObserver(()=>{ S=fit(cv); if(RM) frame(performance.now()); }).observe(cv);

    function frame(now){
      const { w,h,ctx }=S, dt=Math.min(50,now-last||16); last=now;
      ctx.clearRect(0,0,w,h);
      const wide=w>900;
      const cx=wide?w*.77:w*.5, cy=(wide?h*.5:h*.56)+scrollY*.12;
      const intro=RM?1:easeOut(Math.min(1,(now-t0)/2000));
      const R=(wide?Math.min(h*.37,w*.25):Math.min(w*.62,h*.34))*(.72+.28*intro);
      const A=(wide?1:.5)*intro;
      sx+=(mx-sx)*.04; sy+=(my-sy)*.04;
      const ry=(RM?0.6:now*.00012)+sx*.55, rx=.34+sy*.28;
      const cyr=Math.cos(ry), syr=Math.sin(ry), cxr=Math.cos(rx), sxr=Math.sin(rx);
      const P3=(x,y,z)=>{ const x1=x*cyr+z*syr, z1=-x*syr+z*cyr, y1=y*cxr-z1*sxr, z2=y*sxr+z1*cxr, k=2.7/(2.7-z2); return [cx+x1*R*k, cy+y1*R*k, z2, k]; };

      /* stars */
      for(const s of stars){ ctx.fillStyle=rgba(WHITE,(.12+.18*Math.sin(now*.001+s.ph))*intro); ctx.beginPath(); ctx.arc(s.x*w,s.y*h,s.r,0,6.283); ctx.fill(); }
      /* glow */
      let g=ctx.createRadialGradient(cx,cy,R*.2,cx,cy,R*1.9); g.addColorStop(0,rgba(BLUE,.22*A)); g.addColorStop(.55,rgba(BLUE,.06*A)); g.addColorStop(1,rgba(BLUE,0));
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,R*1.9,0,6.283); ctx.fill();

      /* orbit rings — back halves */
      const ring=(rw,rh,rot,a0,a1,alpha,col)=>{ ctx.strokeStyle=rgba(col,alpha*A); ctx.lineWidth=1.3; ctx.beginPath(); ctx.ellipse(cx,cy,R*rw,R*rh,rot,a0,a1); ctx.stroke(); };
      ring(1.36,.40,-.42,Math.PI,6.283,.16,SKY); ring(1.22,.30,.5,Math.PI,6.283,.12,ORANGE);

      /* project */
      for(let i=0;i<N;i++){ const p=P[i]; proj[i]=P3(p.x,p.y,p.z); }
      /* edges */
      ctx.lineWidth=1;
      for(const [i,j] of E){ const a=proj[i], b=proj[j], d=((a[2]+b[2])/2+1)/2; ctx.strokeStyle=rgba(d>.5?SKY:BLUE,(.04+.34*d*d)*A); ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.stroke(); }
      /* nodes */
      for(let i=0;i<N;i++){ const p=P[i], q=proj[i], d=(q[2]+1)/2;
        if(p.hub){ const pulse=.6+.4*Math.sin(now*.002+p.ph);
          ctx.fillStyle=rgba(ORANGE,.16*d*A*pulse); ctx.beginPath(); ctx.arc(q[0],q[1],9*q[3]*d+2,0,6.283); ctx.fill();
          ctx.fillStyle=rgba(AMBER,(.25+.75*d)*A); ctx.beginPath(); ctx.arc(q[0],q[1],2.5*q[3],0,6.283); ctx.fill(); }
        else{ ctx.fillStyle=rgba(d>.55?WHITE:SKY,(.12+.7*d*d)*A); ctx.beginPath(); ctx.arc(q[0],q[1],1.25*q[3],0,6.283); ctx.fill(); } }
      /* packets */
      ctx.globalCompositeOperation='lighter';
      for(const k of PK){
        if(!RM){ k.t+=k.sp*dt; if(k.t>=1){ const prev=k.a; k.a=k.b; const opts=nb[k.a].filter(n=>n!==prev); k.b=opts[Math.floor(Math.random()*opts.length)]??prev; k.t=0; } }
        for(let s=0;s<5;s++){ const t=Math.max(0,k.t-s*.07), a=P[k.a], b=P[k.b];
          let x=a.x+(b.x-a.x)*t, y=a.y+(b.y-a.y)*t, z=a.z+(b.z-a.z)*t; const l=Math.hypot(x,y,z)||1; const q=P3(x/l,y/l,z/l), d=(q[2]+1)/2;
          ctx.fillStyle=rgba(s?ORANGE:AMBER,(1-s*.2)*(.15+.85*d)*A); ctx.beginPath(); ctx.arc(q[0],q[1],(2.6-s*.4)*q[3],0,6.283); ctx.fill();
          if(!s){ ctx.fillStyle=rgba(ORANGE,.2*d*A); ctx.beginPath(); ctx.arc(q[0],q[1],9*q[3],0,6.283); ctx.fill(); } }
      }
      ctx.globalCompositeOperation='source-over';
      /* orbit rings — front halves + satellites */
      ring(1.36,.40,-.42,0,Math.PI,.5,SKY); ring(1.22,.30,.5,0,Math.PI,.42,ORANGE);
      const sat=(rw,rh,rot,ang,col)=>{ const ex=Math.cos(ang)*R*rw, ey=Math.sin(ang)*R*rh, x=cx+ex*Math.cos(rot)-ey*Math.sin(rot), y=cy+ex*Math.sin(rot)+ey*Math.cos(rot), front=Math.sin(ang)>0;
        ctx.fillStyle=rgba(col,(front?1:.25)*A); ctx.beginPath(); ctx.arc(x,y,front?4:2.5,0,6.283); ctx.fill();
        if(front){ ctx.fillStyle=rgba(col,.2*A); ctx.beginPath(); ctx.arc(x,y,12,0,6.283); ctx.fill(); } };
      sat(1.36,.40,-.42,(RM?1:now*.00042),SKY); sat(1.22,.30,.5,(RM?2:-now*.00056)+2,AMBER);
      /* signal arcs, as in the logo */
      const ax=cx+R*.74, ay=cy-R*.74; ctx.lineCap='round';
      for(let i=0;i<3;i++){ const al=RM?.7:.2+.8*Math.max(0,Math.sin(now/520-i*.95));
        ctx.strokeStyle=rgba(i===2?AMBER:ORANGE,al*A); ctx.lineWidth=Math.max(2.5,R*.03);
        ctx.beginPath(); ctx.arc(ax,ay,R*(.13+.115*i),-Math.PI/4-.72,-Math.PI/4+.72); ctx.stroke(); }
      ctx.lineCap='butt';
    }
    if(RM){ frame(performance.now()); return; }
    (function loop(now){ if(vis.on) frame(now); requestAnimationFrame(loop); })(performance.now());
  }

  /* ------------------------------------------------------------------
     MESSAGE-PASSING GRAPH (page heroes, panels, CTA)
     ------------------------------------------------------------------ */
  function initNetworkCanvas(cv,opts){
    if(!cv || cv.dataset.ready) return; cv.dataset.ready='1';
    opts=opts||{};
    let S=fit(cv), nodes=[], pk=[], last=0, mouse=null; const vis=watch(cv);
    const linkDist=opts.linkDist||140;
    function seed(){
      const n=opts.nodeCount||Math.round(Math.max(16,Math.min(74,(S.w*S.h)/15000)));
      nodes=Array.from({length:n},(_,i)=>({ x:Math.random()*S.w, y:Math.random()*S.h, vx:(Math.random()-.5)*.28, vy:(Math.random()-.5)*.28, hub:i%7===0, ph:Math.random()*6.283 }));
      pk=[];
    }
    seed();
    new ResizeObserver(()=>{ S=fit(cv); seed(); if(RM) frame(0); }).observe(cv);
    if(FINE){ const host=cv.parentElement;
      host.addEventListener('pointermove',e=>{ const b=cv.getBoundingClientRect(); mouse={ x:e.clientX-b.left, y:e.clientY-b.top }; });
      host.addEventListener('pointerleave',()=>{ mouse=null; }); }
    let nextPk=0;
    function frame(now){
      const { w,h,ctx }=S, dt=Math.min(50,now-last||16); last=now; ctx.clearRect(0,0,w,h);
      const links=[];
      for(const n of nodes){ if(!RM){ n.x+=n.vx*dt*.06; n.y+=n.vy*dt*.06; } if(n.x<0||n.x>w) n.vx*=-1; if(n.y<0||n.y>h) n.vy*=-1; }
      ctx.lineWidth=1;
      for(let i=0;i<nodes.length;i++) for(let j=i+1;j<nodes.length;j++){ const a=nodes[i], b=nodes[j], d=Math.hypot(a.x-b.x,a.y-b.y);
        if(d<linkDist){ links.push([i,j]); ctx.strokeStyle=rgba(SKY,.3*(1-d/linkDist)); ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke(); } }
      if(mouse) for(const n of nodes){ const d=Math.hypot(n.x-mouse.x,n.y-mouse.y); if(d<190){ ctx.strokeStyle=rgba(ORANGE,.55*(1-d/190)); ctx.beginPath(); ctx.moveTo(n.x,n.y); ctx.lineTo(mouse.x,mouse.y); ctx.stroke(); } }
      if(!RM && now>nextPk && links.length && pk.length<14){ const l=links[Math.floor(Math.random()*links.length)]; pk.push(Math.random()<.5?{ a:l[0], b:l[1], t:0 }:{ a:l[1], b:l[0], t:0 }); nextPk=now+260; }
      ctx.globalCompositeOperation='lighter';
      for(let i=pk.length-1;i>=0;i--){ const p=pk[i], a=nodes[p.a], b=nodes[p.b]; if(!a||!b){ pk.splice(i,1); continue; } p.t+=dt/900;
        const x=a.x+(b.x-a.x)*p.t, y=a.y+(b.y-a.y)*p.t;
        ctx.fillStyle=rgba(ORANGE,.25); ctx.beginPath(); ctx.arc(x,y,7,0,6.283); ctx.fill();
        ctx.fillStyle=rgba(AMBER,1); ctx.beginPath(); ctx.arc(x,y,2.3,0,6.283); ctx.fill();
        if(p.t>=1){ b.flash=1; pk.splice(i,1); } }
      ctx.globalCompositeOperation='source-over';
      for(const n of nodes){ n.flash=(n.flash||0)*.94; const r=(n.hub?3.4:2)+n.flash*3;
        if(n.hub||n.flash>.05){ ctx.fillStyle=rgba(n.flash>.05?ORANGE:BLUE,.18+n.flash*.3); ctx.beginPath(); ctx.arc(n.x,n.y,r*3.2,0,6.283); ctx.fill(); }
        ctx.fillStyle=n.flash>.3?rgba(AMBER,1):rgba(n.hub?SKY:WHITE,n.hub?.95:.6); ctx.beginPath(); ctx.arc(n.x,n.y,r,0,6.283); ctx.fill(); }
    }
    if(RM){ frame(0); return; }
    (function loop(now){ if(vis.on) frame(now); requestAnimationFrame(loop); })(performance.now());
  }

  /* ------------------------------------------------------------------
     SCROLL REVEAL, SPLIT HEADINGS, COUNTERS
     ------------------------------------------------------------------ */
  function splitWords(el){
    if(el.dataset.splitDone) return; el.dataset.splitDone='1'; let i=0;
    (function walk(node){ [...node.childNodes].forEach(c=>{
      if(c.nodeType===3){ const f=document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(tok=>{ if(!tok) return;
          if(/^\s+$/.test(tok)){ f.appendChild(document.createTextNode(' ')); return; }
          const o=document.createElement('span'); o.className='w'; const s=document.createElement('span'); s.textContent=tok; s.style.setProperty('--i',i++); o.appendChild(s); f.appendChild(o); });
        c.replaceWith(f); }
      else if(c.nodeType===1) walk(c); }); })(el);
  }
  function runCounter(el){
    if(el.dataset.counted) return; el.dataset.counted='1';
    const end=parseFloat(el.dataset.count), suffix=el.dataset.suffix||'';
    if(RM || !isFinite(end)){ el.textContent=end+suffix; return; }
    const t0=performance.now(), dur=1700;
    (function step(t){ const k=Math.min(1,(t-t0)/dur); el.textContent=Math.round(end*easeOut(k))+suffix; if(k<1) requestAnimationFrame(step); })(t0);
  }
  function scramble(el){
    if(RM || el.dataset.scr || el.children.length) return; el.dataset.scr='1';
    const fin=el.textContent, glyphs='01<>/_#*+'; let f=0; const total=Math.min(26,fin.length+8);
    const id=setInterval(()=>{ f++; el.textContent=fin.split('').map((ch,i)=>ch===' '||i<f*(fin.length/total)?ch:glyphs[Math.floor(Math.random()*glyphs.length)]).join(''); if(f>=total){ el.textContent=fin; clearInterval(id); } },32);
  }
  function show(el){
    el.classList.add('in');
    el.querySelectorAll('[data-count]').forEach(runCounter); if(el.matches('[data-count]')) runCounter(el);
    el.querySelectorAll('.eyebrow').forEach(scramble); if(el.matches('.eyebrow')) scramble(el);
    const d=parseFloat(getComputedStyle(el).getPropertyValue('--d'))||0;
    setTimeout(()=>el.classList.add('done'),1300+d);
  }
  let io=null;
  function initScrollReveal(root){
    root=root||document;
    if(window.PUBLICATIONS) root.querySelectorAll('[data-pubcount]').forEach(e=>{ e.dataset.count=window.PUBLICATIONS.length; if(!e.dataset.counted) e.textContent=window.PUBLICATIONS.length; });
    root.querySelectorAll('[data-stagger]').forEach(p=>[...p.children].forEach((c,i)=>{ if(!c.hasAttribute('data-reveal')) c.setAttribute('data-reveal',''); c.style.setProperty('--d',(i*90)+'ms'); }));
    root.querySelectorAll('[data-split]').forEach(splitWords);
    const els=root.querySelectorAll('[data-reveal]:not(.in),[data-split]:not(.in),.eyebrow:not([data-scr]),[data-count]:not([data-counted])');
    if(RM || !('IntersectionObserver' in window)){ els.forEach(show); return; }
    if(!io) io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ io.unobserve(e.target); show(e.target); } }),{ threshold:.1, rootMargin:'0px 0px -5% 0px' });
    els.forEach(e=>io.observe(e));
  }

  /* ------------------------------------------------------------------
     POINTER EFFECTS
     ------------------------------------------------------------------ */
  function initPointer(){
    if(!FINE || RM) return;
    document.addEventListener('pointermove',e=>{
      const c=e.target.closest && e.target.closest('.card');
      if(c){ const r=c.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
        c.style.setProperty('--mx',x+'px'); c.style.setProperty('--my',y+'px');
        if(c.classList.contains('tilt')){ c.style.setProperty('--ry',((x/r.width-.5)*7).toFixed(2)+'deg'); c.style.setProperty('--rx',((.5-y/r.height)*7).toFixed(2)+'deg'); } }
    },{passive:true});
    document.addEventListener('pointerout',e=>{ const c=e.target.closest && e.target.closest('.tilt'); if(c && !c.contains(e.relatedTarget)){ c.style.setProperty('--rx','0deg'); c.style.setProperty('--ry','0deg'); } });
    /* magnetic buttons */
    document.querySelectorAll('.btn-primary,.btn-outline').forEach(b=>{
      b.addEventListener('pointermove',e=>{ const r=b.getBoundingClientRect(); b.style.transform=`translate(${((e.clientX-r.left)/r.width-.5)*14}px,${((e.clientY-r.top)/r.height-.5)*10}px)`; });
      b.addEventListener('pointerleave',()=>{ b.style.transform=''; });
    });
    /* cursor aura */
    const aura=document.createElement('div'); aura.id='aura'; document.body.appendChild(aura);
    let tx=innerWidth/2, ty=innerHeight/2, ax=tx, ay=ty;
    window.addEventListener('pointermove',e=>{ tx=e.clientX; ty=e.clientY; aura.classList.add('on'); },{passive:true});
    (function loop(){ ax+=(tx-ax)*.09; ay+=(ty-ay)*.09; aura.style.transform=`translate3d(${ax}px,${ay}px,0)`; requestAnimationFrame(loop); })();
  }

  /* timeline line that fills as you scroll */
  function initProgressLines(){
    const els=document.querySelectorAll('.timeline,.news-timeline'); if(!els.length) return;
    const upd=()=>els.forEach(el=>{ const r=el.getBoundingClientRect(); el.style.setProperty('--p',Math.max(0,Math.min(1,(innerHeight*.72-r.top)/r.height)).toFixed(3)); });
    window.addEventListener('scroll',upd,{passive:true}); window.addEventListener('resize',upd); upd();
  }

  function initMarquee(){ document.querySelectorAll('.marquee-track').forEach(t=>{ if(!t.dataset.dup){ t.dataset.dup='1'; t.innerHTML+=t.innerHTML; } }); }

  function boot(){
    document.querySelectorAll('canvas[data-globe]').forEach(initGlobe);
    document.querySelectorAll('canvas[data-net]').forEach(c=>initNetworkCanvas(c,{ linkDist:+c.dataset.link||undefined, nodeCount:+c.dataset.nodes||undefined }));
    initMarquee(); initScrollReveal(); initPointer(); initProgressLines();
  }

  window.initGlobe=initGlobe; window.initNetworkCanvas=initNetworkCanvas; window.initScrollReveal=initScrollReveal;
  document.addEventListener('layout:ready',boot);
})();
