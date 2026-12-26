document.documentElement.classList.add('js-rv');
/* Images: assign base64 immediately (script runs at end of body, before first
   paint settles), respect lazy loading so iPhone Safari does not decode every
   PNG at once and repaint/flicker while scrolling. */
document.querySelectorAll('img[data-img]').forEach(function(i){
  i.decoding='async';
  if(window.VEDARA_IMGS&&VEDARA_IMGS[i.dataset.img]){
    i.src=VEDARA_IMGS[i.dataset.img];
    if(i.loading!=='lazy'&&i.decode)i.decode().catch(function(){});
  }else{
    i.style.visibility='hidden'; /* never show a broken-image icon */
  }
});
var hdr=document.querySelector('header');
addEventListener('scroll',function(){if(hdr)hdr.classList.toggle('scrolled',scrollY>10);},{passive:true});
var menu=document.querySelector('.menu'),burger=document.querySelector('.burger');
function setMenu(open){
  if(menu)menu.classList.toggle('open',open);
  if(burger){burger.setAttribute('aria-expanded',open?'true':'false');
    burger.setAttribute('aria-label',open?'Close menu':'Open menu');}
}
if(burger)burger.onclick=function(){setMenu(!(menu&&menu.classList.contains('open')));};
document.querySelectorAll('.menu a').forEach(function(a){a.onclick=function(){setMenu(false);};});
addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false);});
addEventListener('resize',function(){if(innerWidth>900)setMenu(false);});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:0,rootMargin:'320px 0px 320px 0px'});
document.querySelectorAll('.rv').forEach(function(el){io.observe(el);});
setTimeout(function(){document.querySelectorAll('.rv').forEach(function(el){el.classList.add('in');});},1600);
document.querySelectorAll('.faq-q').forEach(function(q){q.onclick=function(){
  var item=q.parentElement,a=q.nextElementSibling,open=item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(function(x){
    x.classList.remove('open');
    var xa=x.querySelector('.faq-a'),xq=x.querySelector('.faq-q');
    if(xa)xa.style.maxHeight='0px';
    if(xq)xq.setAttribute('aria-expanded','false');
  });
  if(!open&&a){item.classList.add('open');a.style.maxHeight=a.scrollHeight+'px';
    q.setAttribute('aria-expanded','true');}
};});
/* Gallery: instant swap, no opacity fade (that fade read as flicker). */
function showThumb(t){
  var m=document.querySelector('.gallery .main');
  if(!m||!t.src)return;
  m.src=t.src;m.alt=t.alt;m.dataset.img=t.dataset.img||'';
  document.querySelectorAll('.thumbs img').forEach(function(x){
    x.classList.remove('active');x.setAttribute('aria-pressed','false');});
  t.classList.add('active');t.setAttribute('aria-pressed','true');
}
document.querySelectorAll('.thumbs img').forEach(function(t){
  t.onclick=function(){showThumb(t);};
  t.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();showThumb(t);}};
});
document.querySelectorAll('.tab-btn').forEach(function(b){b.onclick=function(){
  document.querySelectorAll('.tab-btn').forEach(function(x){
    x.classList.remove('sel');x.setAttribute('aria-selected','false');});
  b.classList.add('sel');b.setAttribute('aria-selected','true');
  document.querySelectorAll('.tab-pane').forEach(function(p){
    p.classList.toggle('sel',p.id===b.dataset.tab);});
};});
document.querySelectorAll('.pack-opt').forEach(function(o){o.onclick=function(){
  document.querySelectorAll('.pack-opt').forEach(function(x){
    x.classList.remove('sel');x.setAttribute('aria-pressed','false');});
  o.classList.add('sel');o.setAttribute('aria-pressed','true');
  var q=document.getElementById('qty');if(q)q.value=o.dataset.qty;
};});
function orderWA(product){
  var g=function(id){var el=document.getElementById(id);return el?el.value.trim():'';};
  var fail=function(id,msg){var el=document.getElementById(id);
    alert(msg);if(el)el.focus();return false;};
  var name=g('name'),address=g('address'),pincode=g('pincode');
  var mobile=g('mobile').replace(/[\s-]/g,'').replace(/^\+91/,'').replace(/^91(?=\d{10}$)/,'');
  if(name.length<3)return fail('name','Please enter your full name.');
  if(!/^[6-9]\d{9}$/.test(mobile))return fail('mobile','Please enter a valid 10-digit mobile number.');
  if(address.length<10)return fail('address','Please enter your complete delivery address.');
  if(!/^\d{6}$/.test(pincode))return fail('pincode','Please enter a valid 6-digit pincode.');
  var lines=['Hello Vedara Organics! I would like to order:','Product: '+product,
    'Pack: '+g('qty'),'Payment: '+(document.getElementById('payment')?g('payment'):'UPI / COD'),
    'Name: '+name,'Mobile: '+mobile,'Address: '+address,'Pincode: '+pincode,
    'Please confirm my order and delivery time. (Free delivery on prepaid UPI; COD ₹79 below ₹999, free on ₹999+.)'];
  window.open('https://wa.me/917027690991?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener');
}
