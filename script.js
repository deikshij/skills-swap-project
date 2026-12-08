
// Sample Mentors Data
let mentors = [
  {
    id: "m1",
    username: "priya_css",
    name: "Priya Nair",
    bio: "UI/UX Developer with 4+ years building responsive websites with modern CSS, Flexbox, and Grid.",
    coinBalance: 450,
    ratingAvg: 4.9,
    completedSessions: 14,
    teachingSkills: [
      { skillName: "CSS", level: "Advanced", isVerified: true },
      { skillName: "HTML5", level: "Advanced", isVerified: true }
    ],
    reviews: [
      { learnerName: "Karthik", rating: 5, comment: "Explained CSS Grid clearly with live examples!" }
    ]
  },
  {
    id: "m2",
    username: "rahul_py",
    name: "Rahul Verma",
    bio: "Data Analyst helping beginners master Python programming, Pandas, and automation.",
    coinBalance: 300,
    ratingAvg: 4.7,
    completedSessions: 9,
    teachingSkills: [
      { skillName: "Python", level: "Intermediate", isVerified: true },
      { skillName: "SQL", level: "Beginner", isVerified: false }
    ],
    reviews: [
      { learnerName: "Ananya", rating: 5, comment: "Very patient mentor. Learned Python basics in one session." }
    ]
  },
  {
    id: "m3",
    username: "sneha_ui",
    name: "Sneha Rao",
    bio: "Product Designer teaching Figma prototyping, wireframing, and design systems.",
    coinBalance: 600,
    ratingAvg: 5.0,
    completedSessions: 21,
    teachingSkills: [
      { skillName: "Figma", level: "Advanced", isVerified: true },
      { skillName: "JavaScript", level: "Intermediate", isVerified: true }
    ],
    reviews: [
      { learnerName: "Vikram", rating: 5, comment: "Amazing session! Built a full app wireframe together." }
    ]
  }
];

// Skill Verification Quiz Questions
const quizQuestions = [
  { q: "What is the best approach to write clean, maintainable work in this skill?", options: ["Follow modular best practices", "Hardcode everything", "Skip testing", "Ignore errors"], answer: 0 },
  { q: "How should you troubleshoot an unexpected bug or issue?", options: ["Isolate the problem and test step-by-step", "Delete random files", "Ignore logs", "Guess without checking"], answer: 0 },
  { q: "Why is structured documentation important?", options: ["Helps others understand and scale work", "Slows down development", "Never needed", "Replaces practice"], answer: 0 },
  { q: "How do you make a 1-on-1 teaching session effective?", options: ["Use simple real-world examples", "Rush through complex jargon", "Skip learner questions", "Avoid live practice"], answer: 0 },
  { q: "What leads to true mastery of a skill?", options: ["Building hands-on projects", "Memorizing theory only", "Avoiding feedback", "Never practicing"], answer: 0 }
];

// Application State
let currentUser = null;
let sessions = [];
let notifications = ["Welcome to SkillSwap! You earned 100 free starter Skill Coins."];
let selectedMentor = null;
let selectedSkill = "";
let verifyingSkillIndex = null;
let activeSessionId = null;
let reviewingSessionId = null;

// 1. OTP AUTHENTICATION
document.getElementById("phone-form").addEventListener("submit", (e) => {
  e.preventDefault();
  document.getElementById("phone-form").classList.add("hidden");
  document.getElementById("otp-form").classList.remove("hidden");
});

document.getElementById("otp-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const otp = document.getElementById("otp-input").value.trim();
  if (otp.length < 4) return alert("Enter a 6-digit OTP (e.g., 123456)");
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("onboarding-screen").classList.remove("hidden");
});

// 2. PROFILE CREATION
document.getElementById("profile-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const photoFile = document.getElementById("reg-photo").files[0];
  const photoUrl = photoFile ? URL.createObjectURL(photoFile) : "";

  currentUser = {
    username: document.getElementById("reg-username").value.trim().toLowerCase(),
    name: document.getElementById("reg-name").value.trim(),
    bio: document.getElementById("reg-bio").value.trim(),
    photoUrl,
    coinBalance: 100,
    completedSessions: 0,
    teachingSkills: [
      {
        skillName: document.getElementById("reg-teach").value.trim(),
        level: document.getElementById("reg-level").value,
        isVerified: false
      }
    ],
    interestedSkills: document.getElementById("reg-learn").value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  };

  document.getElementById("onboarding-screen").classList.add("hidden");
  document.getElementById("main-app").classList.remove("hidden");
  renderAll();
});

// TAB SWITCHING
document.querySelectorAll(".nav-link").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    showTab(btn.dataset.tab);
  });
});

function showTab(tabName) {
  ["explore", "dashboard", "chat"].forEach((t) => {
    document.getElementById(`tab-${t}`).classList.add("hidden");
  });
  document.getElementById(`tab-${tabName}`).classList.remove("hidden");
}

document.getElementById("logout-btn").addEventListener("click", () => location.reload());

// RENDER FUNCTIONS
function renderAll() {
  document.getElementById("nav-coins").textContent = currentUser.coinBalance;
  renderMentors();
  renderDashboard();
  renderNotifications();
}

function createMentorCardHTML(m) {
  const latestReview = m.reviews.length
    ? `<div class="review-snippet">"${m.reviews[m.reviews.length - 1].comment}" — <strong>${m.reviews[m.reviews.length - 1].learnerName}</strong></div>`
    : "";

  const skillsHTML = m.teachingSkills
    .map(
      (s) => `
      <div class="skill-row">
        <span>
          <strong>${s.skillName}</strong> (${s.level})
          ${s.isVerified ? '<span class="verified-tag">✔ Verified</span>' : ""}
        </span>
        <button class="btn btn-primary btn-sm" onclick="openRequestModal('${m.id}', '${s.skillName}')">Request</button>
      </div>`
    )
    .join("");

  return `
    <div class="card">
      <div class="mentor-header">
        <div>
          <h3>${m.name}</h3>
          <p class="muted">@${m.username}</p>
        </div>
        <span class="rating-badge">★ ${m.ratingAvg} (${m.reviews.length})</span>
      </div>
      <p class="bio-text">${m.bio}</p>
      <p class="muted">Completed Sessions: ${m.completedSessions} • Coins: ${m.coinBalance}</p>
      <div class="mt-10">${skillsHTML}</div>
      ${latestReview}
    </div>
  `;
}

function renderMentors() {
  // AI Recommendations matching interestedSkills
  const recommended = mentors.filter((m) =>
    m.teachingSkills.some((ts) =>
      currentUser.interestedSkills.some((is) => ts.skillName.toLowerCase().includes(is.toLowerCase()))
    )
  );
  const recList = recommended.length ? recommended : mentors;
  document.getElementById("ai-recommendations").innerHTML = recList.map(createMentorCardHTML).join("");

  // Search & Filters
  const search = document.getElementById("filter-search").value.toLowerCase();
  const level = document.getElementById("filter-level").value;
  const minRating = Number(document.getElementById("filter-rating").value);
  const onlyVerified = document.getElementById("filter-verified").checked;

  const filtered = mentors.filter((m) => {
    const matchSkill = !search || m.teachingSkills.some((s) => s.skillName.toLowerCase().includes(search));
    const matchLevel = level === "All" || m.teachingSkills.some((s) => s.level === level);
    const matchRating = m.ratingAvg >= minRating;
    const matchVerified = !onlyVerified || m.teachingSkills.some((s) => s.isVerified);
    return matchSkill && matchLevel && matchRating && matchVerified;
  });

  document.getElementById("all-mentors").innerHTML = filtered.length
    ? filtered.map(createMentorCardHTML).join("")
    : `<p class="muted">No mentors match your filter criteria.</p>`;
}

["filter-search", "filter-level", "filter-rating", "filter-verified"].forEach((id) => {
  document.getElementById(id).addEventListener("input", renderMentors);
});

function renderDashboard() {
  document.getElementById("dash-name").textContent = currentUser.name;
  document.getElementById("dash-meta").textContent = `@${currentUser.username} • ${currentUser.completedSessions} Sessions Completed`;
  document.getElementById("dash-bio").textContent = currentUser.bio;

  if (currentUser.photoUrl) {
    const img = document.getElementById("dash-avatar");
    img.src = currentUser.photoUrl;
    img.classList.remove("hidden");
    document.getElementById("dash-initials").classList.add("hidden");
  } else {
    document.getElementById("dash-initials").textContent = currentUser.name[0].toUpperCase();
  }

  // User Teaching Skills & Verification Actions
  document.getElementById("user-skills-list").innerHTML = currentUser.teachingSkills
    .map(
      (s, idx) => `
      <div class="session-item">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong>${s.skillName} (${s.level})</strong>
          ${s.isVerified ? '<span class="verified-tag">✔ Verified</span>' : '<span class="unverified-tag">Unverified</span>'}
        </div>
        ${
          !s.isVerified
            ? `<div class="inline-form mt-10">
                <button class="btn btn-primary btn-sm" onclick="openQuizModal(${idx})">Take AI Quiz</button>
                <label class="btn btn-outline btn-sm" style="margin:0; cursor:pointer;">
                  Upload Cert <input type="file" class="hidden" onchange="verifyByCert(${idx}, this)" />
                </label>
              </div>`
            : ""
        }
      </div>`
    )
    .join("");

  // AI Career Skill Suggestions
  const suggestions = ["System Design", "TypeScript", "Cloud Deployment", "UI/UX Principles"];
  document.getElementById("ai-career-tags").innerHTML = suggestions
    .map((sk) => `<span class="ai-tag">+ ${sk}</span>`)
    .join("");

  // Sessions List
  const sessionsEl = document.getElementById("sessions-list");
  if (!sessions.length) {
    sessionsEl.innerHTML = `<p class="muted">No session requests yet. Explore mentors to send a request!</p>`;
    return;
  }

  sessionsEl.innerHTML = sessions
    .map(
      (s) => `
      <div class="session-item">
        <div style="display:flex; justify-content:space-between;">
          <strong>${s.skill} with ${s.mentorName}</strong>
          <span class="unverified-tag">${s.status.toUpperCase()}</span>
        </div>
        <p class="muted">Preferred Time: ${s.preferredTime}</p>
        ${
          s.status === "pending"
            ? `<p class="muted mt-10">🔒 Chat locked until mentor accepts.</p>
               <button class="btn btn-success btn-sm mt-10" onclick="acceptSession('${s.id}')">Simulate Mentor Accept</button>`
            : ""
        }
        ${
          s.status === "accepted"
            ? `<div class="inline-form mt-10">
                <button class="btn btn-primary btn-sm" onclick="openChat('${s.id}')">Open Chat &amp; Meet</button>
                <button class="btn btn-warning btn-sm" onclick="completeSession('${s.id}')">Confirm Completed</button>
              </div>`
            : ""
        }
      </div>`
    )
    .join("");
}

function renderNotifications() {
  document.getElementById("notifications-list").innerHTML = notifications
    .map((n) => `<div class="notif-item">${n}</div>`)
    .join("");
}

// ADD SKILL & VERIFICATION
document.getElementById("add-skill-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const skillName = document.getElementById("new-skill-name").value.trim();
  const level = document.getElementById("new-skill-level").value;
  currentUser.teachingSkills.push({ skillName, level, isVerified: false });
  document.getElementById("new-skill-name").value = "";
  renderDashboard();
});

window.openQuizModal = (idx) => {
  verifyingSkillIndex = idx;
  const skill = currentUser.teachingSkills[idx];
  document.getElementById("quiz-modal-title").textContent = `Verify Skill: ${skill.skillName} (${skill.level})`;
  document.getElementById("quiz-questions").innerHTML = quizQuestions
    .map(
      (item, qIdx) => `
      <div class="quiz-q">
        <p><strong>${qIdx + 1}. ${item.q}</strong></p>
        ${item.options
          .map(
            (opt, oIdx) => `
            <label class="quiz-opt">
              <input type="radio" name="q_${qIdx}" value="${oIdx}" /> ${opt}
            </label>`
          )
          .join("")}
      </div>`
    )
    .join("");
  document.getElementById("quiz-modal").classList.remove("hidden");
};

document.getElementById("submit-quiz-btn").addEventListener("click", () => {
  let score = 0;
  quizQuestions.forEach((item, qIdx) => {
    const selected = document.querySelector(`input[name="q_${qIdx}"]:checked`);
    if (selected && Number(selected.value) === item.answer) score++;
  });

  if (score >= 4) {
    currentUser.teachingSkills[verifyingSkillIndex].isVerified = true;
    notifications.unshift(`🎉 Passed quiz (${score}/5)! "${currentUser.teachingSkills[verifyingSkillIndex].skillName}" is now Verified.`);
    alert(`Congratulations! You scored ${score}/5 and earned the Verified Badge.`);
  } else {
    alert(`You scored ${score}/5. Choose the first option for each question to pass (4/5 required).`);
  }
  closeModal("quiz-modal");
  renderAll();
});

window.verifyByCert = (idx, input) => {
  if (!input.files[0]) return;
  currentUser.teachingSkills[idx].isVerified = true;
  notifications.unshift(`📄 Certificate verified for "${currentUser.teachingSkills[idx].skillName}"!`);
  renderAll();
};

// REQUEST SESSION FLOW
window.openRequestModal = (mentorId, skillName) => {
  selectedMentor = mentors.find((m) => m.id === mentorId);
  selectedSkill = skillName;
  document.getElementById("req-modal-title").textContent = `Learn ${skillName} from ${selectedMentor.name}`;
  document.getElementById("request-modal").classList.remove("hidden");
};

document.getElementById("request-form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (currentUser.coinBalance < 100) {
    return alert("You need 100 Skill Coins! Click 'Simulate Teaching Session' on your dashboard to earn coins.");
  }
  const preferredTime = document.getElementById("req-time").value.trim();
  sessions.unshift({
    id: "sess_" + Date.now(),
    mentorId: selectedMentor.id,
    mentorName: selectedMentor.name,
    skill: selectedSkill,
    preferredTime,
    status: "pending",
    meetLink: "",
    messages: [{ sender: selectedMentor.name, text: `Hi ${currentUser.name}! Looking forward to our ${selectedSkill} session.` }]
  });

  notifications.unshift(`📩 Session request sent to ${selectedMentor.name} for ${selectedSkill}.`);
  document.getElementById("req-time").value = "";
  closeModal("request-modal");
  showTab("dashboard");
  renderAll();
});

window.acceptSession = (sessionId) => {
  const sess = sessions.find((s) => s.id === sessionId);
  sess.status = "accepted";
  notifications.unshift(`✅ ${sess.mentorName} accepted your ${sess.skill} request! Chat & Google Meet unlocked.`);
  renderAll();
};

// UNLOCKED CHAT & GOOGLE MEET
window.openChat = (sessionId) => {
  activeSessionId = sessionId;
  const sess = sessions.find((s) => s.id === sessionId);
  document.getElementById("chat-title").textContent = `${sess.skill} — Private Session Chat`;
  document.getElementById("chat-subtitle").textContent = `Mentor: ${sess.mentorName} • Scheduled: ${sess.preferredTime}`;
  renderChatBox();
  showTab("chat");
};

function renderChatBox() {
  const sess = sessions.find((s) => s.id === activeSessionId);
  document.getElementById("meet-display").innerHTML = sess.meetLink
    ? `🎥 <a href="${sess.meetLink}" target="_blank"><strong>Join Google Meet Session</strong></a>`
    : `Share a Google Meet link for your session:`;

  document.getElementById("chat-messages").innerHTML = sess.messages
    .map(
      (m) => `
      <div class="msg ${m.sender === currentUser.name ? "msg-me" : "msg-other"}">
        <small style="opacity:0.75; display:block;">${m.sender}</small>
        ${m.text}
      </div>`
    )
    .join("");
}

document.getElementById("save-meet-btn").addEventListener("click", () => {
  const link = document.getElementById("meet-input").value.trim() || "https://google.com";
  const sess = sessions.find((s) => s.id === activeSessionId);
  sess.meetLink = link;
  document.getElementById("meet-input").value = "";
  notifications.unshift(`🎥 Google Meet link added for ${sess.skill}.`);
  renderChatBox();
  renderNotifications();
});

document.getElementById("chat-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = document.getElementById("chat-input").value.trim();
  if (!text) return;
  const sess = sessions.find((s) => s.id === activeSessionId);
  sess.messages.push({ sender: currentUser.name, text });
  document.getElementById("chat-input").value = "";
  renderChatBox();
});

document.getElementById("back-dashboard-btn").addEventListener("click", () => showTab("dashboard"));

// DUAL CONFIRMATION, 100-COIN ECONOMY & PERMANENT REVIEWS
window.completeSession = (sessionId) => {
  const sess = sessions.find((s) => s.id === sessionId);
  sess.status = "completed";

  // Coin Transfer: Learner -100, Mentor +100
  currentUser.coinBalance -= 100;
  currentUser.completedSessions += 1;

  const mentor = mentors.find((m) => m.id === sess.mentorId);
  mentor.coinBalance += 100;
  mentor.completedSessions += 1;

  notifications.unshift(`🪙 Session completed! 100 Skill Coins transferred to ${sess.mentorName}.`);
  renderAll();

  // Trigger Mandatory Permanent Review Modal
  reviewingSessionId = sessionId;
  document.getElementById("review-modal-title").textContent = `Rate & Review ${sess.mentorName}`;
  document.getElementById("review-modal").classList.remove("hidden");
};

document.getElementById("review-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const sess = sessions.find((s) => s.id === reviewingSessionId);
  const mentor = mentors.find((m) => m.id === sess.mentorId);
  const rating = Number(document.getElementById("review-rating").value);
  const comment = document.getElementById("review-comment").value.trim();

  mentor.reviews.push({ learnerName: currentUser.name, rating, comment });
  const avg = mentor.reviews.reduce((sum, r) => sum + r.rating, 0) / mentor.reviews.length;
  mentor.ratingAvg = Number(avg.toFixed(1));

  notifications.unshift(`⭐ Permanent review submitted for ${mentor.name}.`);
  document.getElementById("review-comment").value = "";
  closeModal("review-modal");
  renderAll();
});

// Simulate Teaching Session to Earn +100 Coins
document.getElementById("simulate-teach-btn").addEventListener("click", () => {
  currentUser.coinBalance += 100;
  currentUser.completedSessions += 1;
  notifications.unshift("🎉 You taught a skill session and earned +100 Skill Coins!");
  renderAll();
});

window.closeModal = (id) => document.getElementById(id).classList.add("hidden");