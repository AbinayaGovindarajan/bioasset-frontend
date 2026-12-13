const BASE_URL = "http://localhost:8080/api";

// Common fetch helper
async function apiRequest(path, options = {}) {
  try {
    const res = await fetch(BASE_URL + path, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data && data.error ? data.error : "Something went wrong");
    }
    return data;
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error("Cannot reach server. Is the backend running?");
    }
    throw err;
  }
}

// Logged-in hospital (saved after login)
function saveHospital(hospital) {
  localStorage.setItem("bioasset_hospital", JSON.stringify(hospital));
}
function getHospital() {
  try {
    return JSON.parse(localStorage.getItem("bioasset_hospital"));
  } catch (e) {
    return null;
  }
}
function logout() {
  localStorage.removeItem("bioasset_hospital");
  window.location.href = "login.html";
}
// Call at top of protected pages (dashboard, devices...)
function requireLogin() {
  const h = getHospital();
  if (!h) window.location.href = "login.html";
  return h;
}