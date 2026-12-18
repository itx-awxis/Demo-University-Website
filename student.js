// ============================================================
// student.js - used only on dashboard.html
// ============================================================

if (requireLogin()) {
  startDashboard();
}

function startDashboard() {
  var student = getCurrentStudent();

  // Get only THIS student's applications
  var allApplications = getList("applications");
  var myApplications = [];
  for (var i = 0; i < allApplications.length; i++) {
    if (allApplications[i].studentEmail === student.email) {
      myApplications.push(allApplications[i]);
    }
  }

  // The newest application is the last one in the list
  var latest = null;
  if (myApplications.length > 0) {
    latest = myApplications[myApplications.length - 1];
  }

  // ---------- Fill the sidebar and the cards ----------
  document.getElementById("sidebarName").textContent = student.name;
  document.getElementById("welcomeName").textContent = student.name;
  document.getElementById("cardName").textContent = student.name;
  document.getElementById("cardEmail").textContent = student.email;

  if (latest !== null) {
    document.getElementById("cardAppId").textContent = latest.id;
    document.getElementById("cardProgram").textContent = latest.program;
    document.getElementById("cardDate").textContent = latest.date;
    document.getElementById("cardStatus").innerHTML = '<span class="' + badgeClass(latest.status) + '">' + latest.status + '</span>';
  } else {
    document.getElementById("cardAppId").textContent = "No application yet";
    document.getElementById("cardProgram").textContent = "-";
    document.getElementById("cardDate").textContent = "-";
    document.getElementById("cardStatus").textContent = "Not applied";
  }

  // ---------- My Profile ----------
  document.getElementById("profileName").textContent = student.name;
  document.getElementById("profileEmail").textContent = student.email;
  document.getElementById("profileMobile").textContent = student.mobile;

  // ---------- My Applications table + Application Status list ----------
  var tableBody = document.getElementById("applicationsBody");
  var statusList = document.getElementById("statusList");

  if (myApplications.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="4">You have not submitted any application yet.</td></tr>';
    statusList.innerHTML = '<p>No application found. Click "Apply for Admission" to start.</p>';
  }
  for (var j = 0; j < myApplications.length; j++) {
    var app = myApplications[j];
    tableBody.innerHTML += "<tr><td>" + safeText(app.id) + "</td><td>" + safeText(app.program) +
      "</td><td>" + app.date + '</td><td><span class="' + badgeClass(app.status) + '">' + app.status + "</span></td></tr>";

    // A short message for each status
    var info = "Your application is waiting for review.";
    if (app.status === "Approved") { info = "Congratulations! Your application has been approved."; }
    if (app.status === "Rejected") { info = "Sorry, your application was not approved."; }
    statusList.innerHTML += '<div class="card" style="margin-bottom:12px"><strong>' + safeText(app.id) + " - " +
      safeText(app.program) + '</strong><br><span class="' + badgeClass(app.status) + '">' + app.status + "</span> " + info + "</div>";
  }

  // ---------- Sidebar menu: show one section at a time ----------
  var menuLinks = document.querySelectorAll(".sidebar a[data-section]");
  var sections = document.querySelectorAll(".dash-section");

  for (var k = 0; k < menuLinks.length; k++) {
    menuLinks[k].addEventListener("click", function (event) {
      event.preventDefault();
      // hide every section and un-highlight every link
      for (var s = 0; s < sections.length; s++) { sections[s].classList.remove("show"); }
      for (var m = 0; m < menuLinks.length; m++) { menuLinks[m].classList.remove("active"); }
      // show the chosen section
      document.getElementById(this.getAttribute("data-section")).classList.add("show");
      this.classList.add("active");
    });
  }

  document.getElementById("dashLogout").addEventListener("click", function (event) {
    event.preventDefault();
    logoutStudent();
  });
}
