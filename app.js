
const initialProducts = [
  {
    id: 1,
    name: "مارگاریتا",
    category: "پیتزای ایتالیایی",
    desc: "سس گوجه، موزارلا و ریحان تازه؛ ساده و خوش‌طعم.",
    price: 245000,
    emoji: "🍕",
    tag: "کلاسیک"
  },
  {
    id: 2,
    name: "پپرونی",
    category: "پیتزای آمریکایی",
    desc: "پنیر کش‌دار و پپرونی با طعمی پرطرفدار.",
    price: 325000,
    emoji: "🍕",
    tag: "محبوب"
  },
  {
    id: 3,
    name: "پیکو اسپشیال",
    category: "پیتزای آمریکایی",
    desc: "ترکیب ویژه پیکو با مواد کامل و پنیر فراوان.",
    price: 385000,
    emoji: "🍕",
    tag: "ویژه پیکو"
  },
  {
    id: 4,
    name: "سبزیجات مدیترانه‌ای",
    category: "پیتزای ایتالیایی",
    desc: "سبزیجات، زیتون و پنیر موزارلا.",
    price: 285000,
    emoji: "🥗",
    tag: "بدون گوشت"
  },
  {
    id: 5,
    name: "سیب‌زمینی تنوری",
    category: "کنار غذا",
    desc: "ترد و طلایی؛ همراه سس دلخواه.",
    price: 95000,
    emoji: "🍟",
    tag: "کنار غذا"
  },
  {
    id: 6,
    name: "نوشابه",
    category: "نوشیدنی",
    desc: "نوشیدنی خنک کنار غذای موردعلاقه‌ات.",
    price: 35000,
    emoji: "🥤",
    tag: "خنک"
  }
];

const $ = id => document.getElementById(id);

const fa = number =>
  Number(number).toLocaleString("fa-IR");

const money = number =>
  fa(number) + " تومان";

function loadStored(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function cloneProducts() {
  return initialProducts.map(product => ({ ...product }));
}

let products = loadStored("picoProducts", null);

if (!Array.isArray(products)) {
  products = cloneProducts();
}

let cart = loadStored("picoCart", []);

if (!Array.isArray(cart)) {
  cart = [];
}

let activeCategory = "همه";
let toastTimer;

function save() {
  try {
    localStorage.setItem("picoCart", JSON.stringify(cart));
    localStorage.setItem("picoProducts", JSON.stringify(products));
    return true;
  } catch {
    toast("ذخیره اطلاعات در مرورگر انجام نشد.");
    return false;
  }
}

function renderProducts() {
  const grid = $("productGrid");

  const shown = activeCategory === "همه"
    ? products
    : products.filter(
        product => product.category === activeCategory
      );

  grid.innerHTML = shown.map(product => `
    <article class="product-card">
      <div class="food-visual">
        <span class="food-tag">${product.tag}</span>
        <span class="food-emoji">${product.emoji}</span>
      </div>

      <div class="product-info">
        <div class="product-meta">
          <h3>${product.name}</h3>
          <span class="price">${money(product.price)}</span>
        </div>

        <p>${product.desc}</p>

        <button class="add-button" data-add="${product.id}">
          + افزودن به سبد
        </button>
      </div>
    </article>
  `).join("");

  grid.querySelectorAll("[data-add]").forEach(button => {
    button.addEventListener("click", () => {
      addToCart(Number(button.dataset.add));
    });
  });
}

function renderCart() {
  const count = cart.reduce(
    (sum, item) => sum + item.qty,
    0
  );

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  $("cartCount").textContent = fa(count);
  $("cartTotal").textContent = money(total);
  $("checkoutTotal").textContent = money(total);

  $("cartItems").innerHTML = cart.length
    ? cart.map(item => `
        <div class="cart-line">
          <div>
            <b>${item.name}</b>
            <small>
              ${money(item.price)} × ${fa(item.qty)}
              = ${money(item.price * item.qty)}
            </small>
          </div>

          <div class="qty">
            <button data-dec="${item.id}" aria-label="کم کردن">−</button>
            <span>${fa(item.qty)}</span>
            <button data-inc="${item.id}" aria-label="زیاد کردن">+</button>
          </div>
        </div>
      `).join("")
    : '<p class="empty">سبدت هنوز خالیه 🍕</p>';

  $("cartItems").querySelectorAll("[data-dec]").forEach(button => {
    button.onclick = () =>
      changeQty(Number(button.dataset.dec), -1);
  });

  $("cartItems").querySelectorAll("[data-inc]").forEach(button => {
    button.onclick = () =>
      changeQty(Number(button.dataset.inc), 1);
  });

  save();
}

function addToCart(id) {
  const product = products.find(item => item.id === id);

  if (!product) return;

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  renderCart();
  toast("به سبد خرید اضافه شد.");
}

function changeQty(id, difference) {
  const item = cart.find(product => product.id === id);

  if (!item) return;

  item.qty += difference;

  if (item.qty <= 0) {
    cart = cart.filter(product => product.id !== id);
  }

  renderCart();
}

function showCart() {
  $("cartDrawer").classList.add("open");
  $("overlay").classList.add("show");
}

function hidePanels() {
  $("cartDrawer").classList.remove("open");
  $("overlay").classList.remove("show");
  $("checkoutModal").classList.remove("show");
  $("checkoutModal").hidden = true;
}

function toast(message) {
  const element = $("toast");

  element.textContent = message;
  element.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    element.classList.remove("show");
  }, 2600);
}

// فیلتر دسته‌بندی منو
$("filters").querySelectorAll("button").forEach(button => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;

    $("filters").querySelectorAll("button").forEach(item => {
      item.classList.toggle("active", item === button);
    });

    renderProducts();
  });
});

// باز و بسته کردن سبد خرید

function setCheckoutStep(step) {
  $("checkoutInfoStep").hidden = step !== 1;
  $("checkoutReviewStep").hidden = step !== 2;

  $("checkoutStepOne").classList.toggle("active", step === 1);
  $("checkoutStepTwo").classList.toggle("active", step === 2);
}

function updateDeliveryFields() {
  const isDelivery = $("checkoutDelivery").value === "ارسال";

  $("checkoutAddressField").hidden = !isDelivery;
  $("checkoutAddress").placeholder = isDelivery
    ? "نشانی کامل برای ارسال با پیک"
    : "برای تحویل حضوری لازم نیست";
}

function escapeCheckoutText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function renderCheckoutReview() {
  $("checkoutReviewItems").innerHTML = cart.map(item => `
    <div class="review-line">
      <span>${escapeCheckoutText(item.name)} × ${fa(item.qty)}</span>
      <b>${money(item.price * item.qty)}</b>
    </div>
  `).join("");

  const form = $("checkoutForm");
  const data = new FormData(form);
  const delivery = data.get("delivery");
  const address = String(data.get("address") || "").trim();
  const notes = String(data.get("notes") || "").trim();

  $("checkoutReviewCustomer").innerHTML = `
    <p>نام: ${escapeCheckoutText(data.get("customer"))}</p>
    <p>شماره تماس: ${escapeCheckoutText(data.get("phone"))}</p>
    <p>روش دریافت: ${escapeCheckoutText(
      delivery === "حضوری" ? "تحویل حضوری" : "ارسال با پیک"
    )}</p>
    ${delivery === "ارسال"
      ? `<p>نشانی: ${escapeCheckoutText(address)}</p>`
      : ""}
    ${notes
      ? `<p>توضیحات: ${escapeCheckoutText(notes)}</p>`
      : ""}
  `;

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  $("checkoutTotal").textContent = money(total);
}

// باز و بسته کردن سبد خرید
$("openCart").onclick = showCart;
$("closeCart").onclick = hidePanels;
$("overlay").onclick = hidePanels;

$("closeCheckout").onclick = hidePanels;

$("checkoutButton").onclick = () => {
  if (!cart.length) {
    toast("اول یک محصول به سبد خرید اضافه کن.");
    return;
  }

  hidePanels();
  $("checkoutModal").hidden = false;
  $("overlay").classList.add("show");

  setCheckoutStep(1);
  updateDeliveryFields();
};

$("backToCart").onclick = () => {
  hidePanels();
  showCart();
};

$("checkoutDelivery").addEventListener("change", updateDeliveryFields);

$("goToReview").onclick = () => {
  if (!cart.length) {
    toast("سبد خرید خالی است.");
    hidePanels();
    return;
  }

  const form = $("checkoutForm");
  const customer = form.elements.customer.value.trim();
  const phone = form.elements.phone.value.trim();
  const delivery = form.elements.delivery.value;
  const address = form.elements.address.value.trim();

  if (!customer) {
    toast("نام و نام خانوادگی را وارد کن.");
    form.elements.customer.focus();
    return;
  }

  if (!phone) {
    toast("شماره تماس را وارد کن.");
    form.elements.phone.focus();
    return;
  }

  if (delivery === "ارسال" && !address) {
    toast("برای ارسال سفارش، نشانی را وارد کن.");
    form.elements.address.focus();
    return;
  }

  renderCheckoutReview();
  setCheckoutStep(2);
};

$("backToInfo").onclick = () => {
  setCheckoutStep(1);
};

$("checkoutForm").addEventListener("submit", event => {
  event.preventDefault();

  if (!$("checkoutReviewStep").hidden === false) {
    return;
  }

  if (!cart.length) {
    toast("سبد خرید خالی است.");
    return;
  }

  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());

  data.customer = String(data.customer || "").trim();
  data.phone = String(data.phone || "").trim();
  data.address = String(data.address || "").trim();
  data.notes = String(data.notes || "").trim();

  if (!data.customer || !data.phone) {
    toast("نام و شماره تماس را وارد کن.");
    setCheckoutStep(1);
    return;
  }

  if (data.delivery === "ارسال" && !data.address) {
    toast("برای ارسال سفارش، نشانی را وارد کن.");
    setCheckoutStep(1);
    form.elements.address.focus();
    return;
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  const order = {
    orderNumber: "PICO-" + Date.now().toString().slice(-6),
    createdAt: new Date().toISOString(),
    customer: data.customer,
    phone: data.phone,
    delivery: data.delivery,
    address: data.address,
    notes: data.notes,
    items: cart.map(item => ({
      id: item.id,
      name: item.name,
      qty: item.qty,
      price: item.price
    })),
    total,
    status: "آزمایشی — پرداخت انجام نشده"
  };

  const orders = loadStored("picoDemoOrders", []);

  if (!Array.isArray(orders)) {
    toast("ذخیره سفارش امکان‌پذیر نیست.");
    return;
  }

  orders.push(order);

  try {
    localStorage.setItem("picoDemoOrders", JSON.stringify(orders));
  } catch {
    toast("سفارش در مرورگر ذخیره نشد.");
    return;
  }

  cart = [];
  renderCart();
  form.reset();
  updateDeliveryFields();
  setCheckoutStep(1);
  hidePanels();

  toast(
    "سفارش آزمایشی " + order.orderNumber +
    " ثبت شد؛ پرداخت واقعی فعال نیست."
  );
});

updateDeliveryFields();

// مدیریت آزمایشی قیمت‌ها
function populateAdmin() {
  $("adminProduct").innerHTML = products.map(product => `
    <option value="${product.id}">${product.name}</option>
  `).join("");

  updateAdminPrice();
}

function updateAdminPrice() {
  const product = products.find(
    item => item.id === Number($("adminProduct").value)
  );

  if (product) {
    $("adminPrice").value = product.price;
  }
}

$("adminToggle").onclick = () => {
  $("adminPanel").classList.toggle("show");
  populateAdmin();
};

$("closeAdmin").onclick = () => {
  $("adminPanel").classList.remove("show");
};

$("adminProduct").onchange = updateAdminPrice;

$("savePrice").onclick = () => {
  const product = products.find(
    item => item.id === Number($("adminProduct").value)
  );

  const price = Number($("adminPrice").value);

  if (!product || !Number.isFinite(price) || price < 0) {
    toast("قیمت معتبر وارد کن.");
    return;
  }

  const oldPrice = product.price;

  product.price = price;

  cart = cart.map(item =>
    item.id === product.id
      ? { ...item, price }
      : item
  );

  if (!save()) {
    product.price = oldPrice;
    return;
  }

  renderProducts();
  renderCart();
  populateAdmin();

  toast("قیمت در همین مرورگر ذخیره شد.");
};

$("resetMenu").onclick = () => {
  products = cloneProducts();
  cart = [];

  if (!save()) return;

  renderProducts();
  renderCart();
  populateAdmin();

  toast("منوی اولیه بازگردانده شد.");
};

// نمایش اولیه سایت
renderProducts();
renderCart();
