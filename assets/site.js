document.querySelectorAll('img[data-img]').forEach(i=>{if(window.VEDARA_IMGS&&VEDARA_IMGS[i.dataset.img])i.src=VEDARA_IMGS[i.dataset.img];});

document.querySelectorAll('.burger').forEach(b=>b.onclick=()=>document.querySelector('.menu').classList.toggle('open'));
document.querySelectorAll('.faq-q').forEach(q=>q.onclick=()=>{const a=q.nextElementSibling;const open=a.style.maxHeight&&a.style.maxHeight!=='0px';document.querySelectorAll('.faq-a').forEach(x=>x.style.maxHeight='0px');a.style.maxHeight=open?'0px':a.scrollHeight+'px';q.querySelector('span').textContent=open?'+':'−';});
document.querySelectorAll('.thumbs img').forEach(t=>t.onclick=()=>{document.querySelector('.gallery .main').src=t.src;document.querySelectorAll('.thumbs img').forEach(x=>x.classList.remove('active'));t.classList.add('active');});
function orderWA(product){const f=document.getElementById('orderForm');const g=id=>document.getElementById(id).value.trim();
const msg=`Namaste Vedara Organics! Mujhe order karna hai:%0AProduct: ${encodeURIComponent(product)}%0AQuantity: ${encodeURIComponent(g('qty'))}%0ANaam: ${encodeURIComponent(g('name'))}%0AMobile: ${encodeURIComponent(g('mobile'))}%0AAddress: ${encodeURIComponent(g('address'))}%0APincode: ${encodeURIComponent(g('pincode'))}%0APrice aur delivery details confirm kar dijiye.`;
window.open('https://wa.me/917027690991?text='+msg,'_blank');}
