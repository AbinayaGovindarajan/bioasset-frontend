initPage("maintenance");
let currentDeviceId = null;

const modal = document.getElementById("serviceModal");
const form = document.getElementById("serviceForm");
const box = document.getElementById("serviceAlert");
const closeModal = () => modal.classList.remove("open");

document.getElementById("sCancel").onclick = closeModal;
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

async function loadMaintenance() {
  const el = document.getElementById("list");
  try {
    const items = await apiRequest(`/maintenance?hospitalId=${hospital.id}`);
    if (items.length === 0) {
      el.innerHTML = `<div class="empty">No devices yet. Click <strong>+ Add New Device</strong>.</div>`;
      return;
    }
    el.innerHTML = `
      <table class="data">
        <thead><tr><th></th><th>Device</th><th>Department</th><th>Last service</th><th>Next due</th><th>Status</th><th></th></tr></thead>
        <tbody>
          ${items.map((d) => {
            const icon = d.dueStatus === "OK"
              ? '<span class="tick" title="Up to date">✓</span>'
              : `<span class="dot ${d.dueStatus === "OVERDUE" ? "red" : "orange"}"></span>`;
            return `
              <tr>
                <td>${icon}</td>
                <td><strong>${esc(d.name)}</strong><br><span class="muted">${esc(d.brand)} · ${esc(d.serialNo)}</span></td>
                <td>${esc(d.department || "-")}</td>
                <td>${fmtDate(d.lastServiceDate)}</td>
                <td>${fmtDate(d.nextDueDate)}</td>
                <td>${dueBadge(d.dueStatus)}</td>
                <td><button class="btn-sm ${d.dueStatus === "OK" ? "" : "solid"}"
                      data-id="${d.id}" data-name="${esc(d.name)}">Mark serviced</button></td>
              </tr>`;
          }).join("")}
        </tbody>
      </table>`;
  } catch (err) {
    showToast(err.message, "error");
  }
}

// button click (event delegation)
document.getElementById("list").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-id]");
  if (!btn) return;
  currentDeviceId = btn.dataset.id;
  document.getElementById("serviceTitle").textContent = "Mark serviced: " + btn.dataset.name;
  form.reset();
  document.getElementById("sDate").value = todayISO();
  box.className = "alert hidden";
  modal.classList.add("open");
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = document.getElementById("sSave");
  btn.disabled = true;
  try {
    await apiRequest(`/devices/${currentDeviceId}/service`, {
      method: "POST",
      body: JSON.stringify({
        serviceDate: document.getElementById("sDate").value,
        serviceType: document.getElementById("sType").value,
        technician: document.getElementById("sTech").value.trim(),
        notes: document.getElementById("sNotes").value.trim(),
      }),
    });
    closeModal();
    showToast("Service recorded ✓");
    loadMaintenance();
  } catch (err) {
    box.textContent = err.message;
    box.className = "alert error";
  } finally {
    btn.disabled = false;
  }
});

function onDataChanged() { loadMaintenance(); }
loadMaintenance();