/* Shared behaviour for every Dchole page */
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  /* Nav shadow once the page moves */
  const nav = document.querySelector('.nav');
  if(nav){ const f=()=>nav.classList.toggle('scrolled', scrollY>8); addEventListener('scroll', f, {passive:true}); f(); }

  /* Reveal: only elements still below the fold get the short rise */
  if(!reduce && 'IntersectionObserver' in window){
    const els=[...document.querySelectorAll('[data-reveal]')].filter(e=>e.getBoundingClientRect().top > innerHeight*0.92);
    els.forEach((e,i)=>{ e.classList.add('pre'); e.style.transitionDelay = (e.dataset.reveal ? +e.dataset.reveal : 0) + 'ms'; });
    const io=new IntersectionObserver(es=>es.forEach(x=>{ if(x.isIntersecting){ x.target.classList.remove('pre'); io.unobserve(x.target); } }), {rootMargin:'0px 0px -10% 0px'});
    els.forEach(e=>io.observe(e));
  }

  /* Cursor label over anything with data-cursor: trails below-right, takes the item's colour */
  if(fine && !reduce){
    const b=document.createElement('div'); b.className='bubble'; b.setAttribute('aria-hidden','true');
    b.innerHTML='<span></span><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'; document.body.appendChild(b);
    const lab=b.querySelector('span');
    let x=0,y=0,cx=0,cy=0,on=false;
    addEventListener('pointermove', e=>{ x=e.clientX; y=e.clientY; if(!on){ cx=x; cy=y; } });
    (function loop(){ cx+=(x-cx)*.22; cy+=(y-cy)*.22; b.style.left=cx+'px'; b.style.top=cy+'px'; requestAnimationFrame(loop); })();
    document.addEventListener('pointerover', e=>{ const t=e.target.closest('[data-cursor]');
      if(t){ lab.textContent=t.dataset.cursor; b.style.setProperty('--cb', t.dataset.cb||''); b.style.setProperty('--ct', t.dataset.ct||''); if(!t.dataset.cb){ b.style.removeProperty('--cb'); b.style.removeProperty('--ct'); } b.classList.add('on'); on=true; }
      else { b.classList.remove('on'); on=false; } });
  }

  /* Gentle 3D tilt on [data-tilt] */
  if(fine && !reduce){
    document.querySelectorAll('[data-tilt]').forEach(el=>{
      const max=+el.dataset.tilt||4;
      el.style.transformStyle='preserve-3d';
      el.addEventListener('pointermove', e=>{ const r=el.getBoundingClientRect(); const px=(e.clientX-r.left)/r.width-.5, py=(e.clientY-r.top)/r.height-.5;
        el.style.transform=`perspective(1200px) rotateY(${px*max}deg) rotateX(${-py*max}deg) translateY(-4px)`; });
      el.addEventListener('pointerleave', ()=>{ el.style.transform=''; });
    });
  }

  /* Copy email */
  document.querySelectorAll('[data-copy]').forEach(btn=>{
    const src=document.getElementById(btn.dataset.copy), lab=btn.querySelector('span');
    const reset=lab.textContent;
    btn.addEventListener('click', ()=>{
      const done=t=>{ lab.textContent=t; btn.setAttribute('data-done',''); setTimeout(()=>{ lab.textContent=reset; btn.removeAttribute('data-done'); }, 2200); };
      const select=()=>{ const r=document.createRange(); r.selectNodeContents(src); const s=getSelection(); s.removeAllRanges(); s.addRange(r); done('Selected, press Ctrl+C'); };
      try{ navigator.clipboard.writeText(src.textContent.trim()).then(()=>done('Copied'), select); }catch(e){ select(); }
    });
  });
})();
