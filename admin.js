// ============================================================
// admin.js - used only on admin.html
// Demo admin login:  admin@aspire.edu / admin123
// This is NOT real security. Anyone can open the browser tools.
// ============================================================

var loginBox = document.getElementById("adminLoginBox");
var panel = document.getElementById("adminPanel");

// Show the panel if the admin is logged in, otherwise show the login form
function checkAdminLogin() {
  if (localStorage.getItem("adminLoggedIn") === "yes") {
    loginBox.style.display = "none";
    panel.style.display = "block";
    refreshAdminPage();
  } else {
    loginBox.style.display = "block";
    panel.style.display = "none";
  }
}

document.getElementById("adminLoginForm").addEventListener("submit", function (event) {
  event.preventDefault();
  var email = document.getElementById("adminEmail").value.trim();
  var password = document.getElementById("adminPassword").value;
  if (email === "admin@aspire.edu" && password === "admin123") {
    localStorage.setItem("adminLoggedIn", "yes");
    checkAdminLogin();
  } else {
    showMessage("adminMessage", "Wrong admin email or password.", "error");
  }
});

document.getElementById("adminLogout").addEventListener("click", function () {
  localStorage.removeItem("adminLoggedIn");
  checkAdminLogin();
});

// ---------- Statistics cards ----------
function showStatistics() {
  var applications = getList("applications");
  var pending = 0, approved = 0, rejected = 0;
  for (var i = 0; i < applications.length; i++) {
    if (applications[i].status === "Approved") { approved++; }
    else if (applications[i].status === "Rejected") { rejected++; }
    else { pending++; }
  }
  document.getElementById("totalStudents").textContent = getList("students").length;
  document.getElementById("totalApplications").textContent = applications.length;
  document.getElementById("pendingCount").textContent = pending;
  document.getElementById("approvedCount").textContent = approved;
  document.getElementById("rejectedCount").textContent = rejected;
}

// ---------- Application management table ----------
function showTable() {
  var applications = getList("applications");
  var body = document.getElementById("adminTableBody");
  body.innerHTML = "";

  if (applications.length === 0) {
    body.innerHTML = '<tr><td colspan="6">No applications yet. Submit one as a student, or click "Add Sample Applications".</td></tr>';
    return;
  }
  for (var i = 0; i < applications.length; i++) {
    var app = applications[i];
    body.innerHTML += "<tr><td>" + safeText(app.id) + "</td><td>" + safeText(app.studentName) + "</td><td>" +
      safeText(app.program) + "</td><td>" + app.date + '</td><td><span class="' + badgeClass(app.status) + '">' + app.status + "</span></td><td>" +
      '<button class="btn btn-small" data-action="view" data-id="' + app.id + '">View Details</button> ' +
      '<button class="btn btn-small btn-green" data-action="Approved" data-id="' + app.id + '">Approve</button> ' +
      '<button class="btn btn-small btn-red" data-action="Rejected" data-id="' + app.id + '">Reject</button></td></tr>';
  }
}

function refreshAdminPage() {
  showStatistics();
  showTable();
}

// One click listener on the whole table body handles all buttons
document.getElementById("adminTableBody").addEventListener("click", function (event) {
  var action = event.target.getAttribute("data-action");
  var id = event.target.getAttribute("data-id");
  if (action === null) { return; } // clicked somewhere that is not a button

  var applications = getList("applications");
  for (var i = 0; i < applications.length; i++) {
    if (applications[i].id === id) {
      if (action === "view") {
        showDetails(applications[i]);
      } else {
        applications[i].status = action;      // "Approved" or "Rejected"
        saveList("applications", applications); // save the change
        refreshAdminPage();
      }
    }
  }
});

// Show all information of one application
function showDetails(app) {
  var box = document.getElementById("detailsBox");
  box.style.display = "block";
  box.innerHTML = "<h3>Application " + safeText(app.id) + "</h3>" +
    "<p><strong>Student:</strong> " + safeText(app.studentName) + " (father: " + safeText(app.fatherName) + ")</p>" +
    "<p><strong>Email:</strong> " + safeText(app.email) + " | <strong>Mobile:</strong> " + safeText(app.mobile) + "</p>" +
    "<p><strong>Date of birth:</strong> " + app.dob + " | <strong>Gender:</strong> " + safeText(app.gender) + "</p>" +
    "<p><strong>Address:</strong> " + safeText(app.address) + "</p>" +
    "<p><strong>Matric:</strong> " + app.matricPercent + "% | <strong>Intermediate:</strong> " + app.interPercent + "% (" + app.passingYear + ")</p>" +
    "<p><strong>Program:</strong> " + safeText(app.degree + " - " + app.department + " - " + app.program) + "</p>" +
    "<p><strong>Documents:</strong> " + safeText(app.documents.join(", ")) + "</p>";
  box.scrollIntoView();
}

// ---------- Sample data button, so the dashboard can be tested quickly ----------
document.getElementById("addSampleData").addEventListener("click", function () {
  var applications = getList("applications");
  var names = ["Ayesha Khan", "Ali Raza", "Sara Ahmed"];
  var programs = ["BS Computer Science", "BS Data Science", "BS Business Administration"];
  for (var i = 0; i < names.length; i++) {
    applications.push({
      id: "ASP-9" + (10000 + Math.floor(Math.random() * 89999)),
      studentEmail: "sample" + i + "@example.com",
      studentName: names[i], fatherName: "Sample Father", dob: "2006-05-1" + i, gender: "Other",
      email: "sample" + i + "@example.com", mobile: "0300123456" + i, address: "Islamabad",
      matricPercent: "85.00", interPercent: "78.50", passingYear: "2025",
      degree: "BS", department: "Sample", program: programs[i],
      documents: ["photo.jpg", "matric.pdf", "inter.pdf"],
      date: new Date().toLocaleDateString(), status: "Pending"
    });
  }
  saveList("applications", applications);
  refreshAdminPage();
});

checkAdminLogin();
