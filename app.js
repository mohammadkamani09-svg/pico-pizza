const initialProducts = [
 {id:1,name:"مارگاریتا",category:"پیتزای ایتالیایی",desc:"سس گوجه، موزارلا، ریحان تازه؛ ساده و خوش‌طعم.",price:245000,emoji:"🍕",tag:"کلاسیک"},
 {id:2,name:"پپرونی",category:"پیتزای آمریکایی",desc:"پنیر کش‌دار و پپرونی با طعمی پرطرفدار.",price:325000,emoji:"🍕",tag:"محبوب"},
 {id:3,name:"پیکو اسپشیال",category:"پیتزای آمریکایی",desc:"ترکیب ویژه‌ی پیکو با مواد کامل و پنیر فراوان.",price:385000,emoji:"🍕",tag:"ویژه پیکو"},
 {id:4,name:"سبزیجات مدیترانه‌ای",category:"پیتزای ایتالیایی",desc:"سبزیجات تازه، زیتون و پنیر موزارلا.",price:285000,emoji:"🥗",tag:"بدون گوشت"},
 {id:5,name:"سیب‌زمینی تنوری",category:"کنار غذا",desc:"ترد و طلایی؛ همراه سس دلخواه.",price:95000,emoji:"🍟",tag:"کنار غذا"},
 {id:6,name:"نوشابه",category:"نوشیدنی",desc:"نوشیدنی خنک کنار غذای موردعلاقه‌ات.",price:35000,emoji:"🥤",tag:"خنک"}
];
const fa = n => Number(n).toLocaleString("fa-IR");
const money = n => fa(n) + " تومان";
let products = loadProducts();
let cart = JSON.parse(localStorage.getItem("picoCart") || "[]");
let activeCategory = "همه";
const $ = id => document.getElementById(id);
function loadProducts(){try{return JSON.parse(localStorage.getItem("picoProducts")) || structuredClone(initialProducts)}catch{return structuredClone(initialProducts)}}
function save(){localStorage.setItem("picoCart",JSON.stringify(cart));localStorage.setItem("picoProducts",JSON.stringify(products))}
function renderProducts(){
 const shown = activeCategory==="همه" ? products : products.filter(p=>p.category===activeCategory);
 $("productGrid").innerHTML = shown.map(p=>`<article class="product-card"><div class="food-visual"><span class="food-tag">${p.tag}</span><span class="food-emoji">${p.emoji}</span></div><div class="product-info"><div class="product-meta"><h3>${p.name}</h3><span class="price">${money(p.price)}</span></div><p>${p.desc}</p><button class="add-button" data-add="${p.id}">+ افزودن به سبد</button></div></article>`).join("");
 document.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>addToCart(Number(b.dataset.add))));
}
function renderCart(){
 const count=cart.reduce((s,x)=>s+x.qty,0), total=cart.reduce((s,x)=>s+x.price*x.qty,0);
 $("cartCount").textContent=fa(count);$("cartTotal").textContent=money(total);$("checkoutTotal").textContent=money(total);
 $("cartItems").innerHTML=cart.length?cart.map(x=>`<div class="cart-line"><div><b>${x.name}</b><small>${money(x.price)} · ${money(x.price*x.qty)}</small></div><div class="qty"><button data-dec="${x.id}">−</button><span>${fa(x.qty)}</span><button data-inc="${x.id}">+</button></div></div>`).join(""):'<p class="empty">سبدت هنوز خالیه 🍕</p>';
 document.querySelectorAll("[data-dec]").forEach(b=>b.onclick=()=>changeQty(Number(b.dataset.dec),-1));
 document.querySelectorAll("[data-inc]").forEach(b=>b.onclick=()=>changeQty(Number(b.dataset.inc),1));
 save();
}
function addToCart(id){const p=products.find(x=>x.id===id);if(!p)return;const item=cart.find(x=>x.id===id);item?item.qty++:cart.push({...p,qty:1});renderCart();toast("به سبد خرید اضافه شد.");}
function changeQty(id,d){const x=cart.find(x=>x.id===id);if(!x)return;x.qty+=d;if(x.qty<=0)cart=cart.filter(y=>y.id!==id);renderCart()}
function showCart(){ $("cartDrawer").classList.add("open");$("overlay").classList.add("show")}
function hidePanels(){ $("cartDrawer").classList.remove("open");$("overlay").classList.remove("show");$("checkoutModal").classList.remove("show")}
let toastTimer;
function toast(s){const t=$("toast");t.textContent=s;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600)}
$("filters").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{activeCategory=b.dataset.category;$("filters").querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));renderProducts()}));
$("openCart").onclick=showCart;$("closeCart").onclick=hidePanels;$("overlay").onclick=hidePanels;$("closeCheckout").onclick=()=> $("checkoutModal").classList.remove("show");
$("checkoutButton").onclick=()=>{if(!cart.length){toast("اول یه چیزی به سبد خریدت اضافه کن.");return} $("checkoutModal").classList.add("show");};
$("checkoutForm").addEventListener("submit",e=>{e.preventDefault();if(!cart.length){toast("سبد خرید خالی است.");return}const data=Object.fromEntries(new FormData(e.target).entries());const order={orderNumber:"PICO-"+Date.now().toString().slice(-6),createdAt:new Date().toISOString(),customer:data.customer,phone:data.phone,delivery:data.delivery,address:data.address,notes:data.notes,items:cart.map(x=>({name:x.name,qty:x.qty,price:x.price})),total:cart.reduce((s,x)=>s+x.price*x.qty,0),status:"آزمایشی — پرداخت انجام نشده"};const orders=JSON.parse(localStorage.getItem("picoDemoOrders")||"[]");orders.push(order);localStorage.setItem("picoDemoOrders",JSON.stringify(orders));cart=[];renderCart();e.target.reset();hidePanels();toast("سفارش آزمایشی "+order.orderNumber+" ثبت شد؛ پرداخت واقعی فعال نیست.");});
$("adminToggle").onclick=()=>{$("adminPanel").classList.toggle("show");populateAdmin()};
$("closeAdmin").onclick=()=>$("adminPanel").classList.remove("show");
function populateAdmin(){$("adminProduct").innerHTML=products.map(p=>`<option value="${p.id}">${p.name}</option>`).join("");updateAdminPrice()}
function updateAdminPrice(){const p=products.find(x=>x.id===Number($("adminProduct").value));if(p)$("adminPrice").value=p.price}
$("adminProduct").onchange=updateAdminPrice;
$("savePrice").onclick=()=>{const p=products.find(x=>x.id===Number($("adminProduct").value));const price=Number($("adminPrice").value);if(!p||!Number.isFinite(price)||price<0){toast("قیمت معتبر وارد کن.");return}p.price=price;cart=cart.map(x=>x.id===p.id?{...x,price}:x);save();renderProducts();renderCart();toast("قیمت در همین مرورگر ذخیره شد.")};
$("resetMenu").onclick=()=>{products=structuredClone(initialProducts);cart=[];save();renderProducts();renderCart();populateAdmin();toast("منوی اولیه بازگردانده شد.")};
renderProducts();renderCart();