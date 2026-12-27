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
  if(window.vedaraSaveProfile)window.vedaraSaveProfile({name:name,mobile:mobile,address:address,pincode:pincode});
  var lines=['Hello Vedara Organics! I would like to order:','Product: '+product,
    'Pack: '+g('qty'),'Payment: '+(document.getElementById('payment')?g('payment'):'UPI / COD'),
    'Name: '+name,'Mobile: '+mobile,'Address: '+address,'Pincode: '+pincode,
    'Please confirm my order and delivery time. (Free delivery on prepaid UPI; COD ₹79 below ₹999, free on ₹999+.)'];
  window.open('https://wa.me/917027690991?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener');
}

/* Cart + customer profile (saved only in this browser) */
(function(){
  var CART_KEY='vedara_cart_v1',PROFILE_KEY='vedara_profile_v1',ORDERS_KEY='vedara_orders_v1';
  function read(key,fallback){try{var v=localStorage.getItem(key);return v?JSON.parse(v):fallback;}catch(e){return fallback;}}
  function write(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch(e){}}
  function remove(key){try{localStorage.removeItem(key);}catch(e){}}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function money(n){return '₹'+Number(n||0).toLocaleString('en-IN');}
  function cleanMobile(v){return String(v||'').replace(/[\s-]/g,'').replace(/^\+91/,'').replace(/^91(?=\d{10}$)/,'');}
  var cart=read(CART_KEY,[]);
  if(!Array.isArray(cart))cart=[];
  cart=cart.filter(function(i){return i&&i.id&&i.name&&Number(i.price)>0&&Number(i.qty)>0;}).map(function(i){
    return {id:String(i.id),name:String(i.name),variant:String(i.variant||''),price:Math.round(Number(i.price)),qty:Math.min(20,Math.max(1,Math.round(Number(i.qty))))};
  });
  var profile=read(PROFILE_KEY,{})||{};
  var orders=read(ORDERS_KEY,[]);if(!Array.isArray(orders))orders=[];
  var FIREBASE_CONFIG={apiKey:'AIzaSyCBBYGV1CUYyd1Rf3IeCeNblhy6CB5I-B4',authDomain:'vedara-organics-388ff.firebaseapp.com',projectId:'vedara-organics-388ff',storageBucket:'vedara-organics-388ff.firebasestorage.app',messagingSenderId:'176303742971',appId:'1:176303742971:web:90ea84d5d18d5d4fcbf55e'};
  var authConfigured=FIREBASE_CONFIG.apiKey.indexOf('__')!==0;
  var currentUser=null,authReady=!authConfigured,confirmationResult=null,emailCreateMode=false;
  var db=null,storeSettings={codCharge:79,freeCodAbove:999,announcement:''},appliedCoupon=null,cloudOrders=null;
  function userKey(base){return currentUser?base+'_'+currentUser.uid:base;}
  function loadUserData(){
    var savedProfile=read(userKey(PROFILE_KEY),null),savedOrders=read(userKey(ORDERS_KEY),null);
    if(currentUser&&!savedProfile&&profile&&profile.name){savedProfile=profile;write(userKey(PROFILE_KEY),savedProfile);}
    if(currentUser&&!savedOrders&&orders.length){savedOrders=orders;write(userKey(ORDERS_KEY),savedOrders);}
    profile=savedProfile||{};orders=Array.isArray(savedOrders)?savedOrders:[];
    fillProfileFields();renderCart();renderOrders();
  }
  var overlay=document.getElementById('drawerOverlay');
  var cartDrawer=document.getElementById('cartDrawer');
  var profileDrawer=document.getElementById('profileDrawer');
  var toast=document.getElementById('cartToast'),toastTimer=null;
  function saveCart(){write(CART_KEY,cart);}
  function cartQty(){return cart.reduce(function(a,i){return a+i.qty;},0);}
  function cartSubtotal(){return cart.reduce(function(a,i){return a+i.price*i.qty;},0);}
  function showToast(msg){
    if(!toast)return;toast.textContent=msg;toast.classList.add('show');
    clearTimeout(toastTimer);toastTimer=setTimeout(function(){toast.classList.remove('show');},2400);
  }
  function setField(id,value){var el=document.getElementById(id);if(el&&value)el.value=value;}
  function fillProfileFields(){
    if(currentUser){
      if(!profile.name&&currentUser.displayName)profile.name=currentUser.displayName;
      if(!profile.mobile&&currentUser.phoneNumber)profile.mobile=cleanMobile(currentUser.phoneNumber);
    }
    setField('profileName',profile.name);setField('profileMobile',profile.mobile);
    setField('profileAddress',profile.address);setField('profilePincode',profile.pincode);
    setField('cartName',profile.name);setField('cartMobile',profile.mobile);
    setField('cartAddress',profile.address);setField('cartPincode',profile.pincode);
    setField('name',profile.name);setField('mobile',profile.mobile);
    setField('address',profile.address);setField('pincode',profile.pincode);
    var title=document.getElementById('profileDisplayName');
    var meta=document.getElementById('profileDisplayMeta');
    var avatar=document.getElementById('profileAvatar');
    if(title)title.textContent=profile.name||'Guest Customer';
    if(meta)meta.textContent=profile.mobile?('+91 '+profile.mobile+(profile.pincode?' • Pincode '+profile.pincode:'')):'Save your details for faster checkout.';
    if(avatar)avatar.textContent=profile.name?profile.name.trim().charAt(0).toUpperCase():'👤';
  }
  function saveOrders(){write(userKey(ORDERS_KEY),orders);}
  function renderOrders(){
    var list=document.getElementById('ordersList'),count=document.getElementById('profileOrdersCount');
    if(count)count.textContent=orders.length?('('+orders.length+')'):'';
    if(!list)return;
    if(!orders.length){list.innerHTML='<p class="orders-empty">No orders yet. Your orders will appear here after you place one.</p>';return;}
    var displayOrders=(cloudOrders&&cloudOrders.length)?cloudOrders:orders;
    if(count)count.textContent=displayOrders.length?('('+displayOrders.length+')'):'';
    list.innerHTML=displayOrders.map(function(o){
      var items=o.items.map(function(i){return esc(i.name)+' — '+esc(i.variant)+' × '+i.qty;}).join('<br>');
      var track='Hello Vedara Organics! Please share tracking status for my order '+o.id+' (Total '+money(o.total)+').';
      return '<article class="order-card"><div class="order-top"><b>'+esc(o.id)+'</b><span class="order-status">'+esc(o.status)+'</span></div>'+
      '<p>'+items+'</p><p><b>Total: '+money(o.total)+'</b> • '+esc(o.payment)+(o.trackingId?'<br>Tracking ID: <b>'+esc(o.trackingId)+'</b>':'')+'<br>'+esc(o.date||'')+'</p>'+
      '<a class="btn gold order-track" href="https://wa.me/917027690991?text='+encodeURIComponent(track)+'" target="_blank" rel="noopener">💬 Track on WhatsApp</a></article>';
    }).join('');
  }
  function openMyOrders(){fillProfileFields();renderCart();renderOrders();openDrawer(profileDrawer);
    var el=document.getElementById('myOrders');if(el)setTimeout(function(){el.scrollIntoView({behavior:'smooth',block:'start'});},80);}
  var pendingCheckout=false;
  function profileComplete(){
    return !!(profile&&profile.name&&profile.name.trim().length>=3&&/^[6-9]\d{9}$/.test(cleanMobile(profile.mobile||''))&&profile.address&&profile.address.trim().length>=10&&/^\d{6}$/.test(profile.pincode||''));
  }
  function signedIn(){return !authConfigured||!!currentUser;}
  function updateLoginGate(){
    var complete=signedIn()&&profileComplete(),gate=document.getElementById('loginGate'),btn=document.getElementById('checkoutBtn');
    if(gate){gate.hidden=complete;
      var gb=gate.querySelector('b'),gp=gate.querySelector('p'),gbtn=document.getElementById('completeProfileBtn');
      if(gb)gb.textContent=!signedIn()?'🔐 Sign In required':'🔐 Profile required';
      if(gp)gp.textContent=!signedIn()?'Please sign in to complete checkout.':'Please save your profile details to complete checkout.';
      if(gbtn)gbtn.textContent=!signedIn()?'Sign In →':'Complete Profile →';}
    if(btn){btn.textContent=complete?'💬 Checkout on WhatsApp':(!signedIn()?'🔐 Sign In':'🔐 Complete Profile');btn.classList.toggle('checkout-locked',!complete);}
    return complete;
  }
  function renderCart(){
    var count=cartQty(),badge=document.getElementById('cartCount');
    if(badge){badge.textContent=count;badge.hidden=count===0;}
    var pc=document.getElementById('profileCartCount');
    if(pc)pc.textContent=count?('('+count+')'):'';
    var box=document.getElementById('cartItems'),empty=document.getElementById('cartEmpty'),form=document.getElementById('cartCheckout');
    if(!box||!empty||!form)return;
    empty.hidden=cart.length>0;form.hidden=cart.length===0;
    box.innerHTML=cart.map(function(i){
      return '<article class="cart-item"><div><h3>'+esc(i.name)+'</h3><p>'+esc(i.variant)+'</p>'+
      '<div class="qty-row"><button class="qty-btn" type="button" data-cart-action="minus" data-cart-id="'+esc(i.id)+'" aria-label="Decrease quantity">−</button><b>'+i.qty+'</b>'+
      '<button class="qty-btn" type="button" data-cart-action="plus" data-cart-id="'+esc(i.id)+'" aria-label="Increase quantity">+</button></div></div>'+
      '<div><div class="cart-item-price">'+money(i.price*i.qty)+'</div><p>'+money(i.price)+' each</p>'+
      '<button class="remove-item" type="button" data-cart-action="remove" data-cart-id="'+esc(i.id)+'">Remove</button></div></article>';
    }).join('');
    var subtotal=cartSubtotal(),payment=document.getElementById('cartPayment');
    var isCod=payment&&payment.value.indexOf('COD')>-1;
    var discount=appliedCoupon?Math.round(subtotal*appliedCoupon.percent/100):0;
    var delivery=isCod&&(subtotal-discount)<storeSettings.freeCodAbove?storeSettings.codCharge:0;
    var setText=function(id,v){var el=document.getElementById(id);if(el)el.textContent=v;};
    setText('cartSubtotal',money(subtotal));
    setText('cartDelivery',delivery?money(delivery):'FREE');
    setText('cartTotal',money(subtotal-discount+delivery));
    var couponRow=document.getElementById('couponRow');if(couponRow)couponRow.hidden=!appliedCoupon;
    if(appliedCoupon){setText('couponLabel','Coupon '+appliedCoupon.code+' ('+appliedCoupon.percent+'% OFF)');setText('cartDiscount','−'+money(discount));}
    setText('cartDeliveryNote',isCod?(delivery?'Add '+money(storeSettings.freeCodAbove-(subtotal-discount))+' more for FREE COD delivery.':'COD delivery is FREE on this order.'):'Prepaid UPI delivery is FREE.');
    updateLoginGate();
    box.querySelectorAll('[data-cart-action]').forEach(function(btn){
      btn.onclick=function(){
        var item=cart.find(function(x){return x.id===btn.dataset.cartId;});
        if(!item)return;
        if(btn.dataset.cartAction==='plus')item.qty=Math.min(20,item.qty+1);
        if(btn.dataset.cartAction==='minus')item.qty-=1;
        if(btn.dataset.cartAction==='remove'||item.qty<1)cart=cart.filter(function(x){return x.id!==item.id;});
        saveCart();renderCart();
      };
    });
  }
  function openDrawer(drawer){
    if(!drawer)return;
    [cartDrawer,profileDrawer].forEach(function(d){
      if(d){d.classList.toggle('open',d===drawer);d.setAttribute('aria-hidden',d===drawer?'false':'true');}
    });
    if(overlay)overlay.hidden=false;
    document.body.classList.add('drawer-open');setMenu(false);
    var close=drawer.querySelector('.drawer-close');if(close)close.focus();
  }
  function closeDrawers(){
    [cartDrawer,profileDrawer].forEach(function(d){if(d){d.classList.remove('open');d.setAttribute('aria-hidden','true');}});
    if(overlay)overlay.hidden=true;document.body.classList.remove('drawer-open');
  }
  function addToCart(item){
    var existing=cart.find(function(x){return x.id===item.id;});
    if(existing)existing.qty=Math.min(20,existing.qty+1);else cart.push(item);
    saveCart();renderCart();showToast(item.name+' added to cart ✓');openDrawer(cartDrawer);
  }
  var cartBtn=document.getElementById('cartBtn'),profileBtn=document.getElementById('profileBtn');
  if(cartBtn)cartBtn.onclick=function(){fillProfileFields();renderCart();openDrawer(cartDrawer);};
  if(profileBtn)profileBtn.onclick=function(){fillProfileFields();renderCart();openDrawer(profileDrawer);};
  if(overlay)overlay.onclick=closeDrawers;
  document.querySelectorAll('[data-close-drawer]').forEach(function(b){b.onclick=closeDrawers;});
  addEventListener('keydown',function(e){if(e.key==='Escape')closeDrawers();});
  document.addEventListener('click',function(e){
    var btn=e.target.closest?e.target.closest('.add-cart,.buy-now'):null;
    if(btn)addToCart({id:btn.dataset.cartId,name:btn.dataset.cartName,variant:btn.dataset.cartVariant,price:Number(btn.dataset.cartPrice),qty:1});
  });
  document.querySelectorAll('.add-selected-pack,.buy-selected-pack').forEach(function(btn){
    btn.onclick=function(){
      var selected=document.querySelector('.pack-opt.sel')||document.querySelector('.pack-opt');
      if(!selected)return;
      if(btn.classList.contains('buy-selected-pack')){
        var get=function(id){var el=document.getElementById(id);return el?el.value.trim():'';};
        if(get('name')||get('mobile')||get('address')||get('pincode')){
          var details={name:get('name'),mobile:cleanMobile(get('mobile')),address:get('address'),pincode:get('pincode')};
          var fail=function(id,msg){var el=document.getElementById(id);alert(msg);if(el)el.focus();};
          if(details.name.length<3)return fail('name','Please enter your full name.');
          if(!/^[6-9]\d{9}$/.test(details.mobile))return fail('mobile','Please enter a valid 10-digit mobile number.');
          if(details.address.length<10)return fail('address','Please enter your complete delivery address.');
          if(!/^\d{6}$/.test(details.pincode))return fail('pincode','Please enter a valid 6-digit pincode.');
          profile=details;write(userKey(PROFILE_KEY),profile);fillProfileFields();
          var pay=document.getElementById('payment'),cartPay=document.getElementById('cartPayment');
          if(pay&&cartPay)cartPay.value=pay.value.indexOf('COD')>-1?'Cash on Delivery (COD)':'UPI / Prepaid';
        }
      }
      addToCart({id:btn.dataset.productSlug+'-'+selected.dataset.packCount+'-pack',name:btn.dataset.productName,variant:selected.dataset.packLabel,price:Number(selected.dataset.packPrice),qty:1});
    };
  });
  var payment=document.getElementById('cartPayment');
  if(payment)payment.onchange=renderCart;
  var clearCart=document.getElementById('clearCart');
  if(clearCart)clearCart.onclick=function(){cart=[];saveCart();renderCart();showToast('Cart cleared');};
  var completeProfileBtn=document.getElementById('completeProfileBtn');
  if(completeProfileBtn)completeProfileBtn.onclick=function(){pendingCheckout=true;fillProfileFields();openDrawer(profileDrawer);};
  var menuOrdersBtn=document.getElementById('menuOrdersBtn');
  if(menuOrdersBtn)menuOrdersBtn.onclick=openMyOrders;
  var profileOrdersBtn=document.getElementById('profileOrdersBtn');
  if(profileOrdersBtn)profileOrdersBtn.onclick=openMyOrders;
  var profileCartBtn=document.getElementById('profileCartBtn');
  if(profileCartBtn)profileCartBtn.onclick=function(){fillProfileFields();renderCart();openDrawer(cartDrawer);};
  function validateDetails(prefix){
    var get=function(id){var el=document.getElementById(id);return el?el.value.trim():'';};
    var details={name:get(prefix+'Name'),mobile:cleanMobile(get(prefix+'Mobile')),address:get(prefix+'Address'),pincode:get(prefix+'Pincode')};
    var fail=function(id,msg){var el=document.getElementById(id);alert(msg);if(el)el.focus();return null;};
    if(details.name.length<3)return fail(prefix+'Name','Please enter your full name.');
    if(!/^[6-9]\d{9}$/.test(details.mobile))return fail(prefix+'Mobile','Please enter a valid 10-digit mobile number.');
    if(details.address.length<10)return fail(prefix+'Address','Please enter your complete delivery address.');
    if(!/^\d{6}$/.test(details.pincode))return fail(prefix+'Pincode','Please enter a valid 6-digit pincode.');
    return details;
  }
  var profileForm=document.getElementById('profileForm');
  if(profileForm)profileForm.onsubmit=function(e){
    e.preventDefault();var details=validateDetails('profile');if(!details)return;
    profile=details;write(userKey(PROFILE_KEY),profile);fillProfileFields();
    var saved=document.getElementById('profileSaved');if(saved)saved.textContent='Profile saved on this device ✓';
    showToast('Profile saved ✓');renderCart();
    if(pendingCheckout){pendingCheckout=false;openDrawer(cartDrawer);}
  };
  var clearProfile=document.getElementById('clearProfile');
  if(clearProfile)clearProfile.onclick=function(){
    profile={};remove(userKey(PROFILE_KEY));
    ['profileName','profileMobile','profileAddress','profilePincode','cartName','cartMobile','cartAddress','cartPincode','name','mobile','address','pincode'].forEach(function(id){var el=document.getElementById(id);if(el)el.value='';});
    fillProfileFields();renderCart();var saved=document.getElementById('profileSaved');if(saved)saved.textContent='Saved profile deleted. Please save your profile again to check out.';
    showToast('Profile deleted');
  };
  var checkout=document.getElementById('cartCheckout');
  if(checkout)checkout.onsubmit=function(e){
    e.preventDefault();if(!cart.length)return;
    if(!signedIn()||!profileComplete()){pendingCheckout=true;showToast(!signedIn()?'Please sign in first':'Please complete your profile first');fillProfileFields();openDrawer(profileDrawer);return;}
    var details=validateDetails('cart');if(!details)return;
    profile=details;write(userKey(PROFILE_KEY),profile);fillProfileFields();
    var subtotal=cartSubtotal(),pay=payment?payment.value:'UPI / Prepaid';
    var discount=appliedCoupon?Math.round(subtotal*appliedCoupon.percent/100):0;
    var delivery=pay.indexOf('COD')>-1&&(subtotal-discount)<storeSettings.freeCodAbove?storeSettings.codCharge:0;
    var now=new Date(),pad=function(n){return String(n).padStart(2,'0');};
    var orderId='VO-'+now.getFullYear()+pad(now.getMonth()+1)+pad(now.getDate())+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
    var order={id:orderId,date:now.toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),
      items:cart.map(function(i){return {name:i.name,variant:i.variant,qty:i.qty,price:i.price};}),
      subtotal:subtotal,discount:discount,coupon:appliedCoupon?appliedCoupon.code:'',delivery:delivery,total:subtotal-discount+delivery,payment:pay,
      status:'Pending',name:details.name,mobile:details.mobile,address:details.address,pincode:details.pincode,
      uid:currentUser?currentUser.uid:'',email:currentUser?(currentUser.email||''):''};
    orders.unshift(order);orders=orders.slice(0,20);saveOrders();
    if(db&&currentUser){
      var cloudOrder=Object.assign({},order,{createdAt:firebase.firestore.FieldValue.serverTimestamp()});
      db.collection('orders').doc(orderId).set(cloudOrder).catch(function(){});
      db.collection('customers').doc(currentUser.uid).set({name:details.name,mobile:details.mobile,address:details.address,pincode:details.pincode,email:order.email,updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true}).catch(function(){});
    }
    var lines=['Hello Vedara Organics! I would like to order:','Order ID: '+orderId,''];
    cart.forEach(function(i,index){lines.push((index+1)+'. '+i.name+' — '+i.variant+' × '+i.qty+' = '+money(i.price*i.qty));});
    lines.push('','Subtotal: '+money(subtotal));
    if(discount)lines.push('Coupon '+appliedCoupon.code+': -'+money(discount));
    lines.push('Delivery: '+(delivery?money(delivery):'FREE'),'Total: '+money(subtotal-discount+delivery),
      'Payment: '+pay,'','Name: '+details.name,'Mobile: '+details.mobile,'Address: '+details.address,'Pincode: '+details.pincode,'','Please confirm my order and delivery time.');
    window.open('https://wa.me/917027690991?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener');
    cart=[];appliedCoupon=null;saveCart();renderCart();renderOrders();
    showToast('Order placed ✓ Cart cleared');
  };
  window.vedaraSaveProfile=function(details){profile=details;write(userKey(PROFILE_KEY),profile);fillProfileFields();};
  function authStatus(msg){var el=document.getElementById('authStatus');if(el)el.textContent=msg||'';}
  function renderAuth(){
    var out=document.getElementById('authSignedOut'),inn=document.getElementById('authSignedIn');
    var form=document.getElementById('profileForm'),myOrders=document.getElementById('myOrders');
    var showAccount=!authConfigured||!!currentUser;
    if(out)out.hidden=showAccount;
    if(inn)inn.hidden=!currentUser;
    if(form)form.hidden=!showAccount;
    if(myOrders)myOrders.hidden=!showAccount;
    var meta=document.getElementById('authUserMeta');
    if(meta&&currentUser)meta.textContent='Signed in as '+(currentUser.displayName||currentUser.email||currentUser.phoneNumber||'Vedara Customer');
    var title=document.getElementById('profileDisplayName'),sub=document.getElementById('profileDisplayMeta'),avatar=document.getElementById('profileAvatar');
    if(currentUser){
      if(title)title.textContent=profile.name||currentUser.displayName||'Vedara Customer';
      if(sub)sub.textContent=currentUser.email||currentUser.phoneNumber||'Signed in';
      if(avatar)avatar.textContent=(profile.name||currentUser.displayName||'V').trim().charAt(0).toUpperCase();
    }
    updateLoginGate();
  }
  function afterSignIn(){
    loadUserData();renderAuth();authStatus('');
    showToast('Signed in ✓');
    if(pendingCheckout&&profileComplete()){pendingCheckout=false;openDrawer(cartDrawer);}
  }
  var googleBtn=document.getElementById('googleSignInBtn');
  if(googleBtn)googleBtn.onclick=function(){
    if(!authConfigured)return authStatus('Google sign-in setup is pending.');
    authStatus('Opening Google sign-in…');
    firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(function(err){
      if(err.code==='auth/popup-blocked'||err.code==='auth/operation-not-supported-in-this-environment'||err.code==='auth/popup-closed-by-user'){
        authStatus('Google sign-in is blocked in this browser. Please open the website in Safari/Chrome, or sign in with Mobile/Email.');
      }else authStatus('Google sign-in failed: '+err.message);
    });
  };
  var emailBtn=document.getElementById('emailSignInBtn'),phoneBtn=document.getElementById('mobileSignInBtn');
  if(emailBtn)emailBtn.onclick=function(){document.getElementById('emailAuthForm').hidden=false;document.getElementById('phoneAuthForm').hidden=true;document.getElementById('authEmail').focus();};
  if(phoneBtn)phoneBtn.onclick=function(){document.getElementById('phoneAuthForm').hidden=false;document.getElementById('emailAuthForm').hidden=true;document.getElementById('authPhone').focus();};
  var emailToggle=document.getElementById('emailAuthToggle');
  if(emailToggle)emailToggle.onclick=function(){
    emailCreateMode=!emailCreateMode;
    document.getElementById('emailAuthSubmit').textContent=emailCreateMode?'Create Account':'Sign In';
    emailToggle.textContent=emailCreateMode?'Already have an account? Sign in':'New customer? Create account';
  };
  var emailForm=document.getElementById('emailAuthForm');
  if(emailForm)emailForm.onsubmit=function(e){
    e.preventDefault();
    if(!authConfigured)return authStatus('Email sign-in setup is pending.');
    var email=document.getElementById('authEmail').value.trim(),pass=document.getElementById('authPassword').value;
    if(!email||pass.length<6)return authStatus('Enter a valid email and a password of at least 6 characters.');
    authStatus(emailCreateMode?'Creating your account…':'Signing in…');
    var action=emailCreateMode?firebase.auth().createUserWithEmailAndPassword(email,pass):firebase.auth().signInWithEmailAndPassword(email,pass);
    action.catch(function(err){authStatus('Sign-in failed: '+err.message);});
  };
  var phoneForm=document.getElementById('phoneAuthForm');
  if(phoneForm)phoneForm.onsubmit=function(e){
    e.preventDefault();
    if(!authConfigured)return authStatus('Mobile OTP sign-in setup is pending.');
    var mobile=cleanMobile(document.getElementById('authPhone').value);
    if(!/^[6-9]\d{9}$/.test(mobile))return authStatus('Enter a valid 10-digit mobile number.');
    authStatus('Sending OTP…');
    if(!window.vedaraRecaptcha)window.vedaraRecaptcha=new firebase.auth.RecaptchaVerifier('recaptchaBox',{size:'invisible'});
    firebase.auth().signInWithPhoneNumber('+91'+mobile,window.vedaraRecaptcha).then(function(result){
      confirmationResult=result;document.getElementById('otpBox').hidden=false;
      authStatus('OTP sent. Enter the code to verify.');document.getElementById('authOtp').focus();
    }).catch(function(err){authStatus('Could not send OTP: '+err.message);});
  };
  var verifyOtp=document.getElementById('verifyOtpBtn');
  if(verifyOtp)verifyOtp.onclick=function(){
    var code=document.getElementById('authOtp').value.trim();
    if(!confirmationResult)return authStatus('Please send the OTP first.');
    if(code.length!==6)return authStatus('Enter the 6-digit OTP.');
    confirmationResult.confirm(code).catch(function(){authStatus('Incorrect OTP. Please check and try again.');});
  };
  function doSignOut(switching){
    if(!authConfigured)return;
    firebase.auth().signOut().then(function(){
      showToast(switching?'Switch your profile':'Signed out');
      openDrawer(profileDrawer);
    });
  }
  var signOutBtn=document.getElementById('signOutBtn'),switchBtn=document.getElementById('switchProfileBtn');
  if(signOutBtn)signOutBtn.onclick=function(){doSignOut(false);};
  if(switchBtn)switchBtn.onclick=function(){doSignOut(true);};
  var applyCouponBtn=document.getElementById('applyCouponBtn');
  if(applyCouponBtn)applyCouponBtn.onclick=function(){
    var code=document.getElementById('couponCode').value.trim().toUpperCase(),status=document.getElementById('couponStatus');
    if(!code)return;
    if(!db){status.textContent='Coupons are loading, please try again.';return;}
    status.textContent='Checking coupon…';
    db.collection('coupons').doc(code).get().then(function(doc){
      if(!doc.exists||doc.data().active===false){appliedCoupon=null;status.textContent='Invalid coupon code.';renderCart();return;}
      var c=doc.data();
      if(cartSubtotal()<(c.minOrder||0)){appliedCoupon=null;status.textContent='This coupon needs a minimum order of '+money(c.minOrder)+'.';renderCart();return;}
      appliedCoupon={code:c.code||code,percent:Number(c.percent)||0};
      status.textContent='Coupon applied: '+appliedCoupon.percent+'% OFF ✓';renderCart();
    }).catch(function(){status.textContent='Could not check coupon. Please try again.';});
  };
  var queryForm=document.getElementById('queryForm');
  if(queryForm)queryForm.onsubmit=function(e){
    e.preventDefault();
    var name=document.getElementById('queryName').value.trim(),mobile=cleanMobile(document.getElementById('queryMobile').value),message=document.getElementById('queryMessage').value.trim(),status=document.getElementById('queryStatus');
    if(name.length<3||!/^[6-9]\d{9}$/.test(mobile)||message.length<5){status.textContent='Please enter your name, valid mobile number and question.';return;}
    if(!db){status.textContent='Please message us on WhatsApp.';return;}
    db.collection('queries').add({name:name,mobile:mobile,message:message,status:'Open',createdAt:firebase.firestore.FieldValue.serverTimestamp()})
    .then(function(){status.textContent='Query sent ✓ We will reply soon.';queryForm.reset();})
    .catch(function(){status.textContent='Could not send. Please message us on WhatsApp.';});
  };
  function startCloudSync(){
    if(!window.firebase.firestore)return;
    db=firebase.firestore();
    db.collection('settings').doc('store').onSnapshot(function(doc){
      if(doc.exists){var d=doc.data();storeSettings.codCharge=d.codCharge!=null?Number(d.codCharge):79;storeSettings.freeCodAbove=d.freeCodAbove!=null?Number(d.freeCodAbove):999;
        if(d.announcement){var bar=document.getElementById('topbar');if(bar)bar.textContent=d.announcement;}}
      renderCart();
    },function(){});
    db.collection('products').onSnapshot(function(snap){
      var live=[],known={'pure-ashwagandha-capsules':1,'musli-gold-capsules':1,'fit-shape-capsules':1};
      snap.docs.forEach(function(doc){
        var prod=doc.data();prod._id=doc.id;
        document.querySelectorAll('[data-cart-id^="'+doc.id+'-"]').forEach(function(btn){
          if(prod.active===false||Number(prod.stock)<=0){btn.disabled=true;btn.textContent='Out of Stock';}
          else if(btn.dataset.cartId===doc.id+'-1-pack'){btn.dataset.cartPrice=prod.price;btn.dataset.cartName=prod.name;}
        });
        if(!known[doc.id]&&prod.active!==false&&Number(prod.stock)>0)live.push(prod);
      });
      var section=document.getElementById('liveProductsSection'),grid=document.getElementById('liveProducts');
      if(section&&grid){
        section.hidden=!live.length;
        grid.innerHTML=live.map(function(prod){
          return '<article class="combo-card live-product">'+(prod.image?'<img src="'+esc(prod.image)+'" alt="'+esc(prod.name)+'">':'')+
          '<h3>'+esc(prod.name)+'</h3><p>'+esc(prod.description||'')+'</p><p class="price-line"><b>'+money(prod.price)+'</b>'+(prod.mrp?' <s>'+money(prod.mrp)+'</s>':'')+'</p>'+
          '<div class="card-actions"><button class="btn gold add-cart" type="button" data-cart-id="'+esc(prod._id)+'-1-pack" data-cart-name="'+esc(prod.name)+'" data-cart-variant="1 Pack" data-cart-price="'+Number(prod.price)+'">🛒 Add to Cart</button>'+
          '<button class="btn buy-now" type="button" data-cart-id="'+esc(prod._id)+'-1-pack" data-cart-name="'+esc(prod.name)+'" data-cart-variant="1 Pack" data-cart-price="'+Number(prod.price)+'">⚡ Buy Now</button></div></article>';
        }).join('');
      }
    },function(){});
  }
  function syncMyOrders(){
    if(!db||!currentUser){cloudOrders=null;return;}
    db.collection('orders').where('uid','==',currentUser.uid).onSnapshot(function(snap){
      cloudOrders=snap.docs.map(function(doc){return doc.data();})
        .sort(function(a,b){return String(b.id).localeCompare(String(a.id));});
      renderOrders();
    },function(){});
  }
  if(authConfigured&&window.firebase){
    firebase.initializeApp(FIREBASE_CONFIG);
    startCloudSync();
    firebase.auth().getRedirectResult().catch(function(err){authStatus('Sign-in failed: '+err.message);});
    firebase.auth().onAuthStateChanged(function(user){
      var wasSignedIn=!!currentUser;currentUser=user;authReady=true;
      if(user){afterSignIn();syncMyOrders();}
      else{cloudOrders=null;profile={};orders=[];fillProfileFields();renderCart();renderOrders();renderAuth();}
    });
  }else{
    renderAuth();
  }
  fillProfileFields();renderCart();renderOrders();renderAuth();
})();
