const products = [
  {
    id: 1,
    name: "iPhone 14",
    price: 79999,
    img: "https://m.media-amazon.com/images/I/61bK6PMOC3L._SL1500_.jpg"
  },
  {
    id: 2,
    name: "Samsung Galaxy S23",
    price: 69999,
    img: "https://m.media-amazon.com/images/I/61VfL-aiToL._SL1500_.jpg"
  },
  {
    id: 3,
    name: "Sony Headphones",
    price: 9999,
    img: "https://m.media-amazon.com/images/I/61D4Z3yKPAL._SL1500_.jpg"
  },
  {
    id: 4,
    name: "Apple Watch",
    price: 39999,
    img: "https://m.media-amazon.com/images/I/71fwbMm1NBL._SL1500_.jpg"
  },
  {
    id: 5,
    name: "Dell Laptop",
    price: 55999,
    img: "https://m.media-amazon.com/images/I/71TPda7cwUL._SL1500_.jpg"
  },
{
  id: 6,
  name: "Bluetooth Speaker",
  price: 2999,
  img: "https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcS9rpdTnERxMYpipq5UZB3niH8_mUyRw6sMYnCayq6tDot3YqfLM3naWJpXp7oD_P6xxjugvC3OWwVreGHiCYIOFyw3SIkAFgsHoGXQ7TwaaTCF9oApINhceLIvgEbCmMz6E_Z3Bg&usqp=CAc"
}
];

/* AUTH */
let isLogin = true;

function toggleForm(){
  isLogin = !isLogin;
  formTitle.innerText = isLogin ? "Login" : "Signup";
  mainBtn.innerText = isLogin ? "Login" : "Signup";
}

function togglePassword(){
  password.type = password.type === "password" ? "text" : "password";
}

function toggleWishlist(id){
  let list = JSON.parse(localStorage.getItem("wishlist")) || [];

  if(list.includes(id)){
    list = list.filter(i => i !== id);
  } else {
    list.push(id);
  }

  localStorage.setItem("wishlist", JSON.stringify(list));
  loadProducts(); // refresh UI
}

function handleAuth(){
  const u = username.value.trim();
  const p = password.value.trim();

  if(!u || p.length < 4){
    userError.innerText = "Invalid input";
    return;
  }

  let saved = JSON.parse(localStorage.getItem("user"));

  if(isLogin){
    if(!saved || u!==saved.username || p!==saved.password){
      passError.innerText = "Invalid credentials";
      return;
    }
    localStorage.setItem("loggedIn","true");
    window.location="index.html";
  } else {
    localStorage.setItem("user",JSON.stringify({username:u,password:p}));
    toggleForm();
  }
}

function checkLogin(){
  if(localStorage.getItem("loggedIn") !== "true"){
    window.location = "login.html";
  }
}

function logout(){
  localStorage.removeItem("loggedIn");
  window.location="login.html";
}

/* PRODUCTS */
function renderProducts(list){
  const container = document.getElementById("products");

 container.innerHTML = list.map(p => `
  <div class="card">

    <div class="badge">-20%</div>

    <img src="${p.img}">

    <h3 onclick="openProduct(${p.id})" style="cursor:pointer">
      ${p.name}
    </h3>

    <div class="rating">⭐⭐⭐⭐☆ (120)</div>

    <p class="price">₹${p.price}</p>

    <!-- ✅ ADD THIS HERE -->
    <button onclick="toggleWishlist(${p.id})">
      ${isInWishlist(p.id) ? "❤️" : "🤍"}
    </button>

    <button onclick="addToCart(${p.id})">Add to Cart 🛒</button>

  </div>
`).join("");
}

function openProduct(id){
  localStorage.setItem("selectedProduct", id);
  window.location = "product.html";
}

function loadProducts(){
  renderProducts(products);
}

/* SEARCH */
function searchProducts(q){
  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(q.toLowerCase())
  );
  renderProducts(filtered);
}

/* FILTER */
function filterPrice(val){
  let filtered = val
    ? products.filter(p => p.price <= val)
    : products;

  renderProducts(filtered);
}

/* CART */
function addToCart(id){
  let cart = JSON.parse(localStorage.getItem("cart"))||[];
  let item = cart.find(p=>p.id===id);

  item ? item.qty++ : cart.push({...products.find(p=>p.id===id),qty:1});

  localStorage.setItem("cart",JSON.stringify(cart));
  updateCartCount();

  document.getElementById("cartCount").classList.add("bounce");
  setTimeout(()=>{
    document.getElementById("cartCount").classList.remove("bounce");
  },300);
  // 🛒 FLY EFFECT
let img = event.target.closest(".card").querySelector("img");
let clone = img.cloneNode(true);

clone.style.position = "absolute";
clone.style.top = img.getBoundingClientRect().top + "px";
clone.style.left = img.getBoundingClientRect().left + "px";
clone.style.width = "100px";
clone.style.transition = "1s";
clone.style.zIndex = "999";

document.body.appendChild(clone);

let cartPos = document.getElementById("cartCount").getBoundingClientRect();
setTimeout(()=>{
 clone.style.top = cartPos.top + "px";
clone.style.left = cartPos.left + "px";
  clone.style.width = "20px";
  clone.style.opacity = "0";
},50);

setTimeout(()=>clone.remove(),1000);

  showToast("Added to cart 🛒");
}

function loadCart(){
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const container = document.getElementById("cartContainer");

  const subtotalEl = document.getElementById("subtotal");
  const discountEl = document.getElementById("discount");
  const taxEl = document.getElementById("tax");
  const totalEl = document.getElementById("total");

  if(cart.length === 0){
    container.innerHTML = "<h2>Your cart is empty 🛒</h2>";
    subtotalEl.innerText = 0;
    discountEl.innerText = 0;
    taxEl.innerText = 0;
    totalEl.innerText = 0;
    return;
  }

  let subtotal = 0;

  container.innerHTML = cart.map((item, i) => {
    let itemTotal = item.price * item.qty;
    subtotal += itemTotal;

    return `
      <div class="cart-item">
        <img src="${item.img}">

        <div style="flex:1">
          <h3>${item.name}</h3>
          <p>₹${item.price}</p>
          <p>Subtotal: ₹${itemTotal}</p>
        </div>

        <div>
          <button onclick="changeQty(${i},-1)">−</button>
          ${item.qty}
          <button onclick="changeQty(${i},1)">+</button>
        </div>

        <button class="remove-btn" onclick="removeItem(${i})">❌</button>
      </div>
    `;
  }).join("");

  // 💰 CALCULATIONS
  let discount = Math.floor(subtotal * 0.1); // 10% discount
  let tax = Math.floor((subtotal - discount) * 0.05); // 5% tax
  let total = subtotal - discount - extraDiscount + tax;

  subtotalEl.innerText = subtotal;
  discountEl.innerText = discount;
  taxEl.innerText = tax;
  totalEl.innerText = total;
}
function goToCheckout(){
  window.location = "checkout.html";
}

function changeQty(i,c){
  let cart=JSON.parse(localStorage.getItem("cart"));
  cart[i].qty+=c;
  if(cart[i].qty<=0) cart.splice(i,1);
  localStorage.setItem("cart",JSON.stringify(cart));
  loadCart();
}
function updateCard(){
  let cardInput = document.getElementById("card");
  let value = cardInput.value.replace(/\D/g, "");

  // 🔢 AUTO SPACING
  value = value.match(/.{1,4}/g)?.join(" ") || "";
  cardInput.value = value;

  document.getElementById("cardNum").innerText =
    value || "**** **** **** ****";

  document.getElementById("cardName").innerText =
    document.getElementById("name").value || "Your Name";

  // 💳 CARD TYPE DETECTION
  let type = "💳 Card";

  if(value.startsWith("4")){
    type = "💳 Visa";
  } else if(value.startsWith("5")){
    type = "💳 MasterCard";
  }

  document.getElementById("cardType").innerText = type;
}

function updateCartCount(){
  let cart=JSON.parse(localStorage.getItem("cart"))||[];
  cartCount.innerText = cart.reduce((s,i)=>s+i.qty,0);
}
function buyNow(){
  let id = localStorage.getItem("selectedProduct");
  let product = products.find(p => p.id == id);

  localStorage.setItem("buyNow", JSON.stringify(product));
  window.location = "checkout.html";
}

function removeItem(i){
  let cart = JSON.parse(localStorage.getItem("cart"));
  cart.splice(i,1);
  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}

/* ORDER */
function placeOrder(){
  let cart=JSON.parse(localStorage.getItem("cart"))||[];
  let orders=JSON.parse(localStorage.getItem("orders"))||[];
  orders.push(cart);
  localStorage.setItem("orders",JSON.stringify(orders));
  localStorage.removeItem("cart");

  window.location = "success.html";
}

/* ORDERS */
function loadOrders(){
  let orders = JSON.parse(localStorage.getItem("orders")) || [];
  const container = document.getElementById("orders");

  if(orders.length === 0){
    container.innerHTML = "<h2>No orders yet 📦</h2>";
    return;
  }

  container.innerHTML = orders.map((order,i)=>`
    <div class="order-card">
      <h3>Order #${i+1}</h3>
      <ul>
        ${order.map(item=>`<li>${item.name} x${item.qty}</li>`).join("")}
      </ul>
    </div>
  `).join("");
}

/* TOAST */
function showToast(msg){
  toast.innerText=msg;
  toast.classList.add("show");
  setTimeout(()=>toast.classList.remove("show"),2000);
}

function loadCheckout(){
  const data = JSON.parse(localStorage.getItem("buyNow"));

  if(!data) return;

  document.getElementById("checkoutProduct").innerHTML = `
    <img src="${data.img}">
    <h3>${data.name}</h3>
    <p>₹${data.price}</p>
  `;
}
function isInWishlist(id){
  let list = JSON.parse(localStorage.getItem("wishlist")) || [];
  return list.includes(id);
}
let extraDiscount = 0;

function applyCoupon(){
  const code = document.getElementById("coupon").value;

  if(code === "DISCOUNT10"){
    extraDiscount = 100;
    document.getElementById("couponMsg").innerText = "Coupon Applied 🎉";
  } else {
    extraDiscount = 0;
    document.getElementById("couponMsg").innerText = "Invalid Coupon ❌";
  }

  loadCart();
}

function downloadInvoice(){
  let orders = JSON.parse(localStorage.getItem("orders")) || [];
  let lastOrder = orders[orders.length - 1];

  let text = "INVOICE\n\n";

  lastOrder.forEach(item => {
    text += `${item.name} x${item.qty} = ₹${item.price * item.qty}\n`;
  });

  let blob = new Blob([text], {type: "text/plain"});
  let link = document.createElement("a");

  link.href = URL.createObjectURL(blob);
  link.download = "invoice.txt";
  link.click();
}

function validatePayment(){
  const name = document.getElementById("name").value;
  const card = document.getElementById("card").value.replace(/\s/g,"");

  if(!name || card.length < 12){
    showToast("Invalid payment details ❌");
    return;
  }

  // ⏳ SHOW LOADER
  document.getElementById("loader").style.display = "block";

  setTimeout(()=>{
    placeOrder();
  },1500);
}
// 📦 SHOW LAST ORDER
function showOrderDetails(){
  let orders = JSON.parse(localStorage.getItem("orders")) || [];
  let last = orders[orders.length - 1];

  if(!last) return;

  document.getElementById("orderDetails").innerHTML = `
    <h3>Your Items:</h3>
    ${last.map(i => `<p>${i.name} x${i.qty}</p>`).join("")}
  `;
}
function startConfetti(){
  const canvas = document.getElementById("confetti");
  const ctx = canvas.getContext("2d");

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  let pieces = [];

  for(let i=0;i<150;i++){
    pieces.push({
      x: canvas.width/2,
      y: canvas.height/2,
      size: Math.random()*6+2,
      speedX: (Math.random()-0.5)*10,
      speedY: (Math.random()-0.5)*10,
      gravity: 0.3
    });
  }

  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);

    pieces.forEach(p=>{
      ctx.fillStyle = `hsl(${Math.random()*360},100%,50%)`;
      ctx.fillRect(p.x,p.y,p.size,p.size);

      p.x += p.speedX;
      p.y += p.speedY;
      p.speedY += p.gravity;
    });

    requestAnimationFrame(draw);
  }

  draw();

  // ⛔ STOP AFTER 2s
  setTimeout(()=>{
    ctx.clearRect(0,0,canvas.width,canvas.height);
  },2000);
}
function playSuccessSound(){
  document.getElementById("successSound").play();
}
