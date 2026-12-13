const hospital = requireLogin();           // login illa-na login.html-ku anuppum
if (!hospital) { throw new Error("Not logged in"); }

/* ---------- helpers ---------- */
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function fmtDate(d) {
  if (!d) return "-";
  return new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
function todayISO() {
  const t = new Date();
  t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
  return t.toISOString().slice(0, 10);
}
function riskBadge(r) {
  return `<span class="badge ${String(r || "").toLowerCase()}">${esc(r)}</span>`;
}
function dueBadge(s) {
  if (s === "OVERDUE") return '<span class="badge red">Overdue</span>';
  if (s === "DUE_SOON") return '<span class="badge orange">Due in 7 days</span>';
  return '<span class="badge green">OK</span>';
}
function showToast(msg, type = "success") {
  const t = document.createElement("div");
  t.className = "toast " + type;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

/* ---------- navbar + Add Device popup ---------- */
function initPage(active) {
  const links = [
    ["dashboard", "Dashboard", "dashboard.html"],
    ["devices", "Devices", "devices.html"],
    ["maintenance", "Maintenance", "maintenance.html"],
    ["audit", "Audit Logs", "audit.html"],
  ];

  const initial = esc((hospital.name || "H").charAt(0).toUpperCase());

  const nav = document.createElement("header");
  nav.className = "navbar";
  nav.innerHTML = `
    <div class="nav-brand">
      <svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="24" r="22" fill="#fff"/>
        <path d="M8 25h8l4-9 6 18 4-9h10" fill="none" stroke="#0f766e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span>BioAsset</span>
    </div>
    <nav class="nav-links">
      ${links.map(([key, label, href]) =>
        `<a href="${href}" class="${key === active ? "active" : ""}">${label}</a>`).join("")}
    </nav>
    <div class="nav-user">
      <span>${esc(hospital.handle)}</span>
      <button onclick="logout()">Logout</button>
      <div class="profile">
        <button class="avatar" id="avatarBtn" title="My profile">${initial}</button>
        <div class="profile-card" id="profileCard">
          <div class="profile-head">
            <div class="big">${initial}</div>
            <div>
              <strong>${esc(hospital.name)}</strong><br>
              <span class="muted">${esc(hospital.handle)}</span>
            </div>
          </div>
          <div class="profile-row"><span>Chief BME</span>${esc(hospital.chiefBmeName || "-")}</div>
          <div class="profile-row"><span>Email</span>${esc(hospital.email || "-")}</div>
          <div class="profile-row"><span>City</span>${esc(hospital.city || "-")}</div>
          ${hospital.address ? `<div class="profile-row"><span>Address</span>${esc(hospital.address)}</div>` : ""}
        </div>
      </div>
    </div>`;
  document.body.prepend(nav);

  /* ---- profile dropdown open / close ---- */
  const avatarBtn = document.getElementById("avatarBtn");
  const profileCard = document.getElementById("profileCard");
  avatarBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    profileCard.classList.toggle("open");
  });
  document.addEventListener("click", (e) => {
    if (!profileCard.contains(e.target)) profileCard.classList.remove("open");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") profileCard.classList.remove("open");
  });

  /* ---- Add Device popup ---- */
  const extra = document.createElement("div");
  extra.innerHTML = `
    <button class="fab" id="fabAdd">+ Add New Device</button>

    <div class="modal-backdrop" id="deviceModal">
      <div class="modal">
        <h3>Add New Device</h3>
        <div id="deviceAlert" class="alert hidden"></div>
        <form id="deviceForm">
          <div class="row">
            <label>Device name <input id="dName" placeholder="Ventilator" required></label>
            <label>Brand <input id="dBrand" placeholder="Philips" required></label>
          </div>
          <div class="row">
            <label>Model <input id="dModel" placeholder="V60"></label>
            <label>Serial no. <input id="dSerial" placeholder="VNT-001" required></label>
          </div>
          <div class="row">
            <label>Department <input id="dDept" placeholder="ICU"></label>
            <label>Risk level
              <select id="dRisk">
                <option value="HIGH">High</option>
                <option value="MEDIUM" selected>Medium</option>
                <option value="LOW">Low</option>
              </select>
            </label>
          </div>
          <div class="row">
            <label>Service every (days) <input type="number" id="dInterval" value="180" min="1"></label>
            <label>Last service date <input type="date" id="dLast"></label>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-light" id="dCancel">Cancel</button>
            <button type="submit" class="btn" id="dSave">Save device</button>
          </div>
        </form>
      </div>
    </div>`;
  document.body.appendChild(extra);

  const modal = document.getElementById("deviceModal");
  const form = document.getElementById("deviceForm");
  const box = document.getElementById("deviceAlert");
  const close = () => modal.classList.remove("open");

  document.getElementById("fabAdd").onclick = () => {
    form.reset();
    document.getElementById("dInterval").value = 180;
    box.className = "alert hidden";
    modal.classList.add("open");
  };
  document.getElementById("dCancel").onclick = close;
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("dSave");
    btn.disabled = true;
    try {
      const body = {
        hospitalId: hospital.id,
        name: document.getElementById("dName").value.trim(),
        brand: document.getElementById("dBrand").value.trim(),
        model: document.getElementById("dModel").value.trim(),
        serialNo: document.getElementById("dSerial").value.trim(),
        department: document.getElementById("dDept").value.trim(),
        riskLevel: document.getElementById("dRisk").value,
        serviceIntervalDays: parseInt(document.getElementById("dInterval").value, 10) || 180,
      };
      const last = document.getElementById("dLast").value;
      if (last) body.lastServiceDate = last;

      await apiRequest("/devices", { method: "POST", body: JSON.stringify(body) });
      close();
      showToast("Device added");
      if (typeof onDataChanged === "function") onDataChanged();
    } catch (err) {
      box.textContent = err.message;
      box.className = "alert error";
    } finally {
      btn.disabled = false;
    }
  });
}