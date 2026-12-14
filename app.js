"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("searchInput");
    const sortSelect = document.getElementById("sortSelect");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const productGrid = document.getElementById("productGrid");
    const productCards = Array.from(document.querySelectorAll(".product-card"));
    const noResults = document.getElementById("noResults");

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    // Quick-view modal
    const productDialog = document.getElementById("productDialog");
    const closeDialog = document.getElementById("closeDialog");
    const dialogBrand = document.getElementById("dialogBrand");
    const dialogTitle = document.getElementById("dialogTitle");
    const dialogSpecs = document.getElementById("dialogSpecs");
    const dialogDescription = document.getElementById("dialogDescription");
    const dialogPrice = document.getElementById("dialogPrice");
    const dialogAddBtn = document.getElementById("dialogAddBtn");

    // Cart drawer
    const openCartBtn = document.getElementById("openCartBtn");
    const closeCartBtn = document.getElementById("closeCartBtn");
    const cartDrawer = document.getElementById("cartDrawer");
    const cartBackdrop = document.getElementById("cartBackdrop");
    const cartCount = document.getElementById("cartCount");
    const cartItemsContainer = document.getElementById("cartItems");
    const cartSubtotalEl = document.getElementById("cartSubtotal");
    const cartDiscountEl = document.getElementById("cartDiscount");
    const discountRow = document.getElementById("discountRow");
    const cartTotalEl = document.getElementById("cartTotal");
    const promoInput = document.getElementById("promoInput");
    const applyPromoBtn = document.getElementById("applyPromoBtn");
    const promoStatus = document.getElementById("promoStatus");
    const checkoutBtn = document.getElementById("checkoutBtn");

    // Checkout modal
    const checkoutDialog = document.getElementById("checkoutDialog");
    const closeCheckoutDialog = document.getElementById("closeCheckoutDialog");
    const checkoutMessage = document.getElementById("checkoutMessage");
    const continueShoppingBtn = document.getElementById("continueShoppingBtn");
    const toast = document.getElementById("toast");

    let selectedCategory = "all";
    let activeDialogProductId = null;
    let promoApplied = false;
    let toastTimer = null;

    // Build product lookup catalog from DOM
    const catalog = {};
    productCards.forEach((card, index) => {
        card.dataset.order = String(index);
        const id = card.dataset.id;
        const img = card.querySelector("img");

        // Graceful SVG fallback if offline
        img.addEventListener("error", () => {
            const label = encodeURIComponent(card.dataset.name || "AURELIA");
            img.src = `data:image/svg+xml;charset=UTF-8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400'><rect width='100%25' height='100%25' fill='%231b1b1b'/><text x='50%25' y='50%25' fill='%23D4AF6A' font-family='sans-serif' font-size='22' text-anchor='middle' dy='.3em'>${label}</text></svg>`;
        });

        catalog[id] = {
            id,
            name: card.dataset.name,
            brand: card.dataset.brand,
            price: Number(card.dataset.price),
            image: img.src,
            description: card.querySelector(".product-description").textContent.trim(),
            specs: Array.from(card.querySelectorAll(".product-specs span"))
                .map((s) => s.textContent.trim())
                .join("  •  ")
        };
    });

    // Cart state with localStorage persistence
    let cart = [];
    try {
        cart = JSON.parse(localStorage.getItem("aurelia_cart") || "[]");
    } catch {
        cart = [];
    }

    function formatCurrency(amount) {
        return "$" + Math.round(amount).toLocaleString("en-US");
    }

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove("show");
        }, 2400);
    }

    function saveCart() {
        try {
            localStorage.setItem("aurelia_cart", JSON.stringify(cart));
        } catch {
            // Ignore storage errors in private browsing
        }
    }

    function addToCart(productId) {
        const product = catalog[productId];
        if (!product) return;

        const existing = cart.find((item) => item.id === productId);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ id: productId, qty: 1 });
        }

        saveCart();
        renderCart();
        showToast(`Added ${product.name} to your bag`);
    }

    function updateQty(productId, delta) {
        const item = cart.find((entry) => entry.id === productId);
        if (!item) return;

        item.qty += delta;
        if (item.qty <= 0) {
            cart = cart.filter((entry) => entry.id !== productId);
        }

        saveCart();
        renderCart();
    }

    function renderCart() {
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        cartCount.textContent = String(totalQty);

        if (cart.length === 0) {
            cartItemsContainer.innerHTML =
                '<p class="cart-empty">Your shopping bag is empty. Explore the collection to add pieces.</p>';
            cartSubtotalEl.textContent = "$0";
            cartTotalEl.textContent = "$0";
            discountRow.hidden = true;
            checkoutBtn.disabled = true;
            checkoutBtn.style.opacity = "0.5";
            return;
        }

        checkoutBtn.disabled = false;
        checkoutBtn.style.opacity = "1";

        let subtotal = 0;
        cartItemsContainer.innerHTML = cart
            .map((entry) => {
                const product = catalog[entry.id];
                if (!product) return "";
                subtotal += product.price * entry.qty;
                return `
                    <div class="cart-item">
                        <img src="${product.image}" alt="${product.name}">
                        <div>
                            <div class="cart-item-brand">${product.brand}</div>
                            <div class="cart-item-title">${product.name}</div>
                            <div class="cart-item-price">${formatCurrency(product.price)} each</div>
                        </div>
                        <div class="qty-controls">
                            <button class="qty-btn" data-action="dec" data-id="${product.id}" aria-label="Decrease quantity">&minus;</button>
                            <span>${entry.qty}</span>
                            <button class="qty-btn" data-action="inc" data-id="${product.id}" aria-label="Increase quantity">+</button>
                        </div>
                    </div>
                `;
            })
            .join("");

        const discount = promoApplied ? subtotal * 0.1 : 0;
        const total = subtotal - discount;

        cartSubtotalEl.textContent = formatCurrency(subtotal);
        if (promoApplied) {
            discountRow.hidden = false;
            cartDiscountEl.textContent = "-" + formatCurrency(discount);
        } else {
            discountRow.hidden = true;
        }
        cartTotalEl.textContent = formatCurrency(total);
    }

    // Cart quantity buttons delegation
    cartItemsContainer.addEventListener("click", (event) => {
        const btn = event.target.closest(".qty-btn");
        if (!btn) return;
        const id = btn.dataset.id;
        const delta = btn.dataset.action === "inc" ? 1 : -1;
        updateQty(id, delta);
    });

    // Open/close cart drawer
    function openCart() {
        cartDrawer.classList.add("open");
        cartDrawer.setAttribute("aria-hidden", "false");
        cartBackdrop.hidden = false;
    }

    function closeCart() {
        cartDrawer.classList.remove("open");
        cartDrawer.setAttribute("aria-hidden", "true");
        cartBackdrop.hidden = true;
    }

    openCartBtn.addEventListener("click", openCart);
    closeCartBtn.addEventListener("click", closeCart);
    cartBackdrop.addEventListener("click", closeCart);

    // Promo code
    applyPromoBtn.addEventListener("click", () => {
        const code = promoInput.value.trim().toUpperCase();
        if (code === "AURELIA10") {
            promoApplied = true;
            promoStatus.textContent = "Code AURELIA10 applied — 10% off unlocked.";
            renderCart();
        } else {
            promoApplied = false;
            promoStatus.textContent = "Invalid code. Try AURELIA10 for 10% off.";
            renderCart();
        }
    });

    // Checkout confirmation
    checkoutBtn.addEventListener("click", () => {
        if (cart.length === 0) return;
        const orderNumber = "AUR-" + Math.floor(100000 + Math.random() * 900000);
        const totalDisplay = cartTotalEl.textContent;
        checkoutMessage.textContent =
            `Order ${orderNumber} (${totalDisplay}) has been placed. ` +
            `Your curated pieces are queued for insured 24-hour express dispatch.`;

        cart = [];
        promoApplied = false;
        promoInput.value = "";
        promoStatus.textContent = "";
        saveCart();
        renderCart();
        closeCart();
        checkoutDialog.showModal();
    });

    closeCheckoutDialog.addEventListener("click", () => checkoutDialog.close());
    continueShoppingBtn.addEventListener("click", () => checkoutDialog.close());

    // Filter and sort
    function updateCatalogView() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        const sortMode = sortSelect.value;

        const sorted = [...productCards].sort((a, b) => {
            if (sortMode === "price-asc") {
                return Number(a.dataset.price) - Number(b.dataset.price);
            }
            if (sortMode === "price-desc") {
                return Number(b.dataset.price) - Number(a.dataset.price);
            }
            return Number(a.dataset.order) - Number(b.dataset.order);
        });

        let visibleCount = 0;
        sorted.forEach((card) => {
            productGrid.appendChild(card);
            const category = card.dataset.category || "";
            const searchable = `${card.dataset.name} ${card.dataset.brand} ${card.dataset.search} ${category}`.toLowerCase();
            const matchesCategory = selectedCategory === "all" || category === selectedCategory;
            const matchesSearch = searchable.includes(searchTerm);
            const isVisible = matchesCategory && matchesSearch;
            card.hidden = !isVisible;
            if (isVisible) visibleCount++;
        });

        noResults.hidden = visibleCount !== 0;
    }

    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            selectedCategory = button.dataset.category;
            filterButtons.forEach((btn) => {
                const isActive = btn === button;
                btn.classList.toggle("active", isActive);
                btn.setAttribute("aria-pressed", String(isActive));
            });
            updateCatalogView();
        });
    });

    searchInput.addEventListener("input", updateCatalogView);
    sortSelect.addEventListener("change", updateCatalogView);

    // Add to bag buttons on cards
    document.querySelectorAll(".add-cart-btn").forEach((btn) => {
        btn.addEventListener("click", () => addToCart(btn.dataset.id));
    });

    // Quick view modal
    document.querySelectorAll(".details-button").forEach((btn) => {
        btn.addEventListener("click", () => {
            const card = btn.closest(".product-card");
            const product = catalog[card.dataset.id];
            if (!product) return;

            activeDialogProductId = product.id;
            dialogBrand.textContent = product.brand;
            dialogTitle.textContent = product.name;
            dialogSpecs.textContent = product.specs;
            dialogDescription.textContent = product.description;
            dialogPrice.textContent = formatCurrency(product.price);
            productDialog.showModal();
        });
    });

    dialogAddBtn.addEventListener("click", () => {
        if (activeDialogProductId) {
            addToCart(activeDialogProductId);
            productDialog.close();
            openCart();
        }
    });

    closeDialog.addEventListener("click", () => productDialog.close());
    productDialog.addEventListener("click", (event) => {
        if (event.target === productDialog) productDialog.close();
    });

    // Mobile nav toggle
    menuToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.innerHTML = isOpen ? "&times;" : "&#9776;";
    });

    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.innerHTML = "&#9776;";
        });
    });

    document.getElementById("year").textContent = new Date().getFullYear();
    renderCart();
    console.log("AURELIA e-commerce storefront loaded.");
});
