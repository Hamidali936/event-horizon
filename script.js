let events = [
  {
    id: 1,
    name: "Tech Summit 2025",
    date: "2025-08-15",
    description:
      "A premier gathering of software engineers, designers, and entrepreneurs exploring the cutting edge of technology.",
  },
  {
    id: 2,
    name: "UX Design Workshop",
    date: "2025-07-04",
    description:
      "Hands-on full-day workshop covering user research, wireframing, and prototyping with industry mentors.",
  },
  {
    id: 3,
    name: "AI & Ethics Forum",
    date: "2024-12-10",
    description:
      "A cross-disciplinary panel discussing responsible AI development, bias mitigation, and policy implications.",
  },
  {
    id: 4,
    name: "Open Source Hackathon",
    date: "2025-09-22",
    description:
      "48-hour coding marathon to build impactful open-source tools — team registration required.",
  },
  {
    id: 5,
    name: "Startup Pitch Night",
    date: "2024-11-05",
    description:
      "Student founders present their MVP ideas to a panel of investors and startup veterans.",
  },
];

let nextId = events.length + 1;

const eventsGrid  = document.getElementById("eventsGrid");
const emptyState  = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const searchCount = document.getElementById("searchCount");
const eventForm   = document.getElementById("eventForm");
const nameInput   = document.getElementById("eventName");
const dateInput   = document.getElementById("eventDate");
const descInput   = document.getElementById("eventDesc");
const warningMsg  = document.getElementById("warningMsg");
const footerYear  = document.getElementById("footerYear");

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

function isPast(dateStr) {
  return dateStr < todayStr();
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  const months = [
    "Jan","Feb","Mar","Apr","May","Jun",
    "Jul","Aug","Sep","Oct","Nov","Dec"
  ];
  return `${months[m - 1]} ${String(d).padStart(2, "0")}, ${y}`;
}


function sortByDate() {
  events.sort((a, b) => (a.date > b.date ? 1 : -1));
}

function renderEvents(list) {
  eventsGrid.innerHTML = "";

  if (list.length === 0) {
    emptyState.hidden = false;
    emptyState.textContent =
      events.length === 0
        ? "No events yet. Add your first event above!"
        : "No events match your search.";
    return;
  }

  emptyState.hidden = true;

  list.forEach((ev) => {
    const past = isPast(ev.date);
    const card = document.createElement("article");
    card.className = `event-card ${past ? "past" : "upcoming"}`;
    card.dataset.id = ev.id;

    card.innerHTML = `
      <span class="card-badge ${past ? "past" : "upcoming"}">
        ${past ? "✦ Past" : "◆ Upcoming"}
      </span>
      <h2 class="card-title">${escapeHTML(ev.name)}</h2>
      <p class="card-date">${formatDate(ev.date)}</p>
      <p class="card-desc">${escapeHTML(ev.description)}</p>
      <div class="card-footer">
        <button class="btn-delete" aria-label="Delete ${escapeHTML(ev.name)}">
          ✕ Delete
        </button>
      </div>
    `;

    card.querySelector(".btn-delete").addEventListener("click", () => {
      deleteEvent(ev.id, card);
    });

    eventsGrid.appendChild(card);
  });
}

function escapeHTML(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getFilteredEvents() {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) return events;
  return events.filter(
    (ev) =>
      ev.name.toLowerCase().includes(query) ||
      ev.date.includes(query) ||
      formatDate(ev.date).toLowerCase().includes(query)
  );
}

function applyFilter() {
  const filtered = getFilteredEvents();
  renderEvents(filtered);

  if (searchInput.value.trim()) {
    searchCount.textContent = `${filtered.length} result${filtered.length !== 1 ? "s" : ""}`;
  } else {
    searchCount.textContent = "";
  }
}

function addEvent(name, date, description) {
  const ev = { id: nextId++, name, date, description };
  events.push(ev);
  sortByDate();
}

function deleteEvent(id, cardEl) {

  cardEl.style.transition = "opacity 0.25s, transform 0.25s";
  cardEl.style.opacity = "0";
  cardEl.style.transform = "scale(0.93)";

  setTimeout(() => {
    events = events.filter((ev) => ev.id !== id);
    applyFilter();
  }, 250);
}

function showWarning(msg) {
  warningMsg.textContent = msg;
}

function clearWarning() {
  warningMsg.textContent = "";
}

eventForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = nameInput.value.trim();
  const date = dateInput.value.trim();
  const desc = descInput.value.trim();

  if (!name && !date && !desc) {
    showWarning("⚠ All fields are required.");
    return;
  }
  if (!name) {
    showWarning("⚠ Event name is required.");
    nameInput.focus();
    return;
  }
  if (!date) {
    showWarning("⚠ Event date is required.");
    dateInput.focus();
    return;
  }
  if (!desc) {
    showWarning("⚠ Event description is required.");
    descInput.focus();
    return;
  }

  clearWarning();
  addEvent(name, date, desc);
  applyFilter();

  eventForm.reset();
  nameInput.focus();
});

[nameInput, dateInput, descInput].forEach((el) =>
  el.addEventListener("input", clearWarning)
);
 
searchInput.addEventListener("input", applyFilter);
 
footerYear.textContent = new Date().getFullYear();


sortByDate();
renderEvents(events);
