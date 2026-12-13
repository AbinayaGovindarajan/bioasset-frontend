initPage("devices");
let sortBy = "risk";

document.getElementById("byRisk").onclick = () => setSort("risk");
document.getElementById("byDept").onclick = () => setSort("department");

function setSort(s) {
  sortBy = s;
  document.getElementById("byRisk").classList.toggle("active", s === "risk");
  document.getElementById("byDept").classList.toggle("active", s === "department");
  loadDevices();
}

async function loadDevices() {
  const el = document.getElementById("list");
  try {
    const devices = await apiRequest(`/devices?hospitalId=${hospital.id}&sortBy=${sortBy}`);
    if (devices.length === 0) {
      el.innerHTML = `<div class="card"><div class="empty">No devices yet. Click <strong>+ Add New Device</strong> to add one.</div></div>`;
      return;
    }

    // group (backend already sorted)
    const groups = new Map();
    devices.forEach((d) => {
      const key = sortBy === "risk" ? d.riskLevel : (d.department || "No department");
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(d);
    });

    el.innerHTML = [...groups.entries()].map(([key, items]) => `
      <h3 class="group-title">
        ${sortBy === "risk" ? riskBadge(key) + " risk" : esc(key)}
        <span class="muted">(${items.length})</span>
      </h3>
      <div class="card"><div class="table-wrap">
        <table class="data">
          <thead><tr><th>Device</th><th>Serial no.</th><th>${sortBy === "risk" ? "Department" : "Risk"}</th><th>Last service</th><th>Next due</th><th>Status</th></tr></thead>
          <tbody>
            ${items.map((d) => `
              <tr>
                <td><strong>${esc(d.name)}</strong><br><span class="muted">${esc(d.brand)} ${esc(d.model || "")}</span></td>
                <td>${esc(d.serialNo)}</td>
                <td>${sortBy === "risk" ? esc(d.department || "-") : riskBadge(d.riskLevel)}</td>
                <td>${fmtDate(d.lastServiceDate)}</td>
                <td>${fmtDate(d.nextDueDate)}</td>
                <td>${dueBadge(d.dueStatus)}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div></div>`).join("");
  } catch (err) {
    showToast(err.message, "error");
  }
}

function onDataChanged() { loadDevices(); }
loadDevices();