const alertBox = document.getElementById("alert");
const submitBtn = document.getElementById("submitBtn");

function showAlert(message, type = "error") {
  alertBox.textContent = message;
  alertBox.className = "alert " + type;
}

// Already logged in -> dashboard
if (getHospital()) {
  window.location.href = "dashboard.html";
}

// ---------- LOGIN ----------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.textContent = "Logging in...";

    try {
      const hospital = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: document.getElementById("email").value.trim(),
          password: document.getElementById("password").value,
        }),
      });
      saveHospital(hospital);
      window.location.href = "dashboard.html";
    } catch (err) {
      showAlert(err.message);
      submitBtn.disabled = false;
      submitBtn.textContent = "Login";
    }
  });
}

// ---------- REGISTER ----------
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    // handle must start with @
    let handle = document.getElementById("handle").value.trim();
    if (!handle.startsWith("@")) handle = "@" + handle;
    if (!/^@[A-Za-z0-9_]{3,29}$/.test(handle)) {
      showAlert("Handle: 3-29 letters, numbers or _ (example: @citycare_salem)");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Creating...";

    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: document.getElementById("name").value.trim(),
          city: document.getElementById("city").value.trim(),
          address: document.getElementById("address").value.trim(),
          chiefBmeName: document.getElementById("chiefBmeName").value.trim(),
          handle: handle,
          email: document.getElementById("email").value.trim(),
          password: document.getElementById("password").value,
        }),
      });
      showAlert("Registered successfully! Redirecting to login...", "success");
      setTimeout(() => (window.location.href = "login.html"), 1500);
    } catch (err) {
      showAlert(err.message);
      submitBtn.disabled = false;
      submitBtn.textContent = "Create account";
    }
  });
}