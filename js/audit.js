initPage("audit");

async function loadAudit() {
  const el = document.getElementById("list");
  try {
    const logs = await apiRequest(`/audit-logs?hospitalId=${hospital.id}`);
    if (logs.length === 0) {
      el.innerHTML = `<div class="empty">No service records yet. Mark a device as serviced in the Maintenance tab.</div>`;
      return;
    }
    el.innerHTML = `
      <table class="data">
        <thead><tr><th>Service date</th><th>Device</th><th>Type</th><th>Technician</th><th>Notes</th><th>Next due</th></tr></thead>
        <tbody>
          ${logs.map((l) => `
            <tr>
              <td>${fmtDate(l.serviceDate)}</td>
              <td><strong>${esc(l.deviceName)}</strong></td>
              <td>${esc(l.serviceType)}</td>
              <td>${esc(l.technician || "-")}</td>
              <td>${esc(l.notes || "-")}</td>
              <td>${fmtDate(l.nextDueDate)}</td>
            </tr>`).join("")}
        </tbody>
      </table>`;
  } catch (err) {
    showToast(err.message, "error");
  }
}

function onDataChanged() { loadAudit(); }
loadAudit();