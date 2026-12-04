let cart = [];
let orders = [];
let editingOrder = null;

const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");

const checkoutForm = document.getElementById("checkout-form");
const checkoutButton = document.getElementById("checkout-button");

const ordersList = document.getElementById("orders-list");


function displayCart() {

    cartItems.innerHTML = "";

    let total = 0;
    let quantity = 0;

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <tr>
                <td colspan="5">Your cart is empty.</td>
            </tr>
        `;

    }

    cart.forEach(function(item, index) {

        let subtotal = item.price * item.quantity;

        total = total + subtotal;
        quantity = quantity + item.quantity;

        cartItems.innerHTML += `
            <tr>
                <td>${item.name}</td>
                <td>₱${item.price.toFixed(2)}</td>

                <td>
                    <button onclick="decreaseQuantity(${index})">-</button>

                    ${item.quantity}

                    <button onclick="increaseQuantity(${index})">+</button>
                </td>

                <td>₱${subtotal.toFixed(2)}</td>

                <td>
                    <button onclick="removeItem(${index})">
                        Remove
                    </button>
                </td>
            </tr>
        `;

    });

    cartCount.textContent = quantity;
    cartTotal.textContent = total.toFixed(2);

}


const addButtons = document.querySelectorAll(".add-to-cart");

addButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const id = button.dataset.id;
        const name = button.dataset.name;
        const price = Number(button.dataset.price);

        let found = false;

        cart.forEach(function(item) {

            if (item.id === id) {

                item.quantity++;
                found = true;

            }

        });

        if (found === false) {

            cart.push({
                id: id,
                name: name,
                price: price,
                quantity: 1
            });

        }

        displayCart();

        alert(name + " added to cart!");

    });

});

function increaseQuantity(index) {

    cart[index].quantity++;

    displayCart();

}


function decreaseQuantity(index) {

    cart[index].quantity--;

    if (cart[index].quantity === 0) {

        cart.splice(index, 1);

    }

    displayCart();

}


function removeItem(index) {

    cart.splice(index, 1);

    displayCart();

}


const categoryButtons = document.querySelectorAll(".category-button");
const foodCards = document.querySelectorAll(".food-card");

categoryButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const category = button.dataset.category;

        categoryButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        foodCards.forEach(function(food) {

            if (category === "All" ||
                food.dataset.category === category) {

                food.style.display = "block";

            } else {

                food.style.display = "none";

            }

        });

    });

});

checkoutButton.addEventListener("click", function() {

    if (cart.length === 0) {

        alert("Your cart is empty!");

    } else {

        document.getElementById("checkout").scrollIntoView({
            behavior: "smooth"
        });

    }

});


checkoutForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (cart.length === 0) {

        alert("Please add food to your cart!");

        return;

    }

    const name = document.getElementById("customer-name").value.trim();
    const phone = document.getElementById("customer-phone").value.trim();
    const address = document.getElementById("customer-address").value.trim();
    const payment = document.getElementById("payment-method").value;

    if (name === "" || phone === "" ||
        address === "" || payment === "") {

        alert("Please fill in all fields!");

        return;

    }

    let total = 0;

    cart.forEach(function(item) {

        total = total + (item.price * item.quantity);

    });


    const order = {

        id: Date.now(),

        orderNumber: "QB-" + Date.now(),

        customerName: name,

        customerPhone: phone,

        customerAddress: address,

        paymentMethod: payment,

        items: cart.map(function(item) {
            return {
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity
            };
        }),

        total: total,

        date: new Date().toLocaleString(),

        status: "Pending"

    };


    if (editingOrder === null) {

        orders.push(order);

        alert("Order placed successfully!");

    } else {

        let index = orders.findIndex(function(item) {
            return item.id === editingOrder;
        });

        if (index !== -1) {

            order.id = editingOrder;
            orders[index] = order;

        }

        editingOrder = null;

        alert("Order updated successfully!");

    }

    cart = [];

    displayCart();

    displayOrders();

    showConfirmation(order);

    checkoutForm.reset();

    document.getElementById("confirmation").scrollIntoView({
        behavior: "smooth"
    });

});

function showConfirmation(order) {

    const confirmation = document.getElementById("confirmation-details");

    confirmation.innerHTML = `

        <h3>Order Successful!</h3>

        <p>Thank you for ordering with QuickBite!</p>

        <p><strong>Order Number:</strong> ${order.orderNumber}</p>

        <p><strong>Customer:</strong> ${order.customerName}</p>

        <p><strong>Phone:</strong> ${order.customerPhone}</p>

        <p><strong>Address:</strong> ${order.customerAddress}</p>

        <p><strong>Payment:</strong> ${order.paymentMethod}</p>

        <p><strong>Total:</strong> ₱${order.total.toFixed(2)}</p>

        <p><strong>Status:</strong> ${order.status}</p>

    `;

}


function displayOrders() {

    ordersList.innerHTML = "";

    orders.forEach(function(order, index) {

        ordersList.innerHTML += `

            <div class="order-card">

                <h3>Order #${order.orderNumber}</h3>

                <p>Customer: ${order.customerName}</p>

                <p>Phone: ${order.customerPhone}</p>

                <p>Address: ${order.customerAddress}</p>

                <p>Payment: ${order.paymentMethod}</p>

                <p>Date: ${order.date}</p>

                <p>Food Items:</p>

                <ul>
                    ${order.items.map(function(item) {
                        return `<li>${item.name} x ${item.quantity}</li>`;
                    }).join("")}
                </ul>

                <h4>Total: ₱${order.total.toFixed(2)}</h4>

                <p>Status: ${order.status}</p>

                ${
                    order.status === "Pending" ? `

                        <button onclick="editOrder(${index})">
                            Edit
                        </button>

                        <button onclick="completeOrder(${index})">
                            Complete
                        </button>

                        <button onclick="cancelOrder(${index})">
                            Cancel
                        </button>

                    ` : ""
                }

            </div>

        `;

    });

    if (orders.length === 0) {

        ordersList.innerHTML = "<p>No orders yet.</p>";

    }

}

document.getElementById("search-order").addEventListener("input", function() {

    const search = this.value.toLowerCase();

    ordersList.innerHTML = "";

    orders.forEach(function(order, index) {

        if (
            order.customerName.toLowerCase().includes(search) ||
            order.orderNumber.toLowerCase().includes(search)
        ) {

            displaySearchResult(order, index);

        }

    });

    if (ordersList.innerHTML === "") {
        ordersList.innerHTML = "<p>No matching orders found.</p>";
    }

});


function displaySearchResult(order, index) {

    const card = document.createElement("div");

    card.className = "order-card";

    card.innerHTML = `
        <h3>Order #${order.orderNumber}</h3>
        <p>Customer: ${order.customerName}</p>
        <p>Total: ₱${order.total.toFixed(2)}</p>
        <p>Status: ${order.status}</p>

        ${order.status === "Pending" ? `
            <button onclick="editOrder(${index})">Edit</button>
            <button onclick="completeOrder(${index})">Complete</button>
            <button onclick="cancelOrder(${index})">Cancel</button>
        ` : ""}
    `;

    ordersList.appendChild(card);

}

document.getElementById("filter-status").addEventListener("change", function() {

    const status = this.value;

    ordersList.innerHTML = "";

    orders.forEach(function(order, index) {

        if (status === "All" || order.status === status) {

            displaySearchResult(order, index);

        }

    });

    if (ordersList.innerHTML === "") {
        ordersList.innerHTML = "<p>No matching orders found.</p>";
    }

});

function editOrder(index) {

    const order = orders[index];

    editingOrder = order.id;

    cart = order.items.map(function(item) {
        return {
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity
        };
    });

    document.getElementById("customer-name").value = order.customerName;

    document.getElementById("customer-phone").value = order.customerPhone;

    document.getElementById("customer-address").value = order.customerAddress;

    document.getElementById("payment-method").value = order.paymentMethod;

    displayCart();

    document.getElementById("checkout").scrollIntoView({
        behavior: "smooth"
    });

}

function completeOrder(index) {

    orders[index].status = "Completed";

    displayOrders();

    alert("Order completed!");

}

function cancelOrder(index) {

    const answer = confirm("Are you sure you want to cancel this order?");

    if (answer === true) {

        orders[index].status = "Cancelled";

        displayOrders();

        alert("Order cancelled!");

    }

}

function initializeWebsite() {

    displayCart();

    displayOrders();

    const allButton = document.querySelector(
        '.category-button[data-category="All"]'
    );

    if (allButton) {
        allButton.classList.add("active");
    }

}

initializeWebsite();