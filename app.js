/* ==========================================
   MILLIY TAOMLAR — VANILLA JAVASCRIPT
========================================== */

const CONFIG = {
  restaurantName: "MILLIY TAOMLAR",
  phone: "",
  address: "Andijon shahri, markaziy hudud, O‘zbekiston",
  telegram: "",
  instagram: "",
  currency: "so‘m"
};

// 58 TA MILLIY TAOM

const foodData = [
  ["Andijon palovi","osh",42000],
  ["Toshkent palovi","osh",45000],
  ["Samarqand palovi","osh",46000],
  ["Farg‘ona palovi","osh",43000],
  ["To‘y oshi","osh",55000],
  ["Behili palov","osh",48000],
  ["Moshkichiri","osh",32000],
  ["Shavla","osh",35000],

  ["Qozon kabob","meat",58000],
  ["Tandir go‘sht","meat",72000],
  ["Jiz","meat",62000],
  ["Kalla-poycha","meat",48000],
  ["Hasip","meat",38000],
  ["Norin","meat",39000],
  ["Qovurma lag‘mon","meat",42000],
  ["Dimlama","meat",40000],
  ["Basma","meat",41000],
  ["Qaynatma sho‘rva","meat",36000],

  ["Manti","dough",36000],
  ["Qovoqli manti","dough",31000],
  ["Go‘shtli chuchvara","dough",32000],
  ["Ko‘k chuchvara","dough",30000],
  ["Xonim","dough",29000],
  ["O‘zbekcha lag‘mon","dough",39000],
  ["Kesma lag‘mon","dough",37000],
  ["Ugra osh","dough",28000],
  ["Gumma","dough",9000],
  ["Go‘shtli somsa","dough",14000],
  ["Qovoqli somsa","dough",11000],
  ["Ko‘k somsa","dough",10000],
  ["Tandir somsa","dough",15000],
  ["Patir","dough",8000],

  ["Mastava","soup",29000],
  ["Moshxo‘rda","soup",28000],
  ["Mastava sho‘rva","soup",30000],
  ["Qiyma sho‘rva","soup",31000],
  ["Qovurma sho‘rva","soup",34000],
  ["Baliq sho‘rva","soup",38000],

  ["Achichuk","salad",15000],
  ["Suzma","salad",13000],
  ["Chakanda salat","salad",18000],
  ["Shakarob","salad",15000],
  ["Bahor salati","salad",19000],
  ["Turp salat","salad",14000],
  ["Baqlajon gazagi","salad",22000],

  ["Chak-chak","dessert",18000],
  ["Nisholda","dessert",20000],
  ["Sumalak","dessert",18000],
  ["Holvaytar","dessert",16000],
  ["Parvarda","dessert",12000],
  ["Navvot","dessert",10000],
  ["O‘zbek paxlavasi","dessert",22000],

  ["Ko‘k choy","drink",5000],
  ["Qora choy","drink",5000],
  ["Ayran","drink",9000],
  ["Qatiq","drink",8000],
  ["Kompot","drink",10000],
  ["Mevali sharbat","drink",16000]
];

// KATEGORIYALAR

const categoryNames = {
  osh: "Oshlar",
  meat: "Go‘shtli taomlar",
  dough: "Xamirli taomlar",
  soup: "Sho‘rvalar",
  salad: "Salatlar",
  dessert: "Shirinliklar",
  drink: "Ichimliklar"
};

// MAHSULOTLARNI SHAKLLANTIRISH

const FOODS = foodData.map((item, index) => ({
  id: index + 1,
  name: item[0],
  category: item[1],
  price: item[2],
  description: `${item[0]} — saralangan masalliqlar va an’anaviy retsept asosida tayyorlangan milliy taom.`,
  rating: Number((4.7 + (index % 4) * 0.1).toFixed(1)),
  popular: (index * 7 + 11) % 20,

  // Har bir mahsulot uchun alohida URL.
  // Internet mavjud bo‘lishi talab qilinadi.
  image: `https://loremflickr.com/720/520/uzbek-food?lock=${701 + index}`
}));

// TAKRORIY URL TEKSHIRUVI

const imageUrls = FOODS.map(food => food.image);

if (new Set(imageUrls).size !== imageUrls.length) {
  console.error("Takroriy rasm URL aniqlandi!");
} else {
  console.info("Barcha taom rasm URL manzillari noyob.");
}

// LOCAL STORAGE

const STORAGE = {
  cart: "milliy_cart",
  theme: "milliy_theme",
  favorites: "milliy_favorites",
  users: "milliy_users",
  currentUser: "milliy_current_user",
  orders: "milliy_orders"
};

function getStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error("Storage xatosi:", error);
    return fallback;
  }
}

function saveStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

let cart = getStorage(STORAGE.cart, []);
let favorites = getStorage(STORAGE.favorites, []);
let users = getStorage(STORAGE.users, []);
let orders = getStorage(STORAGE.orders, []);
let currentUser = getStorage(STORAGE.currentUser, null);

let activeCategory = "all";
let searchQuery = "";
let sortMode = "featured";
let authMode = "login";

// ELEMENTLAR

const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

const foodGrid = $("#foodGrid");
const cartDrawer = $("#cartDrawer");
const overlay = $("#overlay");
const cartItems = $("#cartItems");
const cartCount = $("#cartCount");
const cartTotal = $("#cartTotal");
const cartEmpty = $("#cartEmpty");
const cartFooter = $("#cartFooter");
const toastRegion = $("#toastRegion");

// PUL FORMATLASH

function formatPrice(price) {
  return new Intl.NumberFormat("uz-UZ").format(price) + " so‘m";
}

// BILDIRISHNOMA

function showToast(message, type = "success") {
  const toast = document.createElement("div");

  toast.className = `toast ${type}`;
  toast.textContent = message;

  toastRegion.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// ICONLARNI YANGILASH

function refreshIcons() {
  if (window.lucide) {
    lucide.createIcons();
  }
}

// TAOMLARNI CHIQARISH

function renderFoods() {
  let filtered = [...FOODS];

  if (activeCategory !== "all") {
    filtered = filtered.filter(
      food => food.category === activeCategory
    );
  }

  if (searchQuery.trim()) {
    const query = searchQuery.toLowerCase().trim();

    filtered = filtered.filter(food =>
      food.name.toLowerCase().includes(query) ||
      food.description.toLowerCase().includes(query) ||
      categoryNames[food.category].toLowerCase().includes(query)
    );
  }

  if (sortMode === "low") {
    filtered.sort((a, b) => a.price - b.price);
  }

  if (sortMode === "high") {
    filtered.sort((a, b) => b.price - a.price);
  }

  if (sortMode === "popular") {
    filtered.sort((a, b) => b.popular - a.popular);
  }

  $("#resultsCount").textContent =
    `${filtered.length} ta taom`;

  $("#emptyState").classList.toggle(
    "hidden",
    filtered.length !== 0
  );

  foodGrid.innerHTML = filtered.map(food => `
    <article class="food-card">

      <div class="food-image">
        <img
          src="${food.image}"
          alt="${food.name}"
          loading="lazy"
          onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"
        >

        <div class="image-fallback" style="display:none">
          ${food.name}
        </div>

        <span class="food-tag">
          ${categoryNames[food.category]}
        </span>

        <button
          class="favorite-btn ${favorites.includes(food.id) ? "active" : ""}"
          data-favorite="${food.id}"
          aria-label="Sevimlilarga qo‘shish"
        >
          <i data-lucide="heart"></i>
        </button>
      </div>

      <div class="food-info">

        <span class="food-category">
          ${categoryNames[food.category]}
        </span>

        <h3>${food.name}</h3>

        <p>${food.description}</p>

        <div class="food-rating">
          <span>★★★★★</span>
          <b>${food.rating}</b>
          <small>(${food.popular + 12})</small>
        </div>

        <div class="food-bottom">
          <span class="food-price">
            ${formatPrice(food.price)}
          </span>

          <div class="food-actions">

            <button
              class="mini-btn"
              data-detail="${food.id}"
              aria-label="Batafsil"
            >
              <i data-lucide="eye"></i>
            </button>

            <button
              class="mini-btn add"
              data-add="${food.id}"
              aria-label="Savatchaga qo‘shish"
            >
              <i data-lucide="plus"></i>
            </button>

          </div>
        </div>
      </div>
    </article>
  `).join("");

  refreshIcons();
}

// KATEGORIYA FILTERI

function setCategory(category) {
  activeCategory = category;

  $$(".category-pill").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.category === category
    );
  });

  renderFoods();
}

// SAVATCHAGA QO‘SHISH

function addToCart(id) {
  const food = FOODS.find(item => item.id === id);

  if (!food) return;

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      id: food.id,
      quantity: 1
    });
  }

  saveStorage(STORAGE.cart, cart);
  renderCart();

  showToast(`${food.name} savatchaga qo‘shildi`);
}

// SAVATCHA MA’LUMOTLARI

function getCartDetails() {
  return cart.map(item => {
    const food = FOODS.find(f => f.id === item.id);

    return food
      ? {...food, quantity: item.quantity}
      : null;
  }).filter(Boolean);
}

function getCartTotal() {
  return getCartDetails().reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
}

// SAVATCHANI CHIZISH

function renderCart() {
  const items = getCartDetails();

  const count = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  cartCount.textContent = count;

  $("#cartSubtitle").textContent = `(${count} ta)`;

  cartEmpty.classList.toggle("hidden", items.length > 0);
  cartFooter.classList.toggle("hidden", items.length === 0);

  cartItems.innerHTML = items.map(item => `
    <div class="cart-line">

      <img
        src="${item.image}"
        alt="${item.name}"
        onerror="this.style.opacity='.2'"
      >

      <div>
        <h4>${item.name}</h4>

        <small>${formatPrice(item.price)}</small>

        <strong>
          ${formatPrice(item.price * item.quantity)}
        </strong>

        <div class="qty-control">

          <button data-qty="${item.id}" data-change="-1">
            <i data-lucide="minus"></i>
          </button>

          <span>${item.quantity}</span>

          <button data-qty="${item.id}" data-change="1">
            <i data-lucide="plus"></i>
          </button>

        </div>
      </div>

      <button
        class="remove-item"
        data-remove="${item.id}"
        aria-label="O‘chirish"
      >
        <i data-lucide="trash-2"></i>
      </button>

    </div>
  `).join("");

  cartTotal.textContent = formatPrice(getCartTotal());

  refreshIcons();
}

// MAHSULOT SONINI O‘ZGARTIRISH

function changeQuantity(id, amount) {
  const item = cart.find(product => product.id === id);

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(product => product.id !== id);
  }

  saveStorage(STORAGE.cart, cart);
  renderCart();
}

// MAHSULOTNI O‘CHIRISH

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);

  saveStorage(STORAGE.cart, cart);
  renderCart();

  showToast("Mahsulot savatchadan o‘chirildi");
} 
// SAVATCHANI OCHISH

function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.add("active");
  document.body.classList.add("no-scroll");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("active");
  document.body.classList.remove("no-scroll");
}

// MODAL OCHISH

function openModal(id) {
  closeCart();

  const modal = document.getElementById(id);

  if (modal) {
    modal.classList.add("open");
    document.body.classList.add("no-scroll");
  }
}

// MODAL YOPISH

function closeModal(modal) {
  modal.classList.remove("open");

  if (!$(".modal.open") && !$(".drawer.open")) {
    document.body.classList.remove("no-scroll");
  }
}

// BUYURTMA XULOSASI

function renderCheckout() {
  const items = getCartDetails();

  $("#checkoutItems").innerHTML = items.map(item => `
    <div class="summary-row">
      <span>${item.name} × ${item.quantity}</span>
      <span>${formatPrice(item.price * item.quantity)}</span>
    </div>
  `).join("");

  $("#checkoutTotal").textContent = formatPrice(getCartTotal());
}

// BUYURTMA FORMASI

$("#checkoutForm").addEventListener("submit", function(event) {
  event.preventDefault();

  if (!this.reportValidity()) return;

  if (cart.length === 0) {
    showToast("Savatchangiz bo‘sh!", "error");
    return;
  }

  const formData = new FormData(this);

  const order = {
    id: "MT-" + Date.now(),
    fullname: formData.get("fullname").trim(),
    phone: formData.get("phone").trim(),
    address: formData.get("address").trim(),
    orderType: formData.get("orderType"),
    note: formData.get("note").trim(),
    products: getCartDetails(),
    total: getCartTotal(),
    date: new Date().toLocaleString("uz-UZ")
  };

  if (order.fullname.length < 3) {
    showToast("Ism familiyani to‘g‘ri kiriting", "error");
    return;
  }

  if (!/^[+0-9() -]{9,18}$/.test(order.phone)) {
    showToast("Telefon raqam noto‘g‘ri", "error");
    return;
  }

  if (order.address.length < 5) {
    showToast("Manzilni to‘liq kiriting", "error");
    return;
  }

  orders.unshift(order);

  saveStorage(STORAGE.orders, orders);

  cart = [];

  saveStorage(STORAGE.cart, cart);

  renderCart();

  closeModal($("#checkoutModal"));

  this.reset();

  showToast(
    `Buyurtmangiz qabul qilindi! ID: ${order.id}`
  );

  if (currentUser) {
    renderProfile();
  }
});

// TAOM BATAFSIL MA’LUMOTI

function showFoodDetail(id) {
  const food = FOODS.find(item => item.id === id);

  if (!food) return;

  $("#detailContent").innerHTML = `
    <div class="detail-layout">

      <img
        src="${food.image}"
        alt="${food.name}"
        onerror="this.style.opacity='.2'"
      >

      <div class="detail-copy">

        <span class="food-category">
          ${categoryNames[food.category]}
        </span>

        <h2>${food.name}</h2>

        <div class="food-rating">
          <span>★★★★★</span>
          <b>${food.rating}</b>
        </div>

        <p>${food.description}</p>

        <div class="detail-price">
          ${formatPrice(food.price)}
        </div>

        <button
          class="btn btn-gold btn-block"
          id="detailAdd"
        >
          Savatchaga qo‘shish
          <i data-lucide="shopping-bag"></i>
        </button>

      </div>
    </div>
  `;

  openModal("detailModal");

  $("#detailAdd").addEventListener("click", () => {
    addToCart(id);
    closeModal($("#detailModal"));
  });

  refreshIcons();
}

// SEVIMLI TAOMLAR

function toggleFavorite(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(item => item !== id);
    showToast("Sevimlilardan olib tashlandi");
  } else {
    favorites.push(id);
    showToast("Sevimlilarga qo‘shildi");
  }

  saveStorage(STORAGE.favorites, favorites);

  renderFoods();
}

// REGISTRATION VA LOGIN

function setAuthMode(mode) {
  authMode = mode;

  $$(".auth-tabs button").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.authTab === mode
    );
  });

  $("#registerFields").classList.toggle(
    "hidden",
    mode !== "register"
  );

  $("#authTitle").textContent =
    mode === "login"
      ? "Xush kelibsiz"
      : "Ro‘yxatdan o‘ting";

  $("#authSubmit").textContent =
    mode === "login" ? "Kirish" : "Ro‘yxatdan o‘tish";

  $("#authForm").reset();
}

// RO‘YXATDAN O‘TISH VA KIRISH

$("#authForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const form = new FormData(this);

  const phone = form.get("phone").trim();
  const password = form.get("password");

  if (!phone || !password) {
    showToast("Barcha kerakli maydonlarni to‘ldiring", "error");
    return;
  }

  if (authMode === "register") {
    const name = form.get("name").trim();
    const email = form.get("email").trim();
    const confirm = form.get("confirm");

    if (name.length < 2) {
      showToast("Ismingizni to‘g‘ri kiriting", "error");
      return;
    }

    if (password !== confirm) {
      showToast("Parollar bir xil emas!", "error");
      return;
    }

    if (users.some(user => user.phone === phone)) {
      showToast("Bu telefon raqam allaqachon ro‘yxatdan o‘tgan", "error");
      return;
    }

    const user = {
      id: Date.now(),
      name,
      email,
      phone,
      password
    };

    users.push(user);

    saveStorage(STORAGE.users, users);

    currentUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone
    };

    saveStorage(STORAGE.currentUser, currentUser);

    showToast("Muvaffaqiyatli ro‘yxatdan o‘tdingiz!");

  } else {
    const user = users.find(
      item => item.phone === phone &&
              item.password === password
    );

    if (!user) {
      showToast("Telefon raqam yoki parol noto‘g‘ri", "error");
      return;
    }

    currentUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone
    };

    saveStorage(STORAGE.currentUser, currentUser);

    showToast("Tizimga muvaffaqiyatli kirdingiz!");
  }

  renderProfile();
});

// PROFIL

function renderProfile() {
  const authForm = $("#authForm");
  const profileView = $("#profileView");
  const tabs = $(".auth-tabs");

  if (!currentUser) {
    authForm.classList.remove("hidden");
    profileView.classList.add("hidden");
    tabs.classList.remove("hidden");
    return;
  }

  authForm.classList.add("hidden");
  tabs.classList.add("hidden");
  profileView.classList.remove("hidden");

  const userOrders = orders.filter(
    order => order.phone === currentUser.phone
  );

  const favoriteFoods = FOODS.filter(
    food => favorites.includes(food.id)
  );

  profileView.innerHTML = `
    <div class="profile-header">
      <h3>Assalomu alaykum, ${currentUser.name}!</h3>
      <p>${currentUser.phone}</p>
      <p>${currentUser.email || ""}</p>
    </div>

    <div class="profile-orders">
      <h4>Buyurtmalar tarixi</h4>

      ${
        userOrders.length
          ? userOrders.map(order => `
            <div class="profile-order">
              <span>${order.id}</span>
              <b>${formatPrice(order.total)}</b>
            </div>
          `).join("")
          : "<p>Hozircha buyurtmalar mavjud emas.</p>"
      }
    </div>

    <div class="profile-orders">
      <h4>Sevimli taomlar (${favoriteFoods.length})</h4>
      <p>
        ${
          favoriteFoods.length
            ? favoriteFoods.map(food => food.name).join(", ")
            : "Sevimli taomlar yo‘q."
        }
      </p>
    </div>

    <button class="btn btn-dark btn-block" id="logoutButton">
      Tizimdan chiqish
      <i data-lucide="log-out"></i>
    </button>
  `;

  $("#logoutButton").addEventListener("click", logout);

  refreshIcons();
}

// LOGOUT

function logout() {
  currentUser = null;

  localStorage.removeItem(STORAGE.currentUser);

  renderProfile();

  showToast("Tizimdan chiqdingiz");
}

// GALEREYA LIGHTBOX

function openLightbox(src, caption) {
  $("#lightboxImage").src = src;
  $("#lightboxCaption").textContent = caption;

  $("#lightbox").classList.add("open");

  document.body.classList.add("no-scroll");
}

function closeLightbox() {
  $("#lightbox").classList.remove("open");

  document.body.classList.remove("no-scroll");
}

// DARK / LIGHT MODE

function applyTheme(theme) {
  document.body.classList.toggle(
    "dark",
    theme === "dark"
  );

  const icon = $("#themeToggle");

  icon.innerHTML = theme === "dark"
    ? '<i data-lucide="sun"></i>'
    : '<i data-lucide="moon"></i>';

  refreshIcons();

  localStorage.setItem(STORAGE.theme, theme);
}

const savedTheme =
  localStorage.getItem(STORAGE.theme) || "light";

applyTheme(savedTheme);

// QIDIRUV

function openSearch() {
  $("#searchPanel").classList.add("open");
  $("#menuSearch").focus();

  document.querySelector("#menu").scrollIntoView({
    behavior: "smooth"
  });
}

function closeSearch() {
  $("#searchPanel").classList.remove("open");
  $("#menuSearch").value = "";
  searchQuery = "";

  renderFoods();
}

// SCROLL ANIMATION

function setupScrollReveal() {
  const sections = $$(
    ".section-heading, .about-visual, .about-copy, .chef-card, .gallery-item, .contact-info"
  );

  sections.forEach(element => {
    element.classList.add("reveal");
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12
    });

    sections.forEach(element => observer.observe(element));
  } else {
    sections.forEach(element => {
      element.classList.add("visible");
    });
  }
}
// BARCHA TUGMALAR VA HODISALAR

document.addEventListener("click", function(event) {

  // Savatchaga qo‘shish
  const addButton = event.target.closest("[data-add]");

  if (addButton) {
    addToCart(Number(addButton.dataset.add));
  }

  // Taom batafsil
  const detailButton = event.target.closest("[data-detail]");

  if (detailButton) {
    showFoodDetail(Number(detailButton.dataset.detail));
  }

  // Sevimlilar
  const favoriteButton = event.target.closest("[data-favorite]");

  if (favoriteButton) {
    toggleFavorite(Number(favoriteButton.dataset.favorite));
  }

  // Mahsulot sonini o‘zgartirish
  const quantityButton = event.target.closest("[data-qty]");

  if (quantityButton) {
    changeQuantity(
      Number(quantityButton.dataset.qty),
      Number(quantityButton.dataset.change)
    );
  }

  // Mahsulotni o‘chirish
  const removeButton = event.target.closest("[data-remove]");

  if (removeButton) {
    removeFromCart(Number(removeButton.dataset.remove));
  }

  // Kategoriya kartochkalari
  const jumpCategory = event.target.closest("[data-jump-category]");

  if (jumpCategory) {
    setCategory(jumpCategory.dataset.jumpCategory);
  }

  // Footer kategoriyalari
  const footerCategory = event.target.closest("[data-footer-category]");

  if (footerCategory) {
    setCategory(footerCategory.dataset.footerCategory);
  }

  // Modal oynalarni yopish
  const closeButton = event.target.closest("[data-close-modal]");

  if (closeButton) {
    const modal = closeButton.closest(".modal");

    if (modal) closeModal(modal);
  }
});

// KATEGORIYA TUGMALARI

$("#categoryFilters").addEventListener("click", function(event) {
  const button = event.target.closest("[data-category]");

  if (!button) return;

  setCategory(button.dataset.category);
});

// QIDIRUV TIZIMI

$("#menuSearch").addEventListener("input", function() {
  searchQuery = this.value;
  renderFoods();
});

// QIDIRUVNI OCHISH

$("#searchOpen").addEventListener("click", openSearch);

// QIDIRUVNI YOPISH

$("#searchClose").addEventListener("click", closeSearch);

// QIDIRUVNI TOZALASH

$("#resetSearch").addEventListener("click", function() {
  searchQuery = "";
  activeCategory = "all";
  sortMode = "featured";

  $("#menuSearch").value = "";
  $("#sortSelect").value = "featured";

  setCategory("all");

  renderFoods();
});

// SARALASH

$("#sortSelect").addEventListener("change", function() {
  sortMode = this.value;
  renderFoods();
});

// SAVATCHANI OCHISH

$("#cartOpen").addEventListener("click", openCart);

// SAVATCHANI YOPISH

$$(".close-overlay").forEach(button => {
  button.addEventListener("click", closeCart);
});

overlay.addEventListener("click", closeCart);

// MENYUGA QAYTISH

$("#continueShopping").addEventListener("click", function() {
  closeCart();

  $("#menu").scrollIntoView({
    behavior: "smooth"
  });
});

// CHECKOUT OCHISH

$("#checkoutOpen").addEventListener("click", function() {
  if (cart.length === 0) {
    showToast("Savatchangiz bo‘sh!", "error");
    return;
  }

  renderCheckout();
  openModal("checkoutModal");
});

// HERO BUYURTMA

$("#heroOrder").addEventListener("click", function() {
  if (cart.length > 0) {
    renderCheckout();
    openModal("checkoutModal");
  } else {
    $("#menu").scrollIntoView({
      behavior: "smooth"
    });

    showToast("Avval menyudan taom tanlang");
  }
});

// PROFIL OYNASI

$("#profileOpen").addEventListener("click", function() {
  openModal("authModal");
  renderProfile();
});

// AUTH TABLARI

$$("[data-auth-tab]").forEach(button => {
  button.addEventListener("click", () => {
    setAuthMode(button.dataset.authTab);
  });
});

// DARK MODE

$("#themeToggle").addEventListener("click", function() {
  const isDark = document.body.classList.contains("dark");

  applyTheme(isDark ? "light" : "dark");
});

// MOBIL HAMBURGER MENU

$("#menuToggle").addEventListener("click", function() {
  const nav = $("#navLinks");

  nav.classList.toggle("open");

  const opened = nav.classList.contains("open");

  this.setAttribute("aria-expanded", opened);

  this.innerHTML = opened
    ? '<i data-lucide="x"></i>'
    : '<i data-lucide="menu"></i>';

  refreshIcons();
});

// MOBIL MENYUDAGI LINKLAR

$$(".nav-links a").forEach(link => {
  link.addEventListener("click", function() {
    $("#navLinks").classList.remove("open");

    $("#menuToggle").setAttribute(
      "aria-expanded",
      "false"
    );

    $("#menuToggle").innerHTML =
      '<i data-lucide="menu"></i>';

    refreshIcons();
  });
});

// GALEREYA

$$(".gallery-item").forEach(button => {
  button.addEventListener("click", function() {
    const image = this.dataset.full;

    const caption =
      this.querySelector("span").textContent.trim();

    openLightbox(image, caption);
  });
});

// LIGHTBOX YOPISH

$(".lightbox-close").addEventListener(
  "click",
  closeLightbox
);

$("#lightbox").addEventListener("click", function(event) {
  if (event.target === this) {
    closeLightbox();
  }
});

// ESCAPE TUGMASI

document.addEventListener("keydown", function(event) {
  if (event.key === "Escape") {
    closeCart();

    $$(".modal.open").forEach(modal => {
      closeModal(modal);
    });

    closeLightbox();
  }
});

// ALOQA FORMASI

$("#contactForm").addEventListener("submit", function(event) {
  event.preventDefault();

  if (!this.reportValidity()) return;

  const formData = new FormData(this);

  const name = formData.get("name").trim();
  const phone = formData.get("phone").trim();
  const message = formData.get("message").trim();

  if (!name || !phone || !message) {
    showToast("Barcha maydonlarni to‘ldiring", "error");
    return;
  }

  showToast("Xabaringiz demo rejimida qabul qilindi!");

  this.reset();
});

// TASHQI SOCIAL LINKLAR

function setupSocialLinks() {
  const links = {
    ".social-placeholder[aria-label='Telegram']":
      CONFIG.telegram,

    ".social-placeholder[aria-label='Instagram']":
      CONFIG.instagram
  };

  Object.entries(links).forEach(([selector, url]) => {
    $$(selector).forEach(link => {
      if (url) {
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.classList.remove("social-placeholder");
      } else {
        link.addEventListener("click", function(event) {
          event.preventDefault();

          showToast(
            "Ijtimoiy tarmoq havolasi hali kiritilmagan",
            "error"
          );
        });
      }
    });
  });
}

// YILNI AVTOMATIK CHIQARISH

$("#year").textContent = new Date().getFullYear();

// BOSHLANG‘ICH SOZLAMALAR

function initWebsite() {
  renderFoods();
  renderCart();
  setupScrollReveal();
  setupSocialLinks();
  refreshIcons();

  console.log(
    "MILLIY TAOMLAR sayti muvaffaqiyatli ishga tushdi!"
  );

  console.log(
    "Jami taomlar:",
    FOODS.length
  );
}

initWebsite();