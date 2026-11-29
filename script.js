// 1. Default Sample Data (Runs on first visit)
const defaultJobs = [
  {
    id: 1,
    title: "Frontend Web Developer Intern",
    company: "PixelCraft Studio",
    location: "Remote",
    type: "Internship",
    salary: "₹18,000 / month",
    description: "Build clean, responsive user interfaces using HTML, CSS, and JavaScript.",
    status: "Approved"
  },
  {
    id: 2,
    title: "Junior Software Engineer (C++)",
    company: "CoreLogic Systems",
    location: "Bengaluru, India",
    type: "Full-Time",
    salary: "₹7,50,000 / year",
    description: "Work on backend algorithms, data structures, and performance optimization.",
    status: "Approved"
  },
  {
    id: 3,
    title: "Data Analyst Trainee",
    company: "MetricWave Analytics",
    location: "Hyderabad, India",
    type: "Full-Time",
    salary: "₹5,50,000 / year",
    description: "Analyze business datasets, create reports, and assist product teams.",
    status: "Approved"
  },
  {
    id: 4,
    title: "Technical Content & UI Tester",
    company: "CloudNest Labs",
    location: "Remote",
    type: "Remote",
    salary: "₹22,000 / month",
    description: "Test web workflows, report UI bugs, and write user documentation.",
    status: "Pending" // Included so Admin Moderation can be demonstrated immediately
  }
];

// 2. Load Data from localStorage (or use defaults)
let jobs = JSON.parse(localStorage.getItem("cb_jobs")) || defaultJobs;
let savedJobIds = JSON.parse(localStorage.getItem("cb_saved")) || [1];
let applications = JSON.parse(localStorage.getItem("cb_apps")) || [
  {
    id: 101,
    jobId: 2,
    jobTitle: "Junior Software Engineer (C++)",
    company: "CoreLogic Systems",
    applicantName: "Demo Student",
    applicantSkills: "C++, HTML, CSS, JavaScript",
    status: "Shortlisted",
    date: "2026-11-18"
  }
];
let userProfile = JSON.parse(localStorage.getItem("cb_profile")) || {
  name: "Demo Student",
  email: "student@university.edu",
  skills: "C++, HTML, CSS, JavaScript",
  link: "github.com/student-dev",
  bio: "First-year Computer Science student passionate about web development and problem solving."
};
let currentUser = JSON.parse(localStorage.getItem("cb_user")) || {
  name: "Demo Student",
  role: "seeker"
};

function saveAllData() {
  localStorage.setItem("cb_jobs", JSON.stringify(jobs));
  localStorage.setItem("cb_saved", JSON.stringify(savedJobIds));
  localStorage.setItem("cb_apps", JSON.stringify(applications));
  localStorage.setItem("cb_profile", JSON.stringify(userProfile));
  localStorage.setItem("cb_user", JSON.stringify(currentUser));
}

// 3. Navigation Between Sections
function showSection(sectionId, btnElement) {
  const sections = document.querySelectorAll(".page-section");
  sections.forEach(sec => sec.style.display = "none");
  document.getElementById(sectionId).style.display = "block";

  if (btnElement) {
    document.querySelectorAll(".nav-btn").forEach(btn => btn.classList.remove("active"));
    btnElement.classList.add("active");
  }

  refreshUI();
}

// 4. User Registration / Login & Role Switch
function toggleAuthBox() {
  const box = document.getElementById("auth-box");
  box.style.display = box.style.display === "none" ? "block" : "none";
}

function handleAuth(event) {
  event.preventDefault();
  const name = document.getElementById("auth-name").value.trim();
  const email = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-password").value;
  const role = document.getElementById("auth-role").value;

  if (password.length < 4) {
    alert("Password must be at least 4 characters long.");
    return;
  }

  currentUser = { name, role };
  userProfile.name = name;
  userProfile.email = email;

  saveAllData();
  toggleAuthBox();
  alert("Welcome, " + name + "! Logged in as " + (role === "admin" ? "Admin" : "Job Seeker") + ".");
  refreshUI();
}

function quickAdminSwitch() {
  currentUser.role = "admin";
  saveAllData();
  refreshUI();
}

// 5. Render Approved Jobs + Search & Filter
function renderJobs() {
  const searchText = document.getElementById("search-input").value.toLowerCase();
  const typeFilter = document.getElementById("type-filter").value;
  const jobList = document.getElementById("job-list");

  const filteredJobs = jobs.filter(job => {
    const isApproved = job.status === "Approved";
    const matchesSearch =
      job.title.toLowerCase().includes(searchText) ||
      job.company.toLowerCase().includes(searchText);
    const matchesType = typeFilter === "All" || job.type === typeFilter;
    return isApproved && matchesSearch && matchesType;
  });

  if (filteredJobs.length === 0) {
    jobList.innerHTML = "<p class='subtext'>No matching jobs found.</p>";
    return;
  }

  jobList.innerHTML = filteredJobs
    .map(job => {
      const isSaved = savedJobIds.includes(job.id);
      const alreadyApplied = applications.some(app => app.jobId === job.id);

      return `
        <div class="job-card">
          <div>
            <div class="job-header">
              <h3>${job.title}</h3>
              <span class="badge badge-blue">${job.type}</span>
            </div>
            <div class="job-company">${job.company}</div>
            <div class="job-meta">Location: ${job.location} | Salary: ${job.salary}</div>
            <p class="job-desc">${job.description}</p>
          </div>
          <div class="job-actions">
            <button class="primary-btn" onclick="applyForJob(${job.id})" ${alreadyApplied ? "disabled" : ""}>
              ${alreadyApplied ? "Applied ✓" : "Apply Now"}
            </button>
            <button class="secondary-btn" onclick="toggleSaveJob(${job.id})">
              ${isSaved ? "Saved ★" : "Save Job ☆"}
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

// 6. Save / Bookmark Job
function toggleSaveJob(jobId) {
  if (savedJobIds.includes(jobId)) {
    savedJobIds = savedJobIds.filter(id => id !== jobId);
  } else {
    savedJobIds.push(jobId);
  }
  saveAllData();
  refreshUI();
}

// 7. Apply for a Job
function applyForJob(jobId) {
  if (!userProfile.name || !userProfile.skills) {
    alert("Please complete your Profile & Skills before applying!");
    showSection("profile-section");
    return;
  }

  const job = jobs.find(j => j.id === jobId);
  if (!job) return;

  const newApplication = {
    id: Date.now(),
    jobId: job.id,
    jobTitle: job.title,
    company: job.company,
    applicantName: userProfile.name,
    applicantSkills: userProfile.skills,
    status: "Applied",
    date: new Date().toISOString().split("T")[0]
  };

  applications.push(newApplication);
  saveAllData();
  alert("Application submitted for " + job.title + "!");
  refreshUI();
}

// 8. Render Tracker (Applications + Saved Jobs)
function renderTracker() {
  const tbody = document.getElementById("applications-table-body");
  if (applications.length === 0) {
    tbody.innerHTML = "<tr><td colspan='4'>You have not applied to any jobs yet.</td></tr>";
  } else {
    tbody.innerHTML = applications
      .map(app => {
        let badgeClass = "badge-blue";
        if (app.status === "Shortlisted") badgeClass = "badge-green";
        if (app.status === "Rejected") badgeClass = "badge-red";

        return `
          <tr>
            <td><strong>${app.jobTitle}</strong></td>
            <td>${app.company}</td>
            <td>${app.date}</td>
            <td><span class="badge ${badgeClass}">${app.status}</span></td>
          </tr>
        `;
      })
      .join("");
  }

  const savedContainer = document.getElementById("saved-jobs-list");
  const savedJobs = jobs.filter(j => savedJobIds.includes(j.id) && j.status === "Approved");

  if (savedJobs.length === 0) {
    savedContainer.innerHTML = "<p class='subtext'>No saved jobs yet.</p>";
  } else {
    savedContainer.innerHTML = savedJobs
      .map(job => `
        <div class="job-card">
          <div>
            <h3>${job.title}</h3>
            <div class="job-company">${job.company} — ${job.location}</div>
            <p class="job-desc">${job.salary}</p>
          </div>
          <div class="job-actions">
            <button class="primary-btn" onclick="applyForJob(${job.id})">Apply Now</button>
            <button class="secondary-btn" onclick="toggleSaveJob(${job.id})">Remove</button>
          </div>
        </div>
      `)
      .join("");
  }
}

// 9. Profile / Resume Management
function loadProfileForm() {
  document.getElementById("prof-name").value = userProfile.name;
  document.getElementById("prof-email").value = userProfile.email;
  document.getElementById("prof-skills").value = userProfile.skills;
  document.getElementById("prof-link").value = userProfile.link;
  document.getElementById("prof-bio").value = userProfile.bio;

  document.getElementById("prev-name").innerText = userProfile.name;
  document.getElementById("prev-email").innerText = userProfile.email;
  document.getElementById("prev-skills").innerText = userProfile.skills;
  document.getElementById("prev-link").innerText = userProfile.link || "Not provided";
  document.getElementById("prev-bio").innerText = userProfile.bio;
}

function saveProfile(event) {
  event.preventDefault();
  userProfile = {
    name: document.getElementById("prof-name").value.trim(),
    email: document.getElementById("prof-email").value.trim(),
    skills: document.getElementById("prof-skills").value.trim(),
    link: document.getElementById("prof-link").value.trim(),
    bio: document.getElementById("prof-bio").value.trim()
  };
  currentUser.name = userProfile.name;
  saveAllData();
  alert("Profile & Resume saved!");
  refreshUI();
}

// 10. Create / Post New Job
function postJob(event) {
  event.preventDefault();

  const newJob = {
    id: Date.now(),
    title: document.getElementById("job-title").value.trim(),
    company: document.getElementById("job-company").value.trim(),
    location: document.getElementById("job-location").value.trim(),
    type: document.getElementById("job-type").value,
    salary: document.getElementById("job-salary").value.trim(),
    description: document.getElementById("job-desc").value.trim(),
    status: "Pending"
  };

  jobs.push(newJob);
  saveAllData();
  event.target.reset();
  alert("Job submitted! An Admin can now approve it in the Admin Panel.");
  showSection("admin-section");
}

// 11. Admin Moderation Controls
function renderAdminPanel() {
  const isAdmin = currentUser.role === "admin";
  document.getElementById("admin-warning").style.display = isAdmin ? "none" : "block";
  document.getElementById("admin-controls").style.opacity = isAdmin ? "1" : "0.5";
  document.getElementById("admin-controls").style.pointerEvents = isAdmin ? "auto" : "none";

  // Render All Jobs for Moderation
  const adminJobsBody = document.getElementById("admin-jobs-body");
  adminJobsBody.innerHTML = jobs
    .map(job => `
      <tr>
        <td>${job.title}</td>
        <td>${job.company}</td>
        <td>${job.type}</td>
        <td>
          <span class="badge ${job.status === "Approved" ? "badge-green" : "badge-yellow"}">
            ${job.status}
          </span>
        </td>
        <td>
          ${job.status === "Pending" ? `<button class="success-btn" onclick="approveJob(${job.id})">Approve</button>` : ""}
          <button class="danger-btn" onclick="deleteJob(${job.id})">Delete</button>
        </td>
      </tr>
    `)
    .join("");

  // Render Applications for Status Updates
  const adminAppsBody = document.getElementById("admin-apps-body");
  adminAppsBody.innerHTML = applications
    .map(app => `
      <tr>
        <td>${app.applicantName}</td>
        <td>${app.applicantSkills}</td>
        <td>${app.jobTitle} (${app.company})</td>
        <td>
          <select onchange="updateAppStatus(${app.id}, this.value)" style="margin-bottom: 0; width: auto;">
            <option value="Applied" ${app.status === "Applied" ? "selected" : ""}>Applied</option>
            <option value="Shortlisted" ${app.status === "Shortlisted" ? "selected" : ""}>Shortlisted</option>
            <option value="Rejected" ${app.status === "Rejected" ? "selected" : ""}>Rejected</option>
          </select>
        </td>
      </tr>
    `)
    .join("");
}

function approveJob(jobId) {
  const job = jobs.find(j => j.id === jobId);
  if (job) job.status = "Approved";
  saveAllData();
  refreshUI();
}

function deleteJob(jobId) {
  jobs = jobs.filter(j => j.id !== jobId);
  savedJobIds = savedJobIds.filter(id => id !== jobId);
  saveAllData();
  refreshUI();
}

function updateAppStatus(appId, newStatus) {
  const app = applications.find(a => a.id === appId);
  if (app) app.status = newStatus;
  saveAllData();
  refreshUI();
}

// 12. Refresh All UI Elements
function refreshUI() {
  document.getElementById("current-user-label").innerText =
    `${currentUser.name} (${currentUser.role === "admin" ? "Admin" : "Job Seeker"})`;

  const approvedCount = jobs.filter(j => j.status === "Approved").length;
  document.getElementById("stat-jobs").innerText = approvedCount;
  document.getElementById("stat-saved").innerText = savedJobIds.length;
  document.getElementById("stat-applied").innerText = applications.length;

  renderJobs();
  renderTracker();
  loadProfileForm();
  renderAdminPanel();
}

// Initialize App on Page Load
refreshUI();