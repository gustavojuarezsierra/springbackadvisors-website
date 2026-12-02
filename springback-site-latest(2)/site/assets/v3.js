/* Springback V3 — hero motion, card light, CTA + footer reveals. No libraries; rAF-throttled. */
(function(){
  var d=document,root=d.documentElement,w=window;
  var reduce=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav=d.querySelector('nav'),stage=d.querySelector('.hero-stage'),hero=d.querySelector('.hero');
  var coil=d.querySelector('.hs-coil');

  // Hero option (sample only): ?hero=c shows the spring, default is connected systems
  var opt=(/[?&]hero=([ac])/i.exec(location.search)||[])[1];
  if(stage&&opt)stage.setAttribute('data-opt',opt.toLowerCase());

  // Scroll: nav state + hero progress (--p 0..1), throttled to one write per frame
  var ticking=false,lastY=w.scrollY,vel=0;
  function onScroll(){
    if(ticking)return;ticking=true;
    requestAnimationFrame(function(){
      var y=w.scrollY;
      if(nav)nav.classList.toggle('v3-scrolled',y>20);
      if(stage&&hero&&!reduce){
        var p=Math.min(Math.max(y/(hero.offsetHeight||1),0),1);
        stage.style.setProperty('--p',p.toFixed(3));
        vel+=y-lastY;kick();
      }
      lastY=y;ticking=false;
    });
  }
  w.addEventListener('scroll',onScroll,{passive:true});onScroll();

  // Spring physics for option C: scrolling compresses the coil, it springs back when you stop
  var x=reduce?0:.55,v=0,running=false;
  function kick(){if(!running&&coil&&stage.getAttribute('data-opt')==='c'){running=true;requestAnimationFrame(step)}}
  function step(){
    var target=Math.min(Math.abs(vel)/260,.55);vel*=.82;
    v+=(target-x)*.12;v*=.80;x+=v;
    coil.style.setProperty('--c',Math.max(x,-.12).toFixed(4));
    if(Math.abs(v)<.0005&&Math.abs(target-x)<.0005&&Math.abs(vel)<.5){running=false;return}
    requestAnimationFrame(step);
  }
  if(coil)coil.style.setProperty('--c',x);kick();

  if(reduce)return;

  // Pointer: gentle hero parallax + light that follows the cursor inside cards
  var px=0,py=0,ptick=false,card=null;
  d.addEventListener('pointermove',function(e){
    px=e.clientX;py=e.clientY;card=e.target.closest&&e.target.closest('.srv-card,.pillar,.fcard,.case-study-card');
    if(ptick)return;ptick=true;
    requestAnimationFrame(function(){
      if(stage){stage.style.setProperty('--mx',(px/w.innerWidth-.5).toFixed(3));stage.style.setProperty('--my',(py/w.innerHeight-.5).toFixed(3))}
      if(card){var r=card.getBoundingClientRect();card.style.setProperty('--x',(px-r.left)+'px');card.style.setProperty('--y',(py-r.top)+'px')}
      ptick=false;
    });
  },{passive:true});

  if(!('IntersectionObserver' in w))return;
  function once(el,cls,th){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting||e.boundingClientRect.top<0){root.classList.add(cls);io.disconnect()}})},{threshold:th});
    io.observe(el);
  }
  // CTA: button appears, then the panel expands out from behind it
  var cta=d.querySelector('.cta-panel');
  if(cta){var b=cta.querySelector('.btn-fill');if(b)cta.style.setProperty('--bw',(b.offsetWidth+48)+'px');root.classList.add('v3-x');once(cta.parentNode,'v3-in',.3)}
  // Footer: blue panel slides up, then its columns fade in one by one
  var ft=d.querySelector('footer');
  if(ft){root.classList.add('v3-ft');once(ft,'v3-fin',.08)}
})();
