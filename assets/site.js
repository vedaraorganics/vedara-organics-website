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
    if(!orders.length){list.innerHTML='<p class="orders-empty">Abhi koi order nahi hai. Order place karne ke baad yahan dikhega.</p>';return;}
    list.innerHTML=orders.map(function(o){
      var items=o.items.map(function(i){return esc(i.name)+' — '+esc(i.variant)+' × '+i.qty;}).join('<br>');
      var track='Hello Vedara Organics! Please share tracking status for my order '+o.id+' (Total '+money(o.total)+').';
      return '<article class="order-card"><div class="order-top"><b>'+esc(o.id)+'</b><span class="order-status">'+esc(o.status)+'</span></div>'+
      '<p>'+items+'</p><p><b>Total: '+money(o.total)+'</b> • '+esc(o.payment)+'<br>'+esc(o.date)+'</p>'+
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
      if(gp)gp.textContent=!signedIn()?'Checkout aur order complete karne ke liye pehle sign in karo.':'Checkout ke liye apni profile details save karo.';
      if(gbtn)gbtn.textContent=!signedIn()?'Sign In Karo →':'Complete Profile →';}
    if(btn){btn.textContent=complete?'💬 Checkout on WhatsApp':(!signedIn()?'🔐 Sign In Karo':'🔐 Profile Complete Karo');btn.classList.toggle('checkout-locked',!complete);}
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
    var delivery=isCod&&subtotal<999?79:0;
    var setText=function(id,v){var el=document.getElementById(id);if(el)el.textContent=v;};
    setText('cartSubtotal',money(subtotal));
    setText('cartDelivery',delivery?money(delivery):'FREE');
    setText('cartTotal',money(subtotal+delivery));
    setText('cartDeliveryNote',isCod?(delivery?'Add '+money(999-subtotal)+' more for FREE COD delivery.':'COD delivery is FREE on this order.'):'Prepaid UPI delivery is FREE.');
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
  document.querySelectorAll('.add-cart,.buy-now').forEach(function(btn){
    btn.onclick=function(){addToCart({id:btn.dataset.cartId,name:btn.dataset.cartName,variant:btn.dataset.cartVariant,price:Number(btn.dataset.cartPrice),qty:1});};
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
    fillProfileFields();renderCart();var saved=document.getElementById('profileSaved');if(saved)saved.textContent='Saved profile deleted. Checkout ke liye dobara profile save karo.';
    showToast('Profile deleted');
  };
  var checkout=document.getElementById('cartCheckout');
  if(checkout)checkout.onsubmit=function(e){
    e.preventDefault();if(!cart.length)return;
    if(!signedIn()||!profileComplete()){pendingCheckout=true;showToast(!signedIn()?'Pehle Sign In karo':'Pehle Profile complete karo');fillProfileFields();openDrawer(profileDrawer);return;}
    var details=validateDetails('cart');if(!details)return;
    profile=details;write(userKey(PROFILE_KEY),profile);fillProfileFields();
    var subtotal=cartSubtotal(),pay=payment?payment.value:'UPI / Prepaid';
    var delivery=pay.indexOf('COD')>-1&&subtotal<999?79:0;
    var now=new Date(),pad=function(n){return String(n).padStart(2,'0');};
    var orderId='VO-'+now.getFullYear()+pad(now.getMonth()+1)+pad(now.getDate())+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
    var order={id:orderId,date:now.toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),
      items:cart.map(function(i){return {name:i.name,variant:i.variant,qty:i.qty,price:i.price};}),
      subtotal:subtotal,delivery:delivery,total:subtotal+delivery,payment:pay,
      status:'Order Placed — Confirmation Pending',name:details.name,mobile:details.mobile,pincode:details.pincode};
    orders.unshift(order);orders=orders.slice(0,20);saveOrders();
    var lines=['Hello Vedara Organics! I would like to order:','Order ID: '+orderId,''];
    cart.forEach(function(i,index){lines.push((index+1)+'. '+i.name+' — '+i.variant+' × '+i.qty+' = '+money(i.price*i.qty));});
    lines.push('','Subtotal: '+money(subtotal),'Delivery: '+(delivery?money(delivery):'FREE'),'Total: '+money(subtotal+delivery),
      'Payment: '+pay,'','Name: '+details.name,'Mobile: '+details.mobile,'Address: '+details.address,'Pincode: '+details.pincode,'','Please confirm my order and delivery time.');
    window.open('https://wa.me/917027690991?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener');
    cart=[];saveCart();renderCart();renderOrders();
    showToast('Order placed ✓ Cart clear ho gayi');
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
    showToast('Sign in ho gaya ✓');
    if(pendingCheckout&&profileComplete()){pendingCheckout=false;openDrawer(cartDrawer);}
  }
  var googleBtn=document.getElementById('googleSignInBtn');
  if(googleBtn)googleBtn.onclick=function(){
    if(!authConfigured)return authStatus('Google sign-in setup abhi pending hai.');
    authStatus('Google sign-in khul raha hai…');
    firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(function(err){
      if(err.code==='auth/popup-blocked'||err.code==='auth/operation-not-supported-in-this-environment'||err.code==='auth/popup-closed-by-user'){
        authStatus('Google sign-in is browser mein block ho raha hai. Website ko Safari/Chrome mein kholkar try karo, ya Mobile/Email se sign in karo.');
      }else authStatus('Google sign-in nahi hua: '+err.message);
    });
  };
  var emailBtn=document.getElementById('emailSignInBtn'),phoneBtn=document.getElementById('mobileSignInBtn');
  if(emailBtn)emailBtn.onclick=function(){document.getElementById('emailAuthForm').hidden=false;document.getElementById('phoneAuthForm').hidden=true;document.getElementById('authEmail').focus();};
  if(phoneBtn)phoneBtn.onclick=function(){document.getElementById('phoneAuthForm').hidden=false;document.getElementById('emailAuthForm').hidden=true;document.getElementById('authPhone').focus();};
  var emailToggle=document.getElementById('emailAuthToggle');
  if(emailToggle)emailToggle.onclick=function(){
    emailCreateMode=!emailCreateMode;
    document.getElementById('emailAuthSubmit').textContent=emailCreateMode?'Create Account':'Sign In';
    emailToggle.textContent=emailCreateMode?'Already account hai? Sign in karo':'New customer? Create account';
  };
  var emailForm=document.getElementById('emailAuthForm');
  if(emailForm)emailForm.onsubmit=function(e){
    e.preventDefault();
    if(!authConfigured)return authStatus('Email sign-in setup abhi pending hai.');
    var email=document.getElementById('authEmail').value.trim(),pass=document.getElementById('authPassword').value;
    if(!email||pass.length<6)return authStatus('Sahi email aur kam se kam 6 character ka password daalo.');
    authStatus(emailCreateMode?'Account ban raha hai…':'Sign in ho raha hai…');
    var action=emailCreateMode?firebase.auth().createUserWithEmailAndPassword(email,pass):firebase.auth().signInWithEmailAndPassword(email,pass);
    action.catch(function(err){authStatus('Sign in nahi hua: '+err.message);});
  };
  var phoneForm=document.getElementById('phoneAuthForm');
  if(phoneForm)phoneForm.onsubmit=function(e){
    e.preventDefault();
    if(!authConfigured)return authStatus('Mobile OTP sign-in setup abhi pending hai.');
    var mobile=cleanMobile(document.getElementById('authPhone').value);
    if(!/^[6-9]\d{9}$/.test(mobile))return authStatus('Sahi 10-digit mobile number daalo.');
    authStatus('OTP bheja ja raha hai…');
    if(!window.vedaraRecaptcha)window.vedaraRecaptcha=new firebase.auth.RecaptchaVerifier('recaptchaBox',{size:'invisible'});
    firebase.auth().signInWithPhoneNumber('+91'+mobile,window.vedaraRecaptcha).then(function(result){
      confirmationResult=result;document.getElementById('otpBox').hidden=false;
      authStatus('OTP bhej diya hai. Code daalkar verify karo.');document.getElementById('authOtp').focus();
    }).catch(function(err){authStatus('OTP nahi gaya: '+err.message);});
  };
  var verifyOtp=document.getElementById('verifyOtpBtn');
  if(verifyOtp)verifyOtp.onclick=function(){
    var code=document.getElementById('authOtp').value.trim();
    if(!confirmationResult)return authStatus('Pehle OTP bhejo.');
    if(code.length!==6)return authStatus('6-digit OTP daalo.');
    confirmationResult.confirm(code).catch(function(){authStatus('OTP galat hai, dobara check karo.');});
  };
  function doSignOut(switching){
    if(!authConfigured)return;
    firebase.auth().signOut().then(function(){
      showToast(switching?'Profile switch karo':'Sign out ho gaya');
      openDrawer(profileDrawer);
    });
  }
  var signOutBtn=document.getElementById('signOutBtn'),switchBtn=document.getElementById('switchProfileBtn');
  if(signOutBtn)signOutBtn.onclick=function(){doSignOut(false);};
  if(switchBtn)switchBtn.onclick=function(){doSignOut(true);};
  if(authConfigured&&window.firebase){
    firebase.initializeApp(FIREBASE_CONFIG);
    firebase.auth().getRedirectResult().catch(function(err){authStatus('Sign in nahi hua: '+err.message);});
    firebase.auth().onAuthStateChanged(function(user){
      var wasSignedIn=!!currentUser;currentUser=user;authReady=true;
      if(user){afterSignIn();}
      else{profile={};orders=[];fillProfileFields();renderCart();renderOrders();renderAuth();}
    });
  }else{
    renderAuth();
  }
  fillProfileFields();renderCart();renderOrders();renderAuth();
})();
