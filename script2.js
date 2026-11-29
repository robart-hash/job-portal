// 1. Default Sample Job Listings
const defaultJobs = [
  {
    id: 1,
    title: "Frontend Web Developer Intern",
    company: "Verdant Studio",
    location: "Remote",
    type: "Internship",
    salary: "₹20,000 / month",
    skills: ["HTML", "CSS", "JavaScript"],
    description: "Build clean, responsive user interfaces, craft accessible forms, and collaborate with product designers on client web apps.",
    status: "Approved"
  },
  {
    id: 2,
    title: "Junior Software Engineer (C++)",
    company: "Kestrel Systems",
    location: "Bengaluru, India",
    type: "Full-Time",
    salary: "₹8,00,000 / year",
    skills: ["C++", "Data Structures", "Git"],
    description: "Develop high-speed backend modules, optimize memory usage, and write clean unit-tested C++ code.",
    status: "Approved"
  },
  {
    id: 3,
    title: "Product Data Analyst",
    company: "Northstar Commerce",
    location: "Hyderabad, India",
    type: "Full-Time",
    salary: "₹6,50,000 / year",
    skills: ["Python", "SQL", "Excel"],
    description: "Turn user behavior logs into actionable weekly reports and help product managers improve checkout conversion.",
    status: "Approved"
  },
  {
    id: 4,
    title: "UI QA & Documentation Associate",
    company: "CedarWorks Cloud",
    location: "Remote",
    type: "Remote",
    salary: "₹25,000 / month",
    skills: ["HTML", "Testing", "Technical Writing"],
    description: "Test cross-browser layouts, log reproducible bug reports, and maintain developer onboarding guides.",
    status: "Pending" // Ready in Admin Panel for moderation demo
  }
];

// 2. Load Saved Browser State or Defaults
let jobs = JSON.parse(localStorage.getItem("cb_v2_jobs")) || defaultJobs;
let savedJobIds = JSON.parse(localStorage.getItem("cb_v2_saved")) || [1];
let applications = JSON.parse(localStorage.getItem("cb_v2_apps")) || [
  {
    id: 101,
    jobId: 2,
    jobTitle: "Junior Software Engineer (C++)",
    company: "Kestrel Systems",
    applicantName: "Demo Student",
    applicantSkills: "C++, HTML, CSS, JavaScript",
    status: "Shortlisted",
    date: "2026-11-18"
  }
];
let userProfile = JSON.parse(localStorage.getItem("cb_v2_profile")) || {
  name: "Demo Student",
  email: "student@university.edu",
  skills: "C++, HTML, CSS, JavaScript",
  link: "github.com/student-dev",
  bio: "Computer Science undergraduate focused on clean frontend web development and C++ problem solving."
};
let currentUser = JSON.parse(localStorage.getItem("cb_v2_user")) || {
  name: "Demo Student",
  role: "seeker"
};

function saveAllData() {
  localStorage.setItem("cb_v2_jobs", JSON.stringify(jobs));
  localStorage.setItem("cb_v2_saved", JSON.stringify(savedJobIds));
  localStorage.setItem("cb_v2_apps", JSON.stringify(applications));
  localStorage.setItem("cb_v2_profile", JSON.stringify(userProfile));
  localStorage.setItem("cb_v2_user", JSON.stringify(currentUser));
}

// 3. Toast Notification Helper
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.innerText = message;
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

// 4. Section Navigation
function showSection(sectionId, btnElement) {
  document.querySelectorAll(".page-section").forEach(sec => sec.style.display = "none");
  document.getElementById(sectionId).style.display = "block";

  if (btnElement) {
    document.querySelectorAll(".nav-btn").forEach(btn => btn.classList.remove("active"));
    btnElement.classList.add("active");
  }
  refreshUI();
}

// 5. Login / Register & Role Switch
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
    showToast("Password must be at least 4 characters.");
    return;
  }

  currentUser = { name, role };
  userProfile.name = name;
  userProfile.email = email;

  saveAllData();
  toggleAuthBox();
  showToast(`Signed in as ${name} (${role === "admin" ? "Admin" : "Job Seeker"})`);
  refreshUI();
}

function quickAdminSwitch() {
  currentUser.role = "admin";
  saveAllData();
  showToast("Admin Mode enabled!");
  refreshUI();
}

// 6. Helper: Render Skill Tags (Highlights skills matching user's profile)
function buildSkillTagsHTML(skillList) {
  const userSkillArray = userProfile.skills
    .split(",")
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);

  return skillList
    .map(skill => {
      const isMatch = userSkillArray.includes(skill.trim().toLowerCase());
      return `<span class="skill-tag ${isMatch ? "matched" : ""}">${skill}${isMatch ? " ✓" : ""}</span>`;
    })
    .join("");
}

// 7. Render Jobs + Search & Filter
function renderJobs() {
  const searchText = document.getElementById("search-input").value.toLowerCase();
  const typeFilter = document.getElementById("type-filter").value;
  const jobList = document.getElementById("job-list");

  const filteredJobs = jobs.filter(job => {
    const isApproved = job.status === "Approved";
    const skillsJoined = job.skills.join(" ").toLowerCase();
    const matchesSearch =
      job.title.toLowerCase().includes(searchText) ||
      job.company.toLowerCase().includes(searchText) ||
      skillsJoined.includes(searchText);
    const matchesType = typeFilter === "All" || job.type === typeFilter;
    return isApproved && matchesSearch && matchesType;
  });

  if (filteredJobs.length === 0) {
    jobList.innerHTML = "<p class='subtext'>No matching jobs found. Try clearing your search filter.</p>";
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
              <span class="badge badge-amber">${job.type}</span>
            </div>
            <div class="job-company">${job.company}</div>
            <div class="job-meta">${job.location} • <strong>${job.salary}</strong></div>
            <p class="job-desc">${job.description}</p>
            <div class="skills-row">${buildSkillTagsHTML(job.skills)}</div>
          </div>
          <div class="job-actions">
            <button class="primary-btn" onclick="applyForJob(${job.id})" ${alreadyApplied ? "disabled" : ""}>
              ${alreadyApplied ? "Applied ✓" : "Apply Now"}
            </button>
            <button class="secondary-btn" onclick="toggleSaveJob(${job.id})">
              ${isSaved ? "Saved ★" : "Save ☆"}
            </button>
            <button class="secondary-btn" onclick="openJobModal(${job.id})">Details</button>
          </div>
        </div>
      `;
    })
    .join("");
}

// 8. Job Details Modal Popup
function openJobModal(jobId) {
  const job = jobs.find(j => j.id === jobId);
  if (!job) return;

  const isSaved = savedJobIds.includes(job.id);
  const alreadyApplied = applications.some(app => app.jobId === job.id);

  document.getElementById("modal-type").innerText = job.type;
  document.getElementById("modal-title").innerText = job.title;
  document.getElementById("modal-company").innerText = job.company;
  document.getElementById("modal-location").innerText = job.location;
  document.getElementById("modal-salary").innerText = job.salary;
  document.getElementById("modal-skills").innerHTML = buildSkillTagsHTML(job.skills);
  document.getElementById("modal-desc").innerText = job.description;

  const applyBtn = document.getElementById("modal-apply-btn");
  applyBtn.innerText = alreadyApplied ? "Applied ✓" : "Apply Now";
  applyBtn.disabled = alreadyApplied;
  applyBtn.onclick = () => {
    applyForJob(job.id);
    closeModal();
  };

  const saveBtn = document.getElementById("modal-save-btn");
  saveBtn.innerText = isSaved ? "Remove Bookmark" : "Save Job ☆";
  saveBtn.onclick = () => {
    toggleSaveJob(job.id);
    openJobModal(job.id);
  };

  document.getElementById("job-modal").style.display = "flex";
}

function closeModal() {
  document.getElementById("job-modal").style.display = "none";
}

function closeModalOnBg(event) {
  if (event.target.id === "job-modal") closeModal();
}

// 9. Bookmark & Apply Actions
function toggleSaveJob(jobId) {
  if (savedJobIds.includes(jobId)) {
    savedJobIds = savedJobIds.filter(id => id !== jobId);
    showToast("Removed from saved jobs.");
  } else {
    savedJobIds.push(jobId);
    showToast("Job saved to your bookmarks!");
  }
  saveAllData();
  refreshUI();
}

function applyForJob(jobId) {
  if (!userProfile.name || !userProfile.skills) {
    showToast("Please complete your profile skills first!");
    showSection("profile-section");
    return;
  }

  const job = jobs.find(j => j.id === jobId);
  if (!job) return;

  applications.push({
    id: Date.now(),
    jobId: job.id,
    jobTitle: job.title,
    company: job.company,
    applicantName: userProfile.name,
    applicantSkills: userProfile.skills,
    status: "Applied",
    date: new Date().toISOString().split("T")[0]
  });

  saveAllData();
  showToast(`Application sent to ${job.company}!`);
  refreshUI();
}

function withdrawApplication(appId) {
  applications = applications.filter(app => app.id !== appId);
  saveAllData();
  showToast("Application withdrawn.");
  refreshUI();
}

// 10. Render Tracker & Saved Jobs
function renderTracker() {
  const tbody = document.getElementById("applications-table-body");
  if (applications.length === 0) {
    tbody.innerHTML = "<tr><td colspan='5'>No applications submitted yet.</td></tr>";
  } else {
    tbody.innerHTML = applications
      .map(app => {
        let badgeClass = "badge-stone";
        if (app.status === "Shortlisted") badgeClass = "badge-green";
        if (app.status === "Rejected") badgeClass = "badge-red";

        return `
          <tr>
            <td><strong>${app.jobTitle}</strong></td>
            <td>${app.company}</td>
            <td>${app.date}</td>
            <td><span class="badge ${badgeClass}">${app.status}</span></td>
            <td><button class="secondary-btn" onclick="withdrawApplication(${app.id})">Withdraw</button></td>
          </tr>
        `;
      })
      .join("");
  }

  const savedContainer = document.getElementById("saved-jobs-list");
  const savedJobs = jobs.filter(j => savedJobIds.includes(j.id) && j.status === "Approved");

  if (savedJobs.length === 0) {
    savedContainer.innerHTML = "<p class='subtext'>No bookmarked jobs yet.</p>";
  } else {
    savedContainer.innerHTML = savedJobs
      .map(job => {
        const alreadyApplied = applications.some(app => app.jobId === job.id);
        return `
          <div class="job-card">
            <div>
              <h3>${job.title}</h3>
              <div class="job-company">${job.company} • ${job.location}</div>
              <p class="job-desc">${job.salary}</p>
            </div>
            <div class="job-actions">
              <button class="primary-btn" onclick="applyForJob(${job.id})" ${alreadyApplied ? "disabled" : ""}>
                ${alreadyApplied ? "Applied ✓" : "Apply Now"}
              </button>
              <button class="secondary-btn" onclick="toggleSaveJob(${job.id})">Remove</button>
            </div>
          </div>
        `;
      })
      .join("");
  }
}

// 11. Profile & Resume Management
function loadProfileForm() {
  document.getElementById("prof-name").value = userProfile.name;
  document.getElementById("prof-email").value = userProfile.email;
  document.getElementById("prof-skills").value = userProfile.skills;
  document.getElementById("prof-link").value = userProfile.link;
  document.getElementById("prof-bio").value = userProfile.bio;

  document.getElementById("prev-name").innerText = userProfile.name;
  document.getElementById("prev-email").innerText = userProfile.email;
  document.getElementById("prev-link").innerText = userProfile.link || "Not provided";
  document.getElementById("prev-bio").innerText = userProfile.bio;

  const skillPills = userProfile.skills
    .split(",")
    .map(s => s.trim())
    .filter(Boolean)
    .map(s => `<span class="skill-tag matched">${s}</span>`)
    .join("");
  document.getElementById("prev-skills-tags").innerHTML = skillPills || "<span class='subtext'>No skills added</span>";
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
  showToast("Candidate profile & skills updated!");
  refreshUI();
}

// 12. Post a New Job
function postJob(event) {
  event.preventDefault();
  const rawSkills = document.getElementById("job-skills").value;
  const skillsArray = rawSkills.split(",").map(s => s.trim()).filter(Boolean);

  jobs.push({
    id: Date.now(),
    title: document.getElementById("job-title").value.trim(),
    company: document.getElementById("job-company").value.trim(),
    location: document.getElementById("job-location").value.trim(),
    type: document.getElementById("job-type").value,
    salary: document.getElementById("job-salary").value.trim(),
    skills: skillsArray.length ? skillsArray : ["General"],
    description: document.getElementById("job-desc").value.trim(),
    status: "Pending"
  });

  saveAllData();
  event.target.reset();
  showToast("Job submitted! Approve it in the Admin Panel.");
  showSection("admin-section");
}

// 13. Admin Moderation Panel
function renderAdminPanel() {
  const isAdmin = currentUser.role === "admin";
  document.getElementById("admin-warning").style.display = isAdmin ? "none" : "flex";
  document.getElementById("admin-controls").style.opacity = isAdmin ? "1" : "0.45";
  document.getElementById("admin-controls").style.pointerEvents = isAdmin ? "auto" : "none";

  document.getElementById("admin-jobs-body").innerHTML = jobs
    .map(job => `
      <tr>
        <td><strong>${job.title}</strong></td>
        <td>${job.company}</td>
        <td>${job.type}</td>
        <td>
          <span class="badge ${job.status === "Approved" ? "badge-green" : "badge-amber"}">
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

  document.getElementById("admin-apps-body").innerHTML = applications
    .map(app => `
      <tr>
        <td><strong>${app.applicantName}</strong></td>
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
  showToast("Job approved and published live!");
  refreshUI();
}

function deleteJob(jobId) {
  jobs = jobs.filter(j => j.id !== jobId);
  savedJobIds = savedJobIds.filter(id => id !== jobId);
  saveAllData();
  showToast("Job listing deleted.");
  refreshUI();
}

function updateAppStatus(appId, newStatus) {
  const app = applications.find(a => a.id === appId);
  if (app) app.status = newStatus;
  saveAllData();
  showToast(`Applicant marked as ${newStatus}`);
  refreshUI();
}

function resetDemoData() {
  localStorage.removeItem("cb_v2_jobs");
  localStorage.removeItem("cb_v2_saved");
  localStorage.removeItem("cb_v2_apps");
  localStorage.removeItem("cb_v2_profile");
  localStorage.removeItem("cb_v2_user");
  location.reload();
}

// 14. Refresh UI
function refreshUI() {
  document.getElementById("current-user-label").innerText =
    `${currentUser.name} (${currentUser.role === "admin" ? "Admin" : "Job Seeker"})`;

  document.getElementById("stat-jobs").innerText = jobs.filter(j => j.status === "Approved").length;
  document.getElementById("stat-saved").innerText = savedJobIds.length;
  document.getElementById("stat-applied").innerText = applications.length;

  renderJobs();
  renderTracker();
  loadProfileForm();
  renderAdminPanel();
}

refreshUI();