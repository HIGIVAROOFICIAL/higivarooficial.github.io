(function(){
'use strict';
var PAGE=24, WA='https://wa.me/5575998028600?text=';
var RM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var $=function(id){return document.getElementById(id);};
var all=[], shown=[], pos=0;
var $q=$('q'), $cat=$('cat'), $g=$('grid'), $c=$('cnt'), $m=$('more');

var yr=$('ano'); if(yr)yr.textContent=new Date().getFullYear();

/* ---------- utilidades ---------- */
function norm(s){return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

/* ---------- transicao entre paginas ---------- */
window.addEventListener('pageshow',function(){document.body.classList.remove('leaving');});
document.addEventListener('click',function(e){
  if(RM||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
  var a=e.target.closest&&e.target.closest('a[href]');
  if(!a||a.target==='_blank'||a.hasAttribute('download'))return;
  var h=a.getAttribute('href');
  if(!h||h.charAt(0)==='#'||/^(https?:|mailto:|tel:)/i.test(h))return;
  if(a.pathname===location.pathname&&a.search===location.search)return;
  e.preventDefault();
  document.body.classList.add('leaving');
  setTimeout(function(){location.href=a.href;},260);
});

/* ---------- topo: encolhe ao rolar ---------- */
var hd=$('hd'), ticking=false;
function onScroll(){hd.classList.toggle('sc',window.scrollY>30);ticking=false;}
window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll);}},{passive:true});
onScroll();

/* ---------- menu hamburguer ---------- */
var burger=$('burger'), nav=$('nav');
function menu(open){
  nav.classList.toggle('open',open);
  burger.setAttribute('aria-expanded',open?'true':'false');
  burger.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');
}
burger.addEventListener('click',function(){menu(!nav.classList.contains('open'));});
nav.addEventListener('click',function(e){if(e.target.closest('a'))menu(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape')menu(false);});

/* ---------- bolhas ---------- */
document.querySelectorAll('.bubbles').forEach(function(box){
  var h='';
  for(var i=0;i<14;i++){
    var s=10+((i*37)%46), l=(i*53+7)%96, d=9+((i*29)%12), dl=-((i*41)%14);
    h+='<i style="width:'+s+'px;height:'+s+'px;left:'+l+'%;animation-duration:'+d+'s;animation-delay:'+dl+'s"></i>';
  }
  box.innerHTML=h;
});

/* ---------- slideshow do hero ---------- */
var hero=$('hero');
if(hero){
  var slides=Array.prototype.slice.call(document.querySelectorAll('.slide')),
      dotsBox=$('dots'), cur=0, timer=null, DUR=6500, paused=false;
  slides.forEach(function(s,i){
    var b=document.createElement('button');
    b.type='button'; b.className='dot'+(i===0?' on':'');
    b.setAttribute('aria-label','Ir para o slide '+(i+1));
    b.addEventListener('click',function(){go(i);});
    dotsBox.appendChild(b);
  });
  var dots=Array.prototype.slice.call(dotsBox.children);
  var restartProgress=function(){hero.classList.remove('run');void hero.offsetWidth;if(!RM)hero.classList.add('run');};
  var schedule=function(){
    clearTimeout(timer);
    if(RM)return;
    hero.style.setProperty('--dur',DUR+'ms');
    restartProgress();
    timer=setTimeout(function(){go(cur+1);},DUR);
  };
  var go=function(n){
    n=(n+slides.length)%slides.length;
    slides[cur].classList.remove('on');slides[cur].setAttribute('aria-hidden','true');
    dots[cur].classList.remove('on');
    cur=n;
    slides[cur].classList.add('on');slides[cur].removeAttribute('aria-hidden');
    dots[cur].classList.add('on');
    if(!paused)schedule();
  };
  var pause=function(){paused=true;clearTimeout(timer);hero.classList.add('paused');};
  var resume=function(){paused=false;hero.classList.remove('paused');schedule();};
  hero.addEventListener('mouseenter',pause);
  hero.addEventListener('mouseleave',resume);
  hero.addEventListener('focusin',pause);
  hero.addEventListener('focusout',resume);
  document.addEventListener('visibilitychange',function(){if(document.hidden)pause();else if(!hero.matches(':hover'))resume();});
  $('prev').addEventListener('click',function(){go(cur-1);});
  $('next').addEventListener('click',function(){go(cur+1);});
  hero.addEventListener('keydown',function(e){
    if(e.key==='ArrowLeft')go(cur-1);else if(e.key==='ArrowRight')go(cur+1);
  });
  var tx0=null,ty0=0;
  $('slides').addEventListener('touchstart',function(e){tx0=e.touches[0].clientX;ty0=e.touches[0].clientY;pause();},{passive:true});
  $('slides').addEventListener('touchend',function(e){
    if(tx0===null)return;
    var dx=e.changedTouches[0].clientX-tx0, dy=e.changedTouches[0].clientY-ty0;
    tx0=null;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){go(dx<0?cur+1:cur-1);}
    setTimeout(resume,1500);
  },{passive:true});
  schedule();
}

/* ---------- revelar ao rolar ---------- */
var io=null;
if('IntersectionObserver' in window){
  io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(e.isIntersecting){var t=e.target;t.classList.add('in');io.unobserve(t);setTimeout(function(){t.classList.add('done');},1800);}
    });
  },{threshold:.15,rootMargin:'0px 0px -6% 0px'});
}
function reveal(list){
  Array.prototype.forEach.call(list,function(el){
    if(io)io.observe(el);else el.classList.add('in');
  });
}
reveal(document.querySelectorAll('.rv'));
var tl=$('tl');
if(tl){if(io)io.observe(tl);else tl.classList.add('in');}

/* ---------- contadores ---------- */
function count(el){
  var to=parseInt(el.getAttribute('data-count'),10), t0=null, D=1500;
  var pre=el.getAttribute('data-prefix')||'';
  function fmt(v){return pre+v.toLocaleString('pt-BR');}
  if(RM||!to){el.textContent=fmt(to);return;}
  function step(t){
    if(t0===null)t0=t;
    var p=Math.min((t-t0)/D,1), v=1-Math.pow(1-p,3);
    el.textContent=fmt(Math.round(to*v));
    if(p<1)requestAnimationFrame(step);
  }
  el.textContent=fmt(0);
  requestAnimationFrame(step);
}
var cio=('IntersectionObserver' in window)?new IntersectionObserver(function(es){
  es.forEach(function(e){if(e.isIntersecting){count(e.target);cio.unobserve(e.target);}});
},{threshold:.6}):null;
document.querySelectorAll('[data-count]').forEach(function(el){if(cio)cio.observe(el);});

/* ---------- catalogo ---------- */
var ICONS={
  'Cuidado com as roupas':'🧺',
  'Perfume de ambiente e banheiro':'🌸',
  'Limpeza de pisos e ambientes':'🧹',
  'Cozinha e louça':'🍽️',
  'Utensílios':'🪣',
  'Descartáveis e papel':'🧻',
  'Velas':'🕯️',
  'Higiene pessoal':'🧼',
  'Álcool, antissépticos e EPI':'🧪',
  'Piscinas':'🏊',
  'Linha profissional e industrial':'🏭',
  'Pet':'🐾'
};
var FAMOUS=['Ypê','Omo','Downy','Veja','Scotch-Brite','Vanish','Cif','Glade','Pinho Sol','Ariel','Comfort','Bombril','Mr Músculo','Lysoform','Ajax','Assolan','Qboa','Pato'];
var LOGOS={"Candeias":"candeias.png","Risqué":"risque.png","Teiú":"teiu.png","Maran":"maran.png","Ypê":"ype.png","Absoluto":"absoluto.png","Alkin":"alklin.png","Amacitel":"amacitel.png","Ariel":"ariel.png","Assolan":"assolan.png","Atol":"atol.png","Bem-te-vi":"bem-te-vi.png","Brilhante":"brilhante.png","Bombril":"bombril.svg","Bulnez":"bulnez.png","Cif":"cif.png","Clorito":"clorito.png","Coala":"coala.png","Comfort":"comfort.png","Coquel":"coquel.png","Downy":"downy.png","Dragão":"dragao.png","Esfrelux":"esfrelux.png","Fofo":"fofo.png","Glade":"glade.png","Guarani":"guarani.png","Ingleza":"ingleza.png","Invicto":"invicto.png","King":"king.png","Leve Brisa":"levebrisa.png","Limpol":"limpol.png","Limppano":"limppano.png","Lysoform":"lysoform.png","Mon Bijou":"monbijou.png","Mr Músculo":"mr-musculo.png","Naft":"naft.png","Omo":"omo.png","Pura Magia":"pura-magia.png","Qboa":"qboa.png","Sonho":"sonho.png","Tixan":"tixan.png","Uau":"uau.png","Pato":"pato.png","Pinho Bril":"pinhobril.png","Pinho Sol":"pinho-sol.png","Puro Ar":"puroar.png","Radium":"radium.png","Scotch-Brite":"scotch-brite.svg","Secar":"secar.png","Urca":"urca.png","Vanish":"vanish.png","Veja":"veja.png","Vida Macia":"vida-macia.png","Asseptgel":"asseptgel.png","Aquapool":"aquapool.png","Galeno":"galeno.png","Start":"start.png","Gelalcool":"gelalcool.png","Indy Cryl":"indy-cryl.png","Indy":"indy.png","Maximoom":"maximoom.png","Only":"only.png","Pedrex":"pedrex.png","StartPro":"startpro.png","Tuff":"tuff.png","Vorel":"vorel.png","Free Pet":"free-pet.png","Casa & Perfume":"casa-e-perfume.png","Alveflor":"alveflor.png","Ajax":"ajax.svg"};
var FEAT=['1217','1268','1129','1356','1316','1351','1197','1236','1312','1149','1213','1260'];
function card(p,i){
  var msg=encodeURIComponent('Olá! Quero o produto '+p.n+(p.m?' - '+p.m:'')+' (cód. '+p.c+')');
  var lk='produto.html?c='+encodeURIComponent(p.c);
  var im=p.f?'<img src="img/p/'+esc(p.c)+'.jpg" alt="'+esc(p.n)+'" loading="lazy" decoding="async" width="300" height="300">':'<span class="nf" aria-hidden="true">&#129524;</span>';
  return '<article class="p" style="--i:'+i+'"><a class="im" href="'+lk+'" tabindex="-1" aria-hidden="true">'+im+'</a><div class="bd"><h3><a href="'+lk+'">'+esc(p.n)+'</a></h3><small>'+esc(p.m)+' &middot; '+esc(p.e)+'</small>'+
    precoHtml(p.c)+addHtml(p)+
    '<a class="wa2" href="'+WA+msg+'" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#wa"/></svg>Pedir no WhatsApp</a></div></article>';
}
function imgsLoaded(){
  Array.prototype.forEach.call(document.querySelectorAll('#grid img:not(.ld),#fgrid img:not(.ld)'),function(im){
    if(im.complete&&im.naturalWidth)im.classList.add('ld');
  });
}
[$g,$('fgrid')].forEach(function(box){
  if(!box)return;
  box.addEventListener('load',function(e){if(e.target.tagName==='IMG')e.target.classList.add('ld');},true);
  box.addEventListener('error',function(e){if(e.target.tagName==='IMG')e.target.classList.add('ld');},true);
});
function more(){
  var end=Math.min(pos+PAGE,shown.length), h='';
  for(var i=pos;i<end;i++)h+=card(shown[i],i-pos);
  $g.insertAdjacentHTML('beforeend',h); pos=end;
  $m.hidden=pos>=shown.length;
  imgsLoaded();
}
/* marcas famosas primeiro, intercaladas (uma de cada marca por rodada) */
function famousFirst(list){
  var by={}, rest=[];
  list.forEach(function(p){
    if(FAMOUS.indexOf(p.m)>-1){(by[p.m]=by[p.m]||[]).push(p);}else rest.push(p);
  });
  var out=[], more=true, i=0;
  while(more){
    more=false;
    FAMOUS.forEach(function(b){if(by[b]&&by[b][i]){out.push(by[b][i]);more=true;}});
    i++;
  }
  return out.concat(rest);
}
function render(){
  var t=norm($q.value.trim()), k=$cat.value;
  shown=all.filter(function(p){return (!k||p.k===k)&&(!t||p._s.indexOf(t)>-1);});
  if(!t)shown=famousFirst(shown);
  $g.innerHTML=''; pos=0;
  $c.textContent=shown.length?shown.length+(shown.length===1?' produto encontrado':' produtos encontrados'):'';
  if(!shown.length){
    $g.innerHTML='<p class="empty" style="grid-column:1/-1">Não achou? Chame no WhatsApp: trabalhamos com muito mais itens sob encomenda.</p>';
    $m.hidden=true;return;
  }
  more();
}
var swap=null;
function apply(){
  if(RM||!$g.children.length){render();return;}
  clearTimeout(swap);
  $g.classList.add('out');
  swap=setTimeout(function(){render();$g.classList.remove('out');},200);
}
if($g){
  $m.addEventListener('click',more);
  var tm; $q.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(apply,200);});
  $cat.addEventListener('change',apply);
}

/* categorias (carrossel), destaques e marcas (faixa rolante) */
function buildCats(){
  var box=$('cats'); if(!box)return;
  var counts={}, order=[];
  all.forEach(function(p){if(!counts[p.k]){counts[p.k]=0;order.push(p.k);}counts[p.k]++;});
  order.sort(function(a,b){return counts[b]-counts[a];});
  box.innerHTML=order.map(function(k){
    return '<a class="cat" href="catalogo.html?cat='+encodeURIComponent(k)+'"><span class="ci" aria-hidden="true">'+(ICONS[k]||'🧽')+'</span><b>'+esc(k)+'</b><small>'+counts[k]+' itens</small></a>';
  }).join('');
  var view=$('cview'), dotsEl=$('cdots'), cards=Array.prototype.slice.call(box.children);
  var idx=0, per=5, max=0, timer=null, hov=false;
  function calc(){
    var w=window.innerWidth;
    per=w>=1000?5:(w>=700?3:2);
    box.style.setProperty('--n',per);
    max=Math.max(0,cards.length-per);
    if(idx>max)idx=max;
    dotsEl.innerHTML='';
    for(var i=0;i<=max;i++){
      var d=document.createElement('button');d.type='button';d.className='cdot'+(i===idx?' on':'');
      d.setAttribute('aria-label','Mostrar categorias a partir da '+(i+1));
      (function(n){d.addEventListener('click',function(){show(n,true);});})(i);
      dotsEl.appendChild(d);
    }
    show(idx,false);
  }
  function show(n,user){
    idx=n;
    var step=cards[0].offsetWidth+16;
    box.style.transform='translateX('+(-idx*step)+'px)';
    Array.prototype.forEach.call(dotsEl.children,function(d,i){d.classList.toggle('on',i===idx);});
    if(user)start();
  }
  function next(){show(idx>=max?0:idx+1,false);}
  function start(){clearTimeout(timer);if(RM||hov)return;timer=setTimeout(function(){next();start();},3000);}
  $('cprev').addEventListener('click',function(){show(idx<=0?max:idx-1,true);});
  $('cnext').addEventListener('click',function(){show(idx>=max?0:idx+1,true);});
  var sec=$('categorias');
  sec.addEventListener('mouseenter',function(){hov=true;clearTimeout(timer);});
  sec.addEventListener('mouseleave',function(){hov=false;start();});
  sec.addEventListener('focusin',function(){hov=true;clearTimeout(timer);});
  sec.addEventListener('focusout',function(){hov=false;start();});
  view.addEventListener('scroll',function(){view.scrollLeft=0;});
  var sx=null;
  view.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;hov=true;clearTimeout(timer);},{passive:true});
  view.addEventListener('touchend',function(e){
    if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;sx=null;
    if(Math.abs(dx)>40)show(dx<0?(idx>=max?0:idx+1):(idx<=0?max:idx-1),false);
    hov=false;start();
  },{passive:true});
  window.addEventListener('resize',calc);
  calc();start();
}
function buildFeat(){
  var fg=$('fgrid'); if(!fg)return;
  var h='';
  FEAT.forEach(function(c,i){
    var p=all.filter(function(x){return x.c===c;})[0];
    if(p&&p.f)h+=card(p,i);
  });
  fg.innerHTML=h; imgsLoaded();
}
function buildBrands(){
  var tr=$('track'); if(!tr)return;
  var n={}; all.forEach(function(p){if(p.m&&LOGOS[p.m])n[p.m]=(n[p.m]||0)+1;});
  var fam=FAMOUS.filter(function(b){return n[b];});
  var rest=Object.keys(n).filter(function(b){return FAMOUS.indexOf(b)<0;}).sort(function(a,b){return n[b]-n[a]||a.localeCompare(b,'pt');});
  var total=fam.length+rest.length, half=Math.ceil(total/2);
  var take=Math.max(0,half-fam.length);
  var row1=fam.concat(rest.slice(0,take)), row2=rest.slice(take);
  function html(list,d){
    return list.map(function(b){
      return '<span class="lg'+(d?' dup':'')+'"><img src="img/marcas/'+LOGOS[b]+'" alt="'+esc(b)+'" loading="lazy" decoding="async"></span>';
    }).join('');
  }
  function fill(el,list,speed){
    el.innerHTML=html(list,false)+html(list,true);
    /* velocidade constante e suave */
    var w=el.scrollWidth/2;
    el.style.animationDuration=Math.max(60,Math.round(w/speed))+'s';
  }
  fill(tr,row1,80);
  var t2=$('track2'); if(t2)fill(t2,row2,68);
}

/* ---------- pedido pelo site (lote 7): preço de varejo do sistema + lista de pedido ---------- */
var FN='https://mhwilrexiplamaziufmm.supabase.co/functions/v1/site';
var PRECOS=null, LS='hgv_pedido';
function brl(v){return 'R$ '+Number(v).toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.');}
function precoHtml(c){
  var x=PRECOS&&PRECOS[c];
  return '<div class="pr" data-pc="'+esc(c)+'">'+(x&&x[0]!=null?'<b>'+brl(x[0])+'</b>':'')+'</div>';
}
function addHtml(p){
  return '<button type="button" class="btn sm navy add" data-add="'+esc(p.c)+'"'+(PRECOS&&PRECOS[p.c]?'':' hidden')+'>+ Adicionar</button>';
}
function lerLista(){try{var l=JSON.parse(localStorage.getItem(LS)||'[]');return Array.isArray(l)?l.filter(function(x){return x&&x.c&&x.q>0;}):[];}catch(e){return [];}}
function gravarLista(l){try{localStorage.setItem(LS,JSON.stringify(l));}catch(e){}desenharFab();}
function prodDe(c){var P=window.PRODUTOS||all||[];for(var i=0;i<P.length;i++)if(P[i].c===c)return P[i];return null;}
function atualizaPrecos(){
  Array.prototype.forEach.call(document.querySelectorAll('[data-pc]'),function(el){el.outerHTML=precoHtml(el.getAttribute('data-pc'));});
  Array.prototype.forEach.call(document.querySelectorAll('[data-add]'),function(b){b.hidden=!(PRECOS&&PRECOS[b.getAttribute('data-add')]);});
  if(window.__prodLD)window.__prodLD();
  if(pedAberto)desenharPed();
}
function carregaPrecos(){
  fetch(FN+'?f=precos').then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){PRECOS=d.itens||{};atualizaPrecos();}).catch(function(){});
}
function toast(t){
  var el=$('toast'); if(!el){el=document.createElement('div');el.id='toast';el.className='toast';el.setAttribute('role','status');document.body.appendChild(el);}
  el.textContent=t; el.classList.add('on'); clearTimeout(el._t); el._t=setTimeout(function(){el.classList.remove('on');},2200);
}
function adicionar(c,q){
  var p=prodDe(c); if(!p)return;
  var l=lerLista(), x=l.filter(function(i){return i.c===c;})[0];
  if(x)x.q=Math.min(99999,x.q+(q||1)); else l.push({c:c,n:p.n,m:p.m||'',q:q||1});
  gravarLista(l); toast('✓ '+p.n+' no pedido');
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-add]');
  if(b){e.preventDefault();var qi=$('pqtd');adicionar(b.getAttribute('data-add'),b.hasAttribute('data-qtd')&&qi?Math.max(1,Math.min(99999,parseInt(qi.value,10)||1)):1);}
});
function desenharFab(){
  var l=lerLista(), n=l.length, f=$('pfab');
  if(!f){f=document.createElement('button');f.type='button';f.id='pfab';f.className='pfab';f.addEventListener('click',abrirPed);document.body.appendChild(f);}
  f.hidden=!n; f.innerHTML='<span aria-hidden="true">🧾</span> Meu pedido <b>'+n+'</b>';
  f.setAttribute('aria-label','Abrir meu pedido, '+n+(n===1?' item':' itens'));
}
var pedAberto=false, enviado=null;
function abrirPed(){
  var d=$('ped');
  if(!d){
    d=document.createElement('div');d.id='ped';d.className='ped';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','pedT');
    d.innerHTML='<div class="ped-fundo" data-fecha></div><div class="ped-box"><div class="ped-cab"><h2 id="pedT">Meu pedido</h2><button type="button" class="ped-x" data-fecha aria-label="Fechar">&times;</button></div><div id="pedC"></div></div>';
    document.body.appendChild(d);
    d.addEventListener('click',function(e){if(e.target.closest('[data-fecha]'))fecharPed();});
    d.addEventListener('keydown',function(e){if(e.key==='Escape')fecharPed();});
  }
  enviado=null; pedAberto=true; d.classList.add('on'); document.body.classList.add('sem-rolar');
  if(!PRECOS)carregaPrecos();
  desenharPed(); setTimeout(function(){var x=d.querySelector('.ped-x');if(x)x.focus();},50);
}
function fecharPed(){var d=$('ped');if(d)d.classList.remove('on');pedAberto=false;document.body.classList.remove('sem-rolar');var f=$('pfab');if(f&&!f.hidden)f.focus();}
function desenharPed(){
  var c=$('pedC'); if(!c)return;
  if(enviado){
    c.innerHTML='<div class="ped-ok"><div class="ped-ok-i" aria-hidden="true">✓</div><h3>Pedido nº '+esc(enviado)+' recebido!</h3><p>Vamos conferir o estoque e mandar os valores, o frete e a forma de pagamento no seu WhatsApp, no horário comercial (seg a sex 8h–18h, sáb 8h–12h).</p><a class="btn" href="'+WA+encodeURIComponent('Olá! Fiz o pedido nº '+enviado+' pelo site.')+'" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#wa"/></svg>Falar agora no WhatsApp</a><button type="button" class="btn navy" data-fecha>Continuar no site</button></div>';
    return;
  }
  var l=lerLista();
  if(!l.length){c.innerHTML='<p class="empty">Seu pedido está vazio. Toque em <b>+ Adicionar ao pedido</b> nos produtos do <a href="catalogo.html">catálogo</a>.</p>';return;}
  var tot=0, falta=false, comPreco=false;
  var linhas=l.map(function(i,k){
    var x=PRECOS&&PRECOS[i.c], v=x&&x[0]!=null?x[0]*i.q:0; tot+=v; if(x&&x[0]!=null)comPreco=true; if(PRECOS&&!x)falta=true;
    return '<li><div class="pi-n"><b>'+esc(i.n)+'</b><small>'+esc(i.m)+(x?(x[0]!=null?' &middot; '+brl(x[0])+' un.':''):PRECOS?' &middot; <span class="pi-f">indisponível no site</span>':'')+(x&&x[0]!=null&&i.q>=6?'<span class="pi-a">6+ unidades: preço de atacado no orçamento</span>':'')+'</small></div>'+
      '<div class="pi-q"><button type="button" data-m="'+k+'" aria-label="Menos uma unidade">−</button><input type="number" inputmode="numeric" min="1" max="99999" value="'+i.q+'" data-q="'+k+'" aria-label="Quantidade de '+esc(i.n)+'"><button type="button" data-p="'+k+'" aria-label="Mais uma unidade">+</button></div>'+
      '<div class="pi-t">'+(x&&x[0]!=null?brl(v):'')+'</div><button type="button" class="pi-r" data-r="'+k+'" aria-label="Tirar '+esc(i.n)+' do pedido">&times;</button></li>';
  }).join('');
  c.innerHTML='<ul class="ped-l">'+linhas+'</ul>'+
    (comPreco?'<div class="ped-tot"><span>Total no varejo</span><b>'+brl(tot)+'</b></div>':'')+
    '<p class="ped-nota">Item com <b>6 unidades ou mais</b> sai com <b>preço de atacado</b>, mais barato. '+(comPreco?'O valor final':'Os valores')+', o frete e a forma de pagamento a gente confirma no seu WhatsApp antes de separar.</p>'+
    (falta?'<p class="ped-erro">Tire os itens indisponíveis para enviar (ou peça esses pelo WhatsApp).</p>':'')+
    '<form id="pedF" class="ped-f" novalidate><h3>Seus dados</h3>'+
    '<label>Nome ou empresa *<input name="nome" required maxlength="120" autocomplete="name"></label>'+
    '<label>WhatsApp com DDD *<input name="fone" required inputmode="tel" maxlength="20" autocomplete="tel" placeholder="(77) 9 9999-9999"></label>'+
    '<div class="ped-2"><label>Cidade<input name="cidade" maxlength="80" autocomplete="address-level2" placeholder="Barreiras"></label><label>CPF ou CNPJ <small>(opcional)</small><input name="doc" inputmode="numeric" maxlength="20"></label></div>'+
    '<label>E-mail <small>(opcional)</small><input name="email" type="email" maxlength="120" autocomplete="email"></label>'+
    '<label>Recado <small>(opcional)</small><textarea name="obs" rows="2" maxlength="600" placeholder="Ex.: entregar à tarde, preciso para sexta…"></textarea></label>'+
    '<label class="ped-hp" aria-hidden="true">Site<input name="site" tabindex="-1" autocomplete="off"></label>'+
    '<p class="ped-lgpd">Usamos seus dados só para responder este pedido, como manda a LGPD. Não enviamos propaganda sem você pedir.</p>'+
    '<p class="ped-erro" id="pedE" role="alert" hidden></p>'+
    '<button class="btn ped-env" type="submit"'+(falta?' disabled':'')+'>Enviar pedido</button></form>';
}
function mexeQtd(k,q){var l=lerLista();if(!l[k])return;l[k].q=Math.max(1,Math.min(99999,q||1));gravarLista(l);desenharPed();}
document.addEventListener('click',function(e){
  if(!e.target.closest||!e.target.closest('#pedC'))return;
  var b=e.target.closest('button'); if(!b)return;
  var l=lerLista(), k;
  if(b.hasAttribute('data-m')){k=+b.getAttribute('data-m');mexeQtd(k,l[k].q-1);}
  else if(b.hasAttribute('data-p')){k=+b.getAttribute('data-p');mexeQtd(k,l[k].q+1);}
  else if(b.hasAttribute('data-r')){k=+b.getAttribute('data-r');l.splice(k,1);gravarLista(l);desenharPed();}
});
document.addEventListener('change',function(e){if(e.target.hasAttribute&&e.target.hasAttribute('data-q'))mexeQtd(+e.target.getAttribute('data-q'),parseInt(e.target.value,10));});
document.addEventListener('submit',function(e){
  if(e.target.id!=='pedF')return;
  e.preventDefault();
  var f=e.target, er=$('pedE'), bt=f.querySelector('.ped-env'), v=function(n){return (f.elements[n].value||'').trim();};
  var fone=v('fone').replace(/\D/g,''), doc=v('doc').replace(/\D/g,''), msg='';
  if(v('nome').length<3)msg='Informe o seu nome.';
  else if(fone.length<10||fone.length>13)msg='Informe um WhatsApp com DDD.';
  else if(doc&&doc.length!==11&&doc.length!==14)msg='Confira o CPF ou CNPJ (ou deixe em branco).';
  else if(v('email')&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email')))msg='Confira o e-mail (ou deixe em branco).';
  if(msg){er.textContent=msg;er.hidden=false;return;}
  er.hidden=true; bt.disabled=true; bt.textContent='Enviando…';
  var corpo={acao:'pedido',nome:v('nome'),fone:v('fone'),cidade:v('cidade'),doc:v('doc'),email:v('email'),obs:v('obs'),site:v('site'),itens:lerLista().map(function(i){return {c:i.c,q:i.q};})};
  fetch(FN,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corpo)}).then(function(r){return r.json().catch(function(){return {};});}).then(function(d){
    if(!d||!d.ok)throw new Error(d&&d.erro||'');
    gravarLista([]); enviado=d.numero||'—'; desenharPed();
  }).catch(function(x){
    er.textContent='Não deu para enviar'+(x&&x.message?': '+x.message:' agora')+'. Se preferir, mande a lista no WhatsApp.'; er.hidden=false;
    bt.disabled=false; bt.textContent='Enviar pedido';
  });
});

/* ---------- pagina do produto (produto.html?c=codigo) ---------- */
function buildProd(){
  var box=$('prod'); if(!box)return;
  var c=''; try{c=new URLSearchParams(location.search).get('c')||'';}catch(e){}
  var p=prodDe(c);
  if(!p){box.innerHTML='<p class="empty">Produto não encontrado. Veja o <a href="catalogo.html">catálogo completo</a>.</p>';return;}
  var tit=p.n+(p.m&&norm(p.n).indexOf(norm(p.m))<0?' '+p.m:'');
  document.title=tit+' | HIGIVARO Barreiras - BA';
  var md=document.querySelector('meta[name=description]'); if(md)md.setAttribute('content',p.n+', marca '+p.m+'. '+p.k+'. Compre na HIGIVARO, distribuidora de produtos de limpeza em Barreiras - BA, com entrega na região.');
  var cn=document.querySelector('link[rel=canonical]'); if(cn)cn.setAttribute('href','https://higivarooficial.github.io/produto.html?c='+encodeURIComponent(p.c));
  var msg=encodeURIComponent('Olá! Quero o produto '+p.n+(p.m?' - '+p.m:'')+' (cód. '+p.c+')');
  var rel=all.filter(function(x){return x.k===p.k&&x.c!==p.c&&x.f;}).slice(0,4);
  box.innerHTML='<div class="migalha" role="navigation" aria-label="Caminho"><a href="catalogo.html">Catálogo</a> › <a href="catalogo.html?cat='+encodeURIComponent(p.k)+'">'+esc(p.k)+'</a></div>'+
    '<div class="pd"><div class="pd-im">'+(p.f?'<img src="img/p/'+esc(p.c)+'.jpg" alt="'+esc(p.n)+'" width="600" height="600">':'<span class="nf" aria-hidden="true">&#129524;</span>')+'</div>'+
    '<div class="pd-tx"><span class="eyebrow">'+esc(p.k)+'</span><h1>'+esc(p.n)+'</h1><p class="pd-m">Marca <b>'+esc(p.m)+'</b> &middot; '+esc(p.e)+' &middot; cód. '+esc(p.c)+'</p>'+
    precoHtml(p.c)+'<p class="pd-at">Comprando <b>6 unidades ou mais</b> deste item, o preço é de atacado: confirmamos no orçamento.</p>'+
    '<div class="pd-ac"><label class="pd-q">Quantidade<input id="pqtd" type="number" min="1" max="99999" value="1" inputmode="numeric"></label>'+
    '<button type="button" class="btn navy add" data-add="'+esc(p.c)+'" data-qtd'+(PRECOS&&PRECOS[p.c]?'':' hidden')+'>+ Adicionar ao pedido</button></div>'+
    '<a class="wa2" href="'+WA+msg+'" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#wa"/></svg>Tirar dúvida no WhatsApp</a>'+
    '<ul class="pd-li"><li>Entrega em Barreiras e região; enviamos para toda a Bahia e o Brasil.</li><li>Atendemos casas, empresas e órgãos públicos (com nota fiscal).</li></ul></div></div>'+
    (rel.length?'<h2 class="pd-rel">Mais em '+esc(p.k)+'</h2><div class="grid" id="fgrid">'+rel.map(card).join('')+'</div>':'');
  box.addEventListener('load',function(e){if(e.target.tagName==='IMG')e.target.classList.add('ld');},true);
  box.addEventListener('error',function(e){if(e.target.tagName==='IMG')e.target.classList.add('ld');},true);
  imgsLoaded();
  window.__prodLD=function(){
    var x=PRECOS&&PRECOS[p.c], ld={'@context':'https://schema.org','@type':'Product',name:tit,sku:p.c,brand:{'@type':'Brand',name:p.m},category:p.k,
      description:p.n+', marca '+p.m+' ('+String(p.e).toLowerCase()+'). '+p.k+'.',url:'https://higivarooficial.github.io/produto.html?c='+encodeURIComponent(p.c)};
    if(p.f)ld.image='https://higivarooficial.github.io/img/p/'+encodeURIComponent(p.c)+'.jpg';
    if(x&&x[0]!=null)ld.offers={'@type':'Offer',price:Number(x[0]).toFixed(2),priceCurrency:'BRL',availability:'https://schema.org/'+(x[1]?'InStock':'BackOrder'),itemCondition:'https://schema.org/NewCondition',
      seller:{'@type':'Organization',name:'HIGIVARO'},url:ld.url};
    var s=$('ldprod'); if(!s){s=document.createElement('script');s.type='application/ld+json';s.id='ldprod';document.head.appendChild(s);}
    s.textContent=JSON.stringify(ld);
  };
  window.__prodLD();
}
function init(d){
  all=d; var c={};
  all.forEach(function(p){p._s=norm(p.n+' '+p.m+' '+p.k);c[p.k]=1;});
  if($cat){
    Object.keys(c).sort(function(a,b){return a.localeCompare(b,'pt');}).forEach(function(k){
      var o=document.createElement('option');o.value=k;o.textContent=k;$cat.appendChild(o);});
    try{
      var sp=new URLSearchParams(location.search), k=sp.get('cat'), qq=sp.get('q');
      if(k&&c[k])$cat.value=k;
      if(qq)$q.value=qq;
    }catch(e){}
  }
  buildCats(); buildBrands(); buildFeat(); buildProd();
  if($g)render();
}
desenharFab();
if($g||$('fgrid')||$('prod')||lerLista().length)carregaPrecos();
if($g||$('cats')||$('fgrid')||$('track')||$('prod')){
  if(window.PRODUTOS&&window.PRODUTOS.length){init(window.PRODUTOS);}
  else{
    fetch('produtos.json').then(function(r){return r.json();}).then(init).catch(function(){
      if($c)$c.innerHTML='Não foi possível carregar o catálogo agora. <a href="'+WA+'" target="_blank" rel="noopener">Chame no WhatsApp</a>.';
    });
  }
}
})();
