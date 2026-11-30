const STORAGE_KEY = "findit_reports";

let items = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let currentFilter = "All";

const container = document.getElementById("itemsContainer");
const searchInput = document.getElementById("searchInput");
const form = document.getElementById("itemForm");

const icons = {
    Electronics: "💻",
    Accessories: "⌚",
    Documents: "📄",
    Books: "📚",
    Bags: "🎒",
    Other: "📦"
};

function saveItems() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function updateStats() {
    document.getElementById("totalCount").textContent = items.length;
    document.getElementById("lostCount").textContent =
        items.filter(item => item.status === "Lost").length;
    document.getElementById("foundCount").textContent =
        items.filter(item => item.status === "Found").length;
    document.getElementById("returnedCount").textContent =
        items.filter(item => item.status === "Returned").length;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function renderItems() {
    const query = searchInput.value.toLowerCase().trim();

    const filtered = items.filter(item => {
        const matchesFilter =
            currentFilter === "All" ||
            item.status === currentFilter;

        const matchesSearch = [
            item.name,
            item.location,
            item.category,
            item.description
        ].join(" ").toLowerCase().includes(query);

        return matchesFilter && matchesSearch;
    });

    document.getElementById("resultCount").textContent =
        `${filtered.length} items`;

    updateStats();

    if (filtered.length === 0) {
        container.innerHTML = `
      <div class="empty">
        <h3>No items found</h3>
        <p>Try another search or report a new item.</p>
      </div>
    `;
        return;
    }

    container.innerHTML = filtered.map(item => `
    <article class="item-card">
      <div class="card-top">
        <span class="item-icon">
          ${icons[item.category] || "📦"}
        </span>
        <span class="status ${item.status.toLowerCase()}">
          ${escapeHTML(item.status)}
        </span>
      </div>

      <h3>${escapeHTML(item.name)}</h3>
      <p>📂 ${escapeHTML(item.category)}</p>
      <p>📍 ${escapeHTML(item.location)}</p>
      <p>${escapeHTML(item.description)}</p>
      <p>👤 ${escapeHTML(item.personName)}</p>
      <p>📅 ${escapeHTML(item.date)}</p>

      ${item.status !== "Returned" ? `
        <div class="card-actions">
          <button class="return-btn"
            onclick="markReturned('${item.id}')">
            Mark Returned
          </button>
          <button class="delete-btn"
            onclick="deleteItem('${item.id}')">
            Delete
          </button>
        </div>
      ` : `
        <div class="card-actions">
          <button class="delete-btn"
            onclick="deleteItem('${item.id}')">
            Delete
          </button>
        </div>
      `}
    </article>
  `).join("");
}

function openForm() {
  document.getElementById("reportSection").classList.add("show");
  document.getElementById("reportSection").scrollIntoView({
    behavior: "smooth"
  });
}

function closeForm() {
  document.getElementById("reportSection").classList.remove("show");
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const newItem = {
    id: crypto.randomUUID(),
    type: document.getElementById("type").value,
    name: document.getElementById("itemName").value.trim(),
    category: document.getElementById("category").value,
    location: document.getElementById("location").value.trim(),
    personName: document.getElementById("personName").value.trim(),
    email: document.getElementById("email").value.trim(),
    description: document.getElementById("description").value.trim(),
    status: document.getElementById("type").value,
    date: new Date().toLocaleDateString()
  };

  items.unshift(newItem);
  saveItems();
  renderItems();

  form.reset();

  document.getElementById("formMessage").textContent =
    "Report submitted successfully!";

  setTimeout(() => {
    document.getElementById("formMessage").textContent = "";
    closeForm();
  }, 1500);
});

function markReturned(id) {
  const item = items.find(item => item.id === id);

  if (item) {
    item.status = "Returned";
    saveItems();
    renderItems();
  }
}

function deleteItem(id) {
  if (!confirm("Are you sure you want to delete this report?")) {
    return;
  }

  items = items.filter(item => item.id !== id);
  saveItems();
  renderItems();
}

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", function() {
    document.querySelector(".filter.active")
      .classList.remove("active");

    this.classList.add("active");
    currentFilter = this.dataset.filter;
    renderItems();
  });
});

searchInput.addEventListener("input", renderItems);

renderItems();