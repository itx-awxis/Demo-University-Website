// ============================================================
// admission.js - used only on apply.html (online admission form)
// ============================================================

// Only logged-in students can apply
if (requireLogin()) {
  startAdmissionForm();
}

function startAdmissionForm() {
  var student = getCurrentStudent();

  // Fill in the name, email and mobile that the student registered with
  document.getElementById("studentName").value = student.name;
  document.getElementById("email").value = student.email;
  document.getElementById("mobile").value = student.mobile;

  // ---------- Degree -> Department -> Program choices ----------
  // An object that stores which choices belong together
  var programData = {
    "BS": {
      "Computer Science": ["BS Computer Science", "BS Data Science", "BS Information Technology", "BS Software Engineering"],
      "Mathematics": ["BS Mathematics"],
      "Management Sciences": ["BS Business Administration"]
    },
    "MS": {
      "Computer Science": ["MS Computer Science"]
    }
  };

  var degreeSelect = document.getElementById("degree");
  var departmentSelect = document.getElementById("department");
  var programSelect = document.getElementById("program");

  // Put a list of words into a <select> box
  function fillSelect(selectBox, items, firstText) {
    selectBox.innerHTML = '<option value="">' + firstText + '</option>';
    for (var i = 0; i < items.length; i++) {
      selectBox.innerHTML += '<option value="' + items[i] + '">' + items[i] + '</option>';
    }
  }

  // When the degree changes, show its departments
  degreeSelect.addEventListener("change", function () {
    var departments = [];
    if (degreeSelect.value !== "") {
      departments = Object.keys(programData[degreeSelect.value]);
    }
    fillSelect(departmentSelect, departments, "-- Select Department --");
    fillSelect(programSelect, [], "-- Select Program --");
  });

  // When the department changes, show its programs
  departmentSelect.addEventListener("change", function () {
    var programs = [];
    if (departmentSelect.value !== "") {
      programs = programData[degreeSelect.value][departmentSelect.value];
    }
    fillSelect(programSelect, programs, "-- Select Program --");
  });

  // ---------- Submit the form ----------
  var form = document.getElementById("admissionForm");
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    // Read the numbers
    var matricMarks = Number(document.getElementById("matricMarks").value);
    var matricTotal = Number(document.getElementById("matricTotal").value);
    var interMarks = Number(document.getElementById("interMarks").value);
    var interTotal = Number(document.getElementById("interTotal").value);

    // Check the marks make sense
    if (matricTotal <= 0 || interTotal <= 0) {
      showMessage("applyMessage", "Total marks must be greater than zero.", "error");
      return;
    }
    if (matricMarks > matricTotal || interMarks > interTotal) {
      showMessage("applyMessage", "Obtained marks cannot be more than total marks.", "error");
      return;
    }

    // Check the three documents were chosen
    var photo = document.getElementById("photo");
    var matricCert = document.getElementById("matricCertificate");
    var interCert = document.getElementById("interCertificate");
    if (photo.files.length === 0 || matricCert.files.length === 0 || interCert.files.length === 0) {
      showMessage("applyMessage", "Please choose all three documents.", "error");
      return;
    }

    // Calculate percentages (rounded to 2 decimals)
    var matricPercent = ((matricMarks / matricTotal) * 100).toFixed(2);
    var interPercent = ((interMarks / interTotal) * 100).toFixed(2);

    // Make a simple application ID, e.g. ASP-483920
    var applicationId = "ASP-" + String(Date.now()).slice(-6);

    // Put all information in one object
    var application = {
      id: applicationId,
      studentEmail: student.email,
      studentName: document.getElementById("studentName").value.trim(),
      fatherName: document.getElementById("fatherName").value.trim(),
      dob: document.getElementById("dob").value,
      gender: document.getElementById("gender").value,
      email: student.email,
      mobile: document.getElementById("mobile").value.trim(),
      address: document.getElementById("address").value.trim(),
      matricPercent: matricPercent,
      interPercent: interPercent,
      passingYear: document.getElementById("passingYear").value,
      degree: degreeSelect.value,
      department: departmentSelect.value,
      program: programSelect.value,
      // Only file NAMES are saved. Real file storage needs a backend.
      documents: [photo.files[0].name, matricCert.files[0].name, interCert.files[0].name],
      date: new Date().toLocaleDateString(),
      status: "Pending"
    };

    // Add to the saved applications list
    var applications = getList("applications");
    applications.push(application);
    saveList("applications", applications);

    showMessage("applyMessage",
      "Application submitted! Your Application ID is " + applicationId +
      ". Matric: " + matricPercent + "%, Intermediate: " + interPercent + "%. Status: Pending.",
      "success");
    form.reset();
    document.getElementById("studentName").value = student.name;
    document.getElementById("email").value = student.email;
    document.getElementById("mobile").value = student.mobile;
    window.scrollTo(0, 0);
  });
}
