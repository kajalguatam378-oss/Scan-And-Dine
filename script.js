const menuItems = [
  { id: 1, name: "Garden Fresh Salad", category: "Starters", price: 149, description: "Fresh greens, cucumber, tomato and a light house dressing.", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80" },
  { id: 2, name: "Paneer Tikka", category: "Starters", price: 219, description: "A much-loved classic with a deliciously smoky flavour.", image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=700&q=80" },
  { id: 3, name: "Creamy White Pasta", category: "Main Course", price: 249, description: "Comforting pasta tossed in a creamy, herby sauce.", image: "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=700&q=80" },
  { id: 4, name: "Veg Thali", category: "Main Course", price: 199, description: "A satisfying Indian meal with a variety of favourites.", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=80" },
  { id: 5, name: "Margherita Pizza", category: "Pizza", price: 229, description: "Classic tomato, mozzarella and fragrant basil.", image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=700&q=80" },
  { id: 6, name: "Farmhouse Pizza", category: "Pizza", price: 289, description: "A colourful mix of vegetables and melted cheese.", image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=700&q=80" },
  { id: 7, name: "Fresh Lime Soda", category: "Drinks", price: 79, description: "A refreshing citrus cooler, sweet or salted.", image: "https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?auto=format&fit=crop&w=700&q=80" },
  { id: 8, name: "Cold Coffee", category: "Drinks", price: 119, description: "Chilled coffee blended until smooth and creamy.", image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80" }
];

const cart = new Map();
const foodGrid = document.getElementById("food-grid");
const cartItems = document.getElementById("cart-items");
const formatter = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function renderMenu(category = "All") {
  const visibleItems = category === "All"
    ? menuItems
    : menuItems.filter((item) => item.category === category);

  foodGrid.innerHTML = visibleItems.map((item) => `
    <article class="food-card">
      <img class="food-photo" src="${item.image}" alt="${item.name}" loading="lazy">
      <div class="food-info">
        <p class="food-category">${item.category}</p>
        <div class="food-title-row">
          <h3>${item.name}</h3>
          <span class="food-price">${formatter.format(item.price)}</span>
        </div>
        <p class="food-description">${item.description}</p>
        <button class="add-button" type="button" data-add="${item.id}">＋ Add to order</button>
      </div>
    </article>
  `).join("");
}

function renderCart() {
  const entries = Array.from(cart.entries());
  const itemCount = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const subtotal = entries.reduce((sum, [id, quantity]) => {
    const item = menuItems.find((menuItem) => menuItem.id === id);
    return sum + item.price * quantity;
  }, 0);
  const taxes = Math.round(subtotal * 0.05);
  const total = subtotal + taxes;

  document.getElementById("header-cart-count").textContent = itemCount;
  document.getElementById("order-count").textContent = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  document.getElementById("subtotal").textContent = formatter.format(subtotal);
  document.getElementById("taxes").textContent = formatter.format(taxes);
  document.getElementById("total").textContent = formatter.format(total);
  document.getElementById("place-order-button").disabled = itemCount === 0;

  if (entries.length === 0) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        <span>♡</span><h3>Your cart is waiting</h3>
        <p>Add something tasty from our menu.</p><a href="#menu">Browse menu →</a>
      </div>`;
    return;
  }

  cartItems.innerHTML = entries.map(([id, quantity]) => {
    const item = menuItems.find((menuItem) => menuItem.id === id);
    return `
      <article class="cart-item">
        <img src="${item.image}" alt="">
        <div><h3>${item.name}</h3><span class="cart-item-price">${formatter.format(item.price)} each</span></div>
        <div class="quantity-control" aria-label="Quantity for ${item.name}">
          <button type="button" data-decrease="${id}" aria-label="Remove one ${item.name}">−</button>
          <span>${quantity}</span>
          <button type="button" data-increase="${id}" aria-label="Add one ${item.name}">+</button>
        </div>
      </article>`;
  }).join("");
}

foodGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const id = Number(button.dataset.add);
  cart.set(id, (cart.get(id) || 0) + 1);
  renderCart();
  button.textContent = "✓ Added";
  window.setTimeout(() => { button.textContent = "＋ Add to order"; }, 900);
});

cartItems.addEventListener("click", (event) => {
  const increaseButton = event.target.closest("[data-increase]");
  const decreaseButton = event.target.closest("[data-decrease]");

  if (increaseButton) {
    const id = Number(increaseButton.dataset.increase);
    cart.set(id, (cart.get(id) || 0) + 1);
  }

  if (decreaseButton) {
    const id = Number(decreaseButton.dataset.decrease);
    const nextQuantity = (cart.get(id) || 0) - 1;
    if (nextQuantity <= 0) cart.delete(id);
    else cart.set(id, nextQuantity);
  }

  renderCart();
});

document.getElementById("category-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  document.querySelectorAll(".category-button").forEach((categoryButton) => {
    categoryButton.classList.toggle("active", categoryButton === button);
  });
  renderMenu(button.dataset.category);
});

document.getElementById("place-order-button").addEventListener("click", () => {
  const message = document.getElementById("order-message");
  message.textContent = "Your cart is ready! Connect the Flask backend to submit this order to the restaurant.";
});

document.getElementById("year").textContent = new Date().getFullYear();
renderMenu();
renderCart();