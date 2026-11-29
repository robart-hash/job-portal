// 1. Default Data
const starterJobs = [
  {
    id: 1,
    title: "Frontend Web Developer Intern",
    company: "Verdant Studio",
    place: "Bengaluru",
    type: "Internship",
    pay: "₹20,000 / month",
    skills: ["HTML", "CSS", "Web Design"],
    desc: "Build clean web pages using HTML and CSS and test them across mobile screens.",
    status: "Approved"
  },
  {
    id: 2,
    title: "Junior C++ Software Developer",
    company: "Kestrel Systems",
    place: "Bengaluru",
    type: "Full-Time",
    pay: "₹8,00,000 / year",
    skills: ["C++", "DSA", "Git"],
    desc: "Write fast C++ programs, solve data structure tasks, and work with senior engineers.",
    status: "Approved"
  },
  {
    id: 3,
    title: "Junior Data Analyst",
    company: "Northstar Shop",
    place: "Hyderabad",
    type: "Full-Time",
    pay: "₹6,50,000 / year",
    skills: ["Excel", "SQL", "Python"],
    desc: "Check daily sales numbers, build simple reports, and help teams spot trends.",
    status: "Approved"
  },
  {
    id: 4,
    title: "Website Tester & Help Writer",
    company: "CedarWorks",
    place: "Work From Home",
    type: "Remote",
    pay: "₹25,000 / month",
    skills: ["HTML", "Testing", "Writing"],
    desc: "Test website buttons, report broken layouts, and write easy help guides.",
    status: "Approved"
  },
  {
    id: 5,
    title: "C++ Backend Trainee",
    company: "Apex Labs",
    place: "Pune",
    type: "Full-Time",
    pay: "₹6,00,000 / year",
    skills: ["C++", "Linux"],
    desc: "Assist the core server team with testing and basic C++ modules.",
    status: "Pending" // Shows up in Admin tab ready to be approved
  }
];

let jobs = JSON.parse(localStorage.getItem("wb_jobs")) || starterJobs;
let savedIds = JSON.parse(localStorage.getItem("wb_saved")) || [1];
let applications = JSON.parse(localStorage.getItem("wb_apps")) || [
  {
    id: 101,
    jobId: 2,
    title: "Junior C++ Software Developer",
    company: "Kestrel Systems",
    applicant: "Robart Phukan",
    skills: "C++, HTML, CSS, DSA",
    date: "2026-11-18",
    status: "Selected"
  }
];
let resume = JSON.parse(localStorage.getItem("wb_resume")) || {
  name: "Robart Phukan",
  email: "robart.cse@university.edu",
  skills: "C++, HTML, CSS, DSA, Git",
  link: "github.com/Robart-Rave",
  about: "First-year B.Tech Computer Science student. I build clean websites with HTML & CSS and solve C++ problems."
};
let user = JSON.parse(localStorage.getItem("wb_user")) || {
  name: "Robart Phukan",
  role: "seeker"
};
let selectedJobId = null;

function saveData() {
  localStorage.setItem("wb_jobs", JSON.stringify(jobs));
  localStorage.setItem("wb_saved", JSON.stringify(savedIds));
  localStorage.setItem("wb_apps", JSON.stringify(applications));
  localStorage.setItem("wb_resume", JSON.stringify(resume));
  localStorage.setItem("wb_user", JSON.stringify(user));
}

// 2. Simple Toast Message
function showToast(text) {
  const toast = document.getElementById("toast");
  toast.innerText = text;
  toast.style.display = "block";
  setTimeout(function () {
    toast.style.display = "none";
  }, 2400);
}

// 3. Switch Pages
function showPage(pageId) {
  const pages = document.querySelectorAll(".page");
  pages.forEach(function (p) {
    p.style.display = "none";
  });
  document.getElementById(pageId).style.display = "block";

  const buttons = document.querySelectorAll(".menu-btn");
  buttons.forEach(function (btn) {
    btn.classList.remove("active");
    if (btn.getAttribute("data-page") === pageId) {
      btn.classList.add("active");
    }
  });
}

// 4. Open & Close Popups
function openModal(id) {
  document.getElementById(id).style.display = "flex";
}

function closeModal(id) {
  document.getElementById(id).style.display = "none";
}

function bgClose(event, id) {
  if (event.target.id === id) {
    closeModal(id);
  }
}

// 5. Login / Switch Role
function loginUser(event) {
  event.preventDefault();
  user.name = document.getElementById("login-name").value.trim();
  user.role = document.getElementById("login-role").value;
  resume.name = user.name;
  resume.email = document.getElementById("login-email").value.trim();

  saveData();
  closeModal("login-modal");
  showToast("Logged in as " + user.name);
  updateScreen();
}

function enableAdmin() {
  user.role = "admin";
  saveData();
  showToast("Admin mode turned on!");
  updateScreen();
}

// 6. Render Jobs with Search & Type Filter
function renderJobs() {
  const keyword = document.getElementById("search-box").value.toLowerCase();
  const typeVal = document.getElementById("type-select").value;
  const container = document.getElementById("jobs-container");

  const list = jobs.filter(function (job) {
    if (job.status !== "Approved") return false;
    const textMatch =
      job.title.toLowerCase().includes(keyword) ||
      job.company.toLowerCase().includes(keyword) ||
      job.skills.join(" ").toLowerCase().includes(keyword);
    const typeMatch = typeVal === "All" || job.type === typeVal;
    return textMatch && typeMatch;
  });

  if (list.length === 0) {
    container.innerHTML = "<p class='sub'>No jobs matched your search.</p>";
    return;
  }

  container.innerHTML = list
    .map(function (job) {
      const isSaved = savedIds.includes(job.id);
      const isApplied = applications.some(function (a) {
        return a.jobId === job.id;
      });
      const skillTags = job.skills
        .map(function (s) {
          return `<span class="skill-pill">${s}</span>`;
        })
        .join("");

      return `
        <div class="job-row">
          <div class="job-info">
            <div class="job-title-row">
              <h3>${job.title}</h3>
              <span class="tag tag-yellow">${job.type}</span>
            </div>
            <p class="company-line">${job.company} • ${job.place} • <strong>${job.pay}</strong></p>
            <p class="job-desc">${job.desc}</p>
            <div class="skill-row">${skillTags}</div>
          </div>
          <div class="btn-group">
            <button class="btn btn-black" onclick="openApply(${job.id})" ${isApplied ? "disabled" : ""}>
              ${isApplied ? "Applied ✓" : "Apply"}
            </button>
            <button class="btn ${isSaved ? "btn-blue" : "btn-white"}" onclick="toggleSave(${job.id})">
              ${isSaved ? "Saved ★" : "Save ☆"}
            </button>
            <button class="btn btn-white" onclick="openDetails(${job.id})">Details</button>
          </div>
        </div>
      `;
    })
    .join("");
}

// 7. Save & Apply Actions
function toggleSave(jobId) {
  if (savedIds.includes(jobId)) {
    savedIds = savedIds.filter(function (id) {
      return id !== jobId;
    });
    showToast("Removed from saved jobs.");
  } else {
    savedIds.push(jobId);
    showToast("Job saved!");
  }
  saveData();
  updateScreen();
}

function openApply(jobId) {
  const job = jobs.find(function (j) {
    return j.id === jobId;
  });
  if (!job) return;

  selectedJobId = jobId;
  document.getElementById("apply-job-heading").innerText = "Apply: " + job.title;
  document.getElementById("apply-name").value = resume.name;
  document.getElementById("apply-email").value = resume.email;
  openModal("apply-modal");
}

function submitApply(event) {
  event.preventDefault();
  const job = jobs.find(function (j) {
    return j.id === selectedJobId;
  });
  if (!job) return;

  applications.push({
    id: Date.now(),
    jobId: job.id,
    title: job.title,
    company: job.company,
    applicant: document.getElementById("apply-name").value.trim(),
    skills: resume.skills,
    date: new Date().toISOString().split("T")[0],
    status: "Applied"
  });

  saveData();
  document.getElementById("apply-note").value = "";
  closeModal("apply-modal");
  showToast("Application sent to " + job.company + "!");
  updateScreen();
}

function cancelApply(appId) {
  applications = applications.filter(function (a) {
    return a.id !== appId;
  });
  saveData();
  showToast("Application cancelled.");
  updateScreen();
}

function openDetails(jobId) {
  const job = jobs.find(function (j) {
    return j.id === jobId;
  });
  if (!job) return;

  const isApplied = applications.some(function (a) {
    return a.jobId === job.id;
  });

  document.getElementById("det-title").innerText = job.title;
  document.getElementById("det-company").innerText = job.company + " • " + job.place + " • " + job.pay;
  document.getElementById("det-desc").innerText = job.desc;
  document.getElementById("det-skills").innerHTML = job.skills
    .map(function (s) {
      return `<span class="skill-pill">${s}</span>`;
    })
    .join("");

  const applyBtn = document.getElementById("det-apply-btn");
  applyBtn.innerText = isApplied ? "Applied ✓" : "Apply Now";
  applyBtn.disabled = isApplied;
  applyBtn.onclick = function () {
    closeModal("details-modal");
    openApply(job.id);
  };

  openModal("details-modal");
}

// 8. Render Saved & Applied Page
function renderSavedAndApplied() {
  const tbody = document.getElementById("applied-table");
  if (applications.length === 0) {
    tbody.innerHTML = "<tr><td colspan='5'>You have not applied to any jobs yet.</td></tr>";
  } else {
    tbody.innerHTML = applications
      .map(function (app) {
        let tagColor = "tag-yellow";
        if (app.status === "Selected") tagColor = "tag-green";
        if (app.status === "Rejected") tagColor = "tag-red";

        return `
          <tr>
            <td><strong>${app.title}</strong></td>
            <td>${app.company}</td>
            <td>${app.date}</td>
            <td><span class="tag ${tagColor}">${app.status}</span></td>
            <td><button class="btn btn-red btn-sm" onclick="cancelApply(${app.id})">Cancel</button></td>
          </tr>
        `;
      })
      .join("");
  }

  const savedBox = document.getElementById("saved-container");
  const savedJobs = jobs.filter(function (j) {
    return savedIds.includes(j.id) && j.status === "Approved";
  });

  if (savedJobs.length === 0) {
    savedBox.innerHTML = "<p class='sub'>No saved jobs yet.</p>";
  } else {
    savedBox.innerHTML = savedJobs
      .map(function (job) {
        const isApplied = applications.some(function (a) {
          return a.jobId === job.id;
        });
        return `
          <div class="job-row">
            <div class="job-info">
              <h3>${job.title}</h3>
              <p class="company-line">${job.company} • ${job.place} • ${job.pay}</p>
            </div>
            <div class="btn-group">
              <button class="btn btn-black" onclick="openApply(${job.id})" ${isApplied ? "disabled" : ""}>
                ${isApplied ? "Applied ✓" : "Apply"}
              </button>
              <button class="btn btn-white" onclick="toggleSave(${job.id})">Remove</button>
            </div>
          </div>
        `;
      })
      .join("");
  }
}

// 9. Resume Management
function renderResume() {
  document.getElementById("res-name").value = resume.name;
  document.getElementById("res-email").value = resume.email;
  document.getElementById("res-skills").value = resume.skills;
  document.getElementById("res-link").value = resume.link;
  document.getElementById("res-about").value = resume.about;

  document.getElementById("view-name").innerText = resume.name;
  document.getElementById("view-email").innerText = resume.email;
  document.getElementById("view-link").innerText = resume.link || "Not added";
  document.getElementById("view-about").innerText = resume.about;

  document.getElementById("view-skills").innerHTML = resume.skills
    .split(",")
    .map(function (s) {
      return s.trim();
    })
    .filter(Boolean)
    .map(function (s) {
      return `<span class="skill-pill">${s}</span>`;
    })
    .join("");
}

function saveResume(event) {
  event.preventDefault();
  resume.name = document.getElementById("res-name").value.trim();
  resume.email = document.getElementById("res-email").value.trim();
  resume.skills = document.getElementById("res-skills").value.trim();
  resume.link = document.getElementById("res-link").value.trim();
  resume.about = document.getElementById("res-about").value.trim();
  user.name = resume.name;

  saveData();
  showToast("Resume updated!");
  updateScreen();
}

// 10. Post a Job
function addJob(event) {
  event.preventDefault();
  const skillList = document
    .getElementById("post-skills")
    .value.split(",")
    .map(function (s) {
      return s.trim();
    })
    .filter(Boolean);

  jobs.push({
    id: Date.now(),
    title: document.getElementById("post-title").value.trim(),
    company: document.getElementById("post-company").value.trim(),
    place: document.getElementById("post-place").value.trim(),
    type: document.getElementById("post-type").value,
    pay: document.getElementById("post-pay").value.trim(),
    skills: skillList.length ? skillList : ["General"],
    desc: document.getElementById("post-desc").value.trim(),
    status: "Pending"
  });

  saveData();
  event.target.reset();
  showToast("Job posted! Approve it in Admin.");
  updateScreen();
  showPage("page-admin");
}

// 11. Admin Controls
function renderAdmin() {
  const isAdmin = user.role === "admin";
  document.getElementById("admin-notice").style.display = isAdmin ? "none" : "block";
  document.getElementById("quick-admin-btn").style.display = isAdmin ? "none" : "inline-block";
  document.getElementById("admin-area").style.opacity = isAdmin ? "1" : "0.45";
  document.getElementById("admin-area").style.pointerEvents = isAdmin ? "auto" : "none";

  document.getElementById("admin-jobs-table").innerHTML = jobs
    .map(function (job) {
      return `
        <tr>
          <td><strong>${job.title}</strong></td>
          <td>${job.company}</td>
          <td>${job.type}</td>
          <td><span class="tag ${job.status === "Approved" ? "tag-green" : "tag-yellow"}">${job.status}</span></td>
          <td>
            ${job.status === "Pending" ? `<button class="btn btn-blue btn-sm" onclick="approveJob(${job.id})">Approve</button>` : ""}
            <button class="btn btn-red btn-sm" onclick="deleteJob(${job.id})">Delete</button>
          </td>
        </tr>
      `;
    })
    .join("");

  document.getElementById("admin-apps-table").innerHTML = applications
    .map(function (app) {
      return `
        <tr>
          <td><strong>${app.applicant}</strong></td>
          <td>${app.skills}</td>
          <td>${app.title}</td>
          <td>
            <select onchange="setAppStatus(${app.id}, this.value)" style="margin: 0; width: auto;">
              <option value="Applied" ${app.status === "Applied" ? "selected" : ""}>Applied</option>
              <option value="Selected" ${app.status === "Selected" ? "selected" : ""}>Selected</option>
              <option value="Rejected" ${app.status === "Rejected" ? "selected" : ""}>Rejected</option>
            </select>
          </td>
        </tr>
      `;
    })
    .join("");
}

function approveJob(id) {
  const job = jobs.find(function (j) {
    return j.id === id;
  });
  if (job) job.status = "Approved";
  saveData();
  showToast("Job approved and live!");
  updateScreen();
}

function deleteJob(id) {
  jobs = jobs.filter(function (j) {
    return j.id !== id;
  });
  savedIds = savedIds.filter(function (sid) {
    return sid !== id;
  });
  saveData();
  showToast("Job deleted.");
  updateScreen();
}

function setAppStatus(id, status) {
  const app = applications.find(function (a) {
    return a.id === id;
  });
  if (app) app.status = status;
  saveData();
  showToast("Status changed to " + status);
  updateScreen();
}

function resetDemo() {
  localStorage.clear();
  location.reload();
}

// 12. Update Everything on Screen
function updateScreen() {
  document.getElementById("sidebar-name").innerText = user.name;
  document.getElementById("sidebar-role").innerText =
    user.role === "admin" ? "Role: Admin" : "Role: Job Seeker";

  document.getElementById("count-jobs").innerText = jobs.filter(function (j) {
    return j.status === "Approved";
  }).length;
  document.getElementById("count-saved").innerText = savedIds.length;
  document.getElementById("count-applied").innerText = applications.length;

  renderJobs();
  renderSavedAndApplied();
  renderResume();
  renderAdmin();
}

updateScreen();