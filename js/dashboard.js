initPage("dashboard");
document.getElementById("welcome").textContent = `${hospital.name} · ${hospital.city || ""}`;

async function loadDashboard() {
  try {
    const d = await apiRequest(`/dashboard?hospitalId=${hospital.id}`);
    document.getElementById("total").textContent = d.total;
    document.getElementById("active").textContent = d.active;
    document.getElementById("dueSoon").textContent = d.dueSoon;
    document.getElementById("overdue").textContent = d.overdue;

    const list = await apiRequest(`/maintenance?hospitalId=${hospital.id}`);
    const needs = list.filter((x) => x.dueStatus !== "OK");
    const el = document.getElementById("attention");

    if (needs.length === 0) {
      el.innerHTML = `<div class="empty">All machines are up to date <span class="tick">✓</span></div>`;
      return;
    }
    el.innerHTML = `
      <table class="data">
        <thead><tr><th>Device</th><th>Department</th><th>Risk</th><th>Next due</th><th>Status</th></tr></thead>
        <tbody>
          ${needs.map((x) => `
            <tr>
              <td><strong>${esc(x.name)}</strong><br><span class="muted">${esc(x.brand)} ${esc(x.model || "")}</span></td>
              <td>${esc(x.department || "-")}</td>
              <td>${riskBadge(x.riskLevel)}</td>
              <td>${fmtDate(x.nextDueDate)}</td>
              <td>${dueBadge(x.dueStatus)}</td>
            </tr>`).join("")}
        </tbody>
      </table>`;
  } catch (err) {
    showToast(err.message, "error");
  }
}

function onDataChanged() { loadDashboard(); }
loadDashboard();