const resourceData = [
  {
    id: "cnc-machine",
    name: "CNC milling machine — 3-axis",
    category: "Machinery & Equipment",
    location: "Peenya Industrial Area, Bengaluru",
    availability: "Available now",
    description: "Three-axis CNC milling capacity available for short production runs and overflow work. Includes operator support by arrangement. Illustrative demonstration listing.",
    image: "https://images.unsplash.com/photo-1567789884554-0b844b597180?auto=format&fit=crop&w=800&q=80",
    contact: "cnc.partner@shareplus.demo",
  },
  {
    id: "warehouse-space",
    name: "Flexible warehouse space — 2,000 sq ft",
    category: "Warehousing & Storage",
    location: "Bommasandra, Bengaluru",
    availability: "Available now",
    description: "Secure, ground-floor storage with loading access and flexible short-term options. Suitable for palletised inventory. Illustrative demonstration listing.",
    image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80",
    contact: "warehouse.partner@shareplus.demo",
  },
  {
    id: "steel-stock",
    name: "304-grade stainless steel offcuts",
    category: "Raw Materials",
    location: "Hoskote, Bengaluru",
    availability: "Limited quantity",
    description: "Assorted 304-grade stainless steel offcuts from a local fabrication run. Dimensions and quantity can be discussed directly with the illustrative provider.",
    image: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80",
    contact: "materials.partner@shareplus.demo",
  },
  {
    id: "transport-fleet",
    name: "Scheduled 14-ft goods vehicle capacity",
    category: "Transportation",
    location: "Whitefield, Bengaluru",
    availability: "Weekday routes",
    description: "Available weekday vehicle capacity on scheduled routes across Bengaluru. Ask about load limits and timing. Illustrative demonstration listing.",
    image: "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=800&q=80",
    contact: "logistics.partner@shareplus.demo",
  },
];

const resourceGrid = document.querySelector("#resource-grid");
const searchInput = document.querySelector("#resource-search");
const categorySelect = document.querySelector("#category-select");
const emptyState = document.querySelector("#empty-state");
const detailDialog = document.querySelector("#detail-dialog");
let activeCategory = "all";

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[character]));

function renderResources() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const visibleResources = resourceData.filter((resource) => {
    const matchesCategory = activeCategory === "all" || resource.category === activeCategory;
    const searchableText = `${resource.name} ${resource.category} ${resource.location} ${resource.description}`.toLowerCase();
    return matchesCategory && searchableText.includes(searchTerm);
  });

  resourceGrid.innerHTML = visibleResources.map((resource) => `
    <article class="resource-card">
      <div class="resource-image" style="background-image: url('${escapeHTML(resource.image)}')">
        <span class="availability-badge ${resource.availability === "Available soon" ? "soon" : ""}">${escapeHTML(resource.availability)}</span>
      </div>
      <div class="resource-card-content">
        <p class="resource-category">${escapeHTML(resource.category)}</p>
        <h3>${escapeHTML(resource.name)}</h3>
        <div class="resource-location">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M16 8.3c0 4.4-6 9.2-6 9.2S4 12.7 4 8.3a6 6 0 1 1 12 0Z" stroke="currentColor" stroke-width="1.5" /><circle cx="10" cy="8" r="2" stroke="currentColor" stroke-width="1.5" /></svg>
          ${escapeHTML(resource.location)}
        </div>
        <div class="resource-card-bottom">
          <span>${resource.quantity ?? "—"} ${escapeHTML(resource.unit || "")} · ₹${resource.price ?? "—"}/unit</span>
          <button type="button" data-details="${escapeHTML(resource.id)}">View details <span aria-hidden="true">↗</span></button>
        </div>
      </div>
    </article>
  `).join("");

  emptyState.hidden = visibleResources.length !== 0;
  resourceGrid.hidden = visibleResources.length === 0;
}

function setCategory(category) {
  activeCategory = category;
  categorySelect.value = category;
  document.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.filter === category);
  });
  renderResources();
}

searchInput.addEventListener("input", renderResources);
categorySelect.addEventListener("change", () => setCategory(categorySelect.value));
document.querySelectorAll(".filter-pill, [data-filter]:not(.filter-pill)").forEach((control) => {
  control.addEventListener("click", () => {
    setCategory(control.dataset.filter);
    document.querySelector("#resources").scrollIntoView({ behavior: "smooth" });
  });
});
document.querySelector(".clear-filters").addEventListener("click", () => {
  searchInput.value = "";
  setCategory("all");
});

resourceGrid.addEventListener("click", (event) => {
  const detailsButton = event.target.closest("[data-details]");
  if (!detailsButton) return;
  const resource = resourceData.find((item) => item.id === detailsButton.dataset.details);
  if (!resource) return;
  detailDialog.querySelector(".detail-category").textContent = resource.category;
  detailDialog.querySelector("#detail-title").textContent = resource.name;
  detailDialog.querySelector(".detail-description").textContent = resource.description;
  detailDialog.querySelector(".detail-meta").innerHTML = `
    <div><span>Location</span><span>${escapeHTML(resource.location)}</span></div>
    <div><span>Availability</span><span>${escapeHTML(resource.availability)}</span></div>
    <div><span>Quantity</span><span>${resource.quantity ?? "—"} ${escapeHTML(resource.unit || "")}</span></div>
    <div><span>Price per unit</span><span>₹${resource.price ?? "—"}</span></div>
    <div><span>Contact</span><span>${escapeHTML(resource.contact)}</span></div>
  `;
  detailDialog.showModal();
});

document.querySelectorAll(".dialog-close").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});
document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});
detailDialog.querySelector(".detail-contact").addEventListener("click", () => detailDialog.close());

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
  mainNav.classList.toggle("is-open", !isExpanded);
});
mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    mainNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
  }
});

const authDialog = document.querySelector("#auth-dialog");
document.querySelectorAll("[data-auth]").forEach((button) => {
  button.addEventListener("click", () => {
    const isSignup = button.dataset.auth === "signup";
    document.querySelector("#auth-title").textContent = isSignup ? "Create your account." : "Welcome back.";
    document.querySelector("#auth-submit-label").textContent = isSignup ? "Create account" : "Log in";
    document.querySelector("#auth-message").textContent = "";
    authDialog.showModal();
  });
});
document.querySelector("#auth-form").addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector("#auth-message").textContent = "Thanks — this account experience is a frontend-only demo.";
});

document.querySelector("#listing-form").addEventListener("submit", async (event) => {
    event.preventDefault();

    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const values = new FormData(form);

    const resource = {
        business_id: 1,
        title: values.get("name").trim(),
        category: values.get("category") === "Machinery & Equipment"
            ? "Machinery"
            : values.get("category"),
        description: values.get("description").trim(),
        quantity: Number(values.get("quantity")),
        unit: values.get("unit").trim(),
        price: Number(values.get("price")),
        area: values.get("location").trim()
    };

    try {
        const response = await fetch("http://127.0.0.1:5000/resources", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(resource)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not add resource.");
        }

        form.reset();
        document.querySelector("#form-message").textContent =
            "Resource successfully added!";

        await loadResources();

        setCategory("all");
        document.querySelector("#resources").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        console.error("Resource submission error:", error);
        document.querySelector("#form-message").textContent =
            "Could not add resource. Please try again.";
    }
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
    document.querySelector("#resources").scrollIntoView({ behavior: "smooth" });
  }
});

renderResources();

async function loadResources() {
    try {
        const response = await fetch("http://127.0.0.1:5000/resources");
        const data = await response.json();

        resourceData.length = 0;

        data.resources.forEach(resource => {
            resourceData.push({
                id: String(resource.id),
                name: resource.title,
                category: resource.category,
                location: resource.area,
                quantity: resource.quantity,
                price: resource.price,
                description: resource.description || "",
                availability: "Available now",
                contact: "Contact details unavailable",
                image: resource.category === "Machinery"
                    ? "https://images.unsplash.com/photo-1567789884554-0b844b597180?auto=format&fit=crop&w=800&q=80"
                  : "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80"
            });
        });

        renderResources();

    } catch (error) {
        console.error("Could not load resources:", error);
    }
}

loadResources();