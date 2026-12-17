const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

// اللغة (بتتحفظ بين الصفحتين)
let lang='en';
try{lang=localStorage.lang||'en'}catch{}
$$('[data-ar]').forEach(el=>el.dataset.en=el.textContent);
function setLang(l){
  lang=l; document.documentElement.lang=l; document.documentElement.dir=l==='ar'?'rtl':'ltr';
  $$('[data-ar]').forEach(el=>el.textContent=el.dataset[l]);
  $$('[data-ph-ar]').forEach(el=>{el.dataset.phEn??=el.placeholder;el.placeholder=l==='ar'?el.dataset.phAr:el.dataset.phEn});
  $('#lang').textContent=l==='ar'?'English':'عربي';
  try{localStorage.lang=l}catch{}
}
$('#lang').onclick=()=>setLang(lang==='en'?'ar':'en');
setLang(lang);

// الشات
const chat=$('#chat');
if(chat){
  $('#chatBtn').onclick=()=>chat.hidden=!chat.hidden;
  const add=(t,cls='')=>{const p=document.createElement('p');p.textContent=t;p.className=cls;$('#msgs').append(p);$('#msgs').scrollTop=1e6};
  const has=(v,w)=>w.some(k=>v.includes(k));
  $('#ask').onkeydown=e=>{
    const v=e.target.value.trim().toLowerCase();
    if(e.key!=='Enter'||!v) return;
    add(e.target.value,'me'); e.target.value='';
    let r;
    if(/[\u0600-\u06FF]/.test(v)){
      if(has(v,['سعر','تكلفة','بكم','فلوس'])) r='عشانك؟ منغير أي حاجة خالص! 😉\nبهزر طبعاً... السعر على حسب تفاصيل مشروعك، سيب طلبك في الفورمة وهنظبطها سوا 🚀';
      else if(has(v,['اهلا','أهلا','ازيك','سلام','هاي'])) r='ازيك يا فنان! منور 😃 أقدر أساعدك بايه؟';
      else if(has(v,['تصميم','جرافيك','لوجو','غلاف'])) r='بنعمل أغلفة كتب وتصاميم نيون وسينمائية، بص على قسم الجرافيك 🎨';
      else if(has(v,['مبرمج','كود','برمجة','موقع'])) r='جاهز نطلع أسرع وأفجر سايت؟ 💻🔥';
      else r='منور يا بطل! سيب بياناتك في الفورمة ونور هيتواصل معاك 🚀';
    }else{
      if(/price|cost|how much/.test(v)) r="For you? Completely free! 😉\nJust kidding! Drop your requirements in the form and we'll calculate it 🚀";
      else if(/\b(hi|hello)\b/.test(v)) r='Welcome! 😃 What are we building today?';
      else r='Fill out the form below to get started! 🚀';
    }
    setTimeout(()=>add(r,''),400);
  };
}

// حلقة الأغلفة 3D: اسحب عشان تلف، دوس عشان تكبر
const ring=$('.ring');
if(ring){
  const stage=$('.stage'), box=$('dialog');
  let angle=0, v=0, down=false, px=0, moved=0;
  stage.onpointerdown=e=>{down=true;px=e.clientX;moved=0};
  addEventListener('pointermove',e=>{if(!down)return;v=(e.clientX-px)*.4;angle+=v;moved+=Math.abs(e.clientX-px);px=e.clientX});
  addEventListener('pointerup',()=>down=false); addEventListener('pointercancel',()=>down=false);
  $$('.cover').forEach(c=>c.onclick=()=>{
    if(moved>8) return;
    const img=c.querySelector('img'); box.querySelector('img').src=img.src; box.querySelector('b').textContent=img.alt; box.showModal();
  });
  box.onclick=()=>box.close();
  (function turn(){
    if(!down){v*=.95;angle+=v+(calm||box.open?0:.25)}
    ring.style.transform=`rotateY(${angle}deg)`; requestAnimationFrame(turn);
  })();
}

// المشهد بيتحرك والنور بيمشي مع الماوس
const hero=$('.hero');
if(hero&&!calm) hero.onpointermove=e=>{
  hero.style.setProperty('--mx',e.clientX/innerWidth*2-1);
  hero.style.setProperty('--spot',e.clientX/innerWidth*100+'%');
};

// ظهور العناصر مع السكرول
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('h2,.fly,.panel,.social,.stage').forEach((el,i)=>{el.classList.add('rv');el.style.transitionDelay=(i%3)*.12+'s';io.observe(el)});

// زووم سينمائي مع السكرول + شريط التقدم
const bar=document.createElement('div'); bar.id='progress'; document.body.append(bar);
const onScroll=()=>{
  bar.style.scale=`${scrollY/Math.max(1,document.body.scrollHeight-innerHeight)} 1`;
  if(hero&&!calm) hero.style.setProperty('--z',Math.min(1,scrollY/hero.offsetHeight));
};
addEventListener('scroll',onScroll,{passive:true}); onScroll();

if(!calm){
  // هالة نور ورا الماوس
  const glow=document.createElement('div'); glow.id='glow'; document.body.append(glow);
  addEventListener('pointermove',e=>glow.style.translate=`${e.clientX}px ${e.clientY}px`);
  // زراير مغناطيس
  $$('.pill').forEach(b=>{
    b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.left-r.width/2)*.25}px ${(e.clientY-r.top-r.height/2)*.35}px`});
    b.addEventListener('pointerleave',()=>b.style.translate='');
  });
}

if(hero){
  // شعاع نور وغبار دهب
  const beam=document.createElement('div'); beam.className='beam';
  const c=document.createElement('canvas'); c.id='dust'; hero.append(beam,c);
  const g=c.getContext('2d'), fit=()=>{c.width=hero.clientWidth;c.height=hero.clientHeight}; fit(); addEventListener('resize',fit);
  const d=Array.from({length:90},()=>[Math.random(),Math.random(),Math.random()]);
  if(!calm) (function draw(){
    g.clearRect(0,0,c.width,c.height); g.fillStyle='#f0c58a';
    for(const p of d){p[1]-=.0003+p[2]*.0007; if(p[1]<0)p[1]=1; g.globalAlpha=.15+p[2]*.6; g.beginPath(); g.arc(p[0]*c.width,p[1]*c.height,p[2]*2,0,7); g.fill()}
    requestAnimationFrame(draw);
  })();
  // شريط متحرك
  const m=document.createElement('div'); m.className='marquee'; m.setAttribute('aria-hidden','true');
  m.innerHTML='<div>'+'Programmer ✦ Visual Creator ✦ Graphic Designer ✦ '.repeat(4)+'</div>'; hero.after(m);
}

if(!calm){
  if(hero){
    // شرائط السينما
    ['top','bottom'].forEach(side=>{const b=document.createElement('div');b.className='lb';b.style[side]=0;document.body.append(b)});
    // فلاشات كاميرات حواليك (هادية ومتباعدة)
    const flash=()=>{
      if(!document.hidden&&scrollY<hero.offsetHeight/2){
        const f=document.createElement('div'); f.className='flash';
        f.style.left=(Math.random()<.5?8+Math.random()*25:68+Math.random()*25)+'%'; f.style.top=30+Math.random()*30+'%';
        hero.append(f); f.onanimationend=()=>f.remove();
      }
      setTimeout(flash,1200+Math.random()*2200);
    };
    setTimeout(flash,3000);
  }
  // ستارة بين الصفحات
  const cur=document.createElement('div'); cur.id='curtain'; cur.textContent='Nour Amr'; document.body.append(cur);
  $$('a[href$=".html"]').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey) return;
    e.preventDefault(); cur.classList.add('on'); setTimeout(()=>location.href=a.href,700);
  }));
  addEventListener('pageshow',()=>cur.classList.remove('on'));
}

// نسب المهارات بتعد من صفر
$$('.skill div:first-child span:last-child').forEach(s=>{
  const end=parseInt(s.textContent); if(calm) return;
  s.textContent='0%';
  new IntersectionObserver(([en],o)=>{
    if(!en.isIntersecting) return; o.disconnect();
    let t0; requestAnimationFrame(function up(t){t0??=t;const k=Math.min(1,(t-t0)/1800);s.textContent=Math.round(end*k)+'%';if(k<1)requestAnimationFrame(up)});
  },{threshold:1}).observe(s);
});

// القوة الخارقة: تطير والبرق يضرب لمدة 5 ثواني
if(hero&&!calm){
  const btn=document.createElement('button'); btn.id='power'; btn.className='pill';
  btn.innerHTML='⚡ <span></span>'; const label=btn.lastChild;
  const name=()=>label.textContent=lang==='ar'?'أطلق القوة':'Unleash';
  name(); $('#lang').addEventListener('click',name);
  const c=document.createElement('canvas'); c.id='bolts'; hero.append(c,btn);
  const g=c.getContext('2d');
  btn.onclick=()=>{
    if(hero.classList.contains('god')) return;
    hero.classList.add('god'); navigator.vibrate?.([80,40,120]);
    c.width=hero.clientWidth; c.height=hero.clientHeight;
    const ring=()=>{const r=document.createElement('div');r.className='ringfx';hero.append(r);r.onanimationend=()=>r.remove()};
    ring(); const waves=setInterval(ring,700);
    const zap=setInterval(()=>{
      g.clearRect(0,0,c.width,c.height); if(Math.random()<.45) return;
      let x=Math.random()*c.width, y=0; const tx=c.width/2, ty=c.height*.45;
      g.strokeStyle='#ffe6b0'; g.shadowColor='#ffa630'; g.shadowBlur=22; g.lineWidth=2.5;
      g.beginPath(); g.moveTo(x,y);
      for(let i=1;i<=10;i++){const k=i/10; g.lineTo(x+(tx-x)*k+(Math.random()-.5)*50, ty*k)}
      g.stroke();
    },170);
    setTimeout(()=>{clearInterval(zap);clearInterval(waves);g.clearRect(0,0,c.width,c.height);hero.classList.remove('god')},5000);
  };
}
