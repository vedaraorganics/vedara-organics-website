document.documentElement.classList.add('js-rv');
document.querySelectorAll('img[data-img]').forEach(i=>{i.loading='eager';i.decoding='async';if(window.VEDARA_IMGS&&VEDARA_IMGS[i.dataset.img]){i.src=VEDARA_IMGS[i.dataset.img];if(i.decode)i.decode().catch(function(){});}});
var hdr=document.querySelector('header');
addEventListener('scroll',function(){if(hdr)hdr.classList.toggle('scrolled',scrollY>10);},{passive:true});
document.querySelectorAll('.burger').forEach(b=>b.onclick=()=>document.querySelector('.menu').classList.toggle('open'));
document.querySelectorAll('.menu a').forEach(a=>a.onclick=()=>document.querySelector('.menu').classList.remove('open'));
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:0,rootMargin:'320px 0px 320px 0px'});
document.querySelectorAll('.rv').forEach(function(el){io.observe(el);});
setTimeout(function(){document.querySelectorAll('.rv').forEach(function(el){el.classList.add('in');});},1600);
document.querySelectorAll('.faq-q').forEach(q=>q.onclick=()=>{const item=q.parentElement,a=q.nextElementSibling,open=item.classList.contains('open');
document.querySelectorAll('.faq-item').forEach(x=>{x.classList.remove('open');x.querySelector('.faq-a').style.maxHeight='0px';});
if(!open){item.classList.add('open');a.style.maxHeight=a.scrollHeight+'px';}});
document.querySelectorAll('.thumbs img').forEach(t=>t.onclick=()=>{const m=document.querySelector('.gallery .main');
m.style.opacity='0';setTimeout(function(){m.src=t.src;m.style.opacity='1';},180);
document.querySelectorAll('.thumbs img').forEach(x=>x.classList.remove('active'));t.classList.add('active');});
document.querySelectorAll('.tab-btn').forEach(b=>b.onclick=()=>{
document.querySelectorAll('.tab-btn').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');
document.querySelectorAll('.tab-pane').forEach(p=>p.classList.toggle('sel',p.id===b.dataset.tab));});
document.querySelectorAll('.pack-opt').forEach(o=>o.onclick=()=>{
document.querySelectorAll('.pack-opt').forEach(x=>x.classList.remove('sel'));o.classList.add('sel');
var q=document.getElementById('qty');if(q)q.value=o.dataset.qty;});
function orderWA(product){const g=id=>document.getElementById(id).value.trim();
const lines=['Hello Vedara Organics! I would like to order:','Product: '+product,'Pack: '+g('qty'),'Payment: '+(document.getElementById('payment')?g('payment'):'UPI / COD'),'Name: '+g('name'),'Mobile: '+g('mobile'),'Address: '+g('address'),'Pincode: '+g('pincode'),'Please confirm my order and delivery time. (Free delivery on prepaid UPI; COD ₹79 below ₹999, free on ₹999+.)'];
window.open('https://wa.me/917027690991?text='+encodeURIComponent(lines.join('\n')),'_blank');}
