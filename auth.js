// ============================================================
// auth.js - loaded on EVERY page.
// Contains: shared helper functions, navbar update,
// registration, login, "View Details" buttons and contact form.
// NOTE: localStorage is only for learning. It is NOT secure.
// ============================================================

// ---------- Shared helper functions ----------

// Read a list (array) from localStorage. Returns [] if nothing is saved yet.
function getList(key) {
  var saved = localStorage.getItem(key);
  if (saved === null) {
    return [];
  }
  return JSON.parse(saved);
}

// Save a list (array) into localStorage as text.
function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

// Find the student who is currently logged in (or null).
function getCurrentStudent() {
  var email = localStorage.getItem("currentStudent");
  var students = getList("students");
  for (var i = 0; i < students.length; i++) {
    if (students[i].email === email) {
      return students[i];
    }
  }
  return null;
}

// Show a green (success) or red (error) message in a box.
function showMessage(boxId, text, type) {
  var box = document.getElementById(boxId);
  box.textContent = text;
  box.className = "message " + type;
}

// Stop the visitor from seeing a page unless logged in.
function requireLogin() {
  if (getCurrentStudent() === null) {
    alert("Please login first.");
    window.location.href = "login.html";
    return false;
  }
  return true;
}

function logoutStudent() {
  localStorage.removeItem("currentStudent");
  window.location.href = "login.html";
}

// Make text safe before putting it inside HTML (stops broken tables).
function safeText(text) {
  var div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Pick the CSS class for a status badge.
function badgeClass(status) {
  if (status === "Approved") { return "badge badge-approved"; }
  if (status === "Rejected") { return "badge badge-rejected"; }
  return "badge badge-pending";
}

// ---------- Navbar: show Login/Register or Dashboard/Logout ----------
function updateNavbar() {
  var box = document.getElementById("authLinks");
  if (getCurrentStudent() !== null) {
    box.innerHTML = '<a href="dashboard.html">Dashboard</a><a href="#" id="logoutLink">Logout</a>';
    document.getElementById("logoutLink").addEventListener("click", function (event) {
      event.preventDefault();
      logoutStudent();
    });
  } else {
    box.innerHTML = '<a href="login.html">Login</a><a href="register.html">Register</a>';
  }
}
updateNavbar();

// ---------- Student registration ----------
var registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", function (event) {
    event.preventDefault(); // stop the page from reloading

    var name = document.getElementById("fullName").value.trim();
    var email = document.getElementById("email").value.trim().toLowerCase();
    var mobile = document.getElementById("mobile").value.trim();
    var password = document.getElementById("password").value;
    var confirmPassword = document.getElementById("confirmPassword").value;

    // Basic validation
    if (name === "" || email === "" || mobile === "" || password === "") {
      showMessage("registerMessage", "Please fill in all fields.", "error");
      return;
    }
    if (email.indexOf("@") === -1 || email.indexOf(".") === -1) {
      showMessage("registerMessage", "Please enter a valid email address.", "error");
      return;
    }
    if (mobile.length !== 11 || isNaN(mobile)) {
      showMessage("registerMessage", "Mobile number must be 11 digits (example: 03001234567).", "error");
      return;
    }
    if (password.length < 6) {
      showMessage("registerMessage", "Password must be at least 6 characters.", "error");
      return;
    }
    if (password !== confirmPassword) {
      showMessage("registerMessage", "Passwords do not match.", "error");
      return;
    }

    // Check if this email is already registered
    var students = getList("students");
    for (var i = 0; i < students.length; i++) {
      if (students[i].email === email) {
        showMessage("registerMessage", "This email is already registered. Please login.", "error");
        return;
      }
    }

    // Save the new student (demo only - real sites never store plain passwords)
    students.push({ name: name, email: email, mobile: mobile, password: password });
    saveList("students", students);

    showMessage("registerMessage", "Account created! Redirecting to login...", "success");
    registerForm.reset();
    setTimeout(function () { window.location.href = "login.html"; }, 1500);
  });
}

// ---------- Student login ----------
var loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    var email = document.getElementById("loginEmail").value.trim().toLowerCase();
    var password = document.getElementById("loginPassword").value;
    var students = getList("students");

    for (var i = 0; i < students.length; i++) {
      if (students[i].email === email && students[i].password === password) {
        localStorage.setItem("currentStudent", email); // remember who is logged in
        window.location.href = "dashboard.html";
        return;
      }
    }
    showMessage("loginMessage", "Wrong email or password. Please try again.", "error");
  });
}

// ---------- "View Details" buttons (programs page) ----------
var detailButtons = document.querySelectorAll(".toggle-details");
for (var d = 0; d < detailButtons.length; d++) {
  detailButtons[d].addEventListener("click", function () {
    var detailsBox = this.parentElement.querySelector(".details");
    if (detailsBox.style.display === "block") {
      detailsBox.style.display = "none";
      this.textContent = "View Details";
    } else {
      detailsBox.style.display = "block";
      this.textContent = "Hide Details";
    }
  });
}

// ---------- Contact form (saves the message in localStorage) ----------
var contactForm = document.getElementById("contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", function (event) {
    event.preventDefault();
    var messages = getList("messages");
    messages.push({
      name: document.getElementById("contactName").value.trim(),
      email: document.getElementById("contactEmail").value.trim(),
      text: document.getElementById("contactText").value.trim(),
      date: new Date().toLocaleDateString()
    });
    saveList("messages", messages);
    showMessage("contactMessage", "Thank you! Your message has been received (demo).", "success");
    contactForm.reset();
  });
}
