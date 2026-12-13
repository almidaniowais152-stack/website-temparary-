/* Muslim Youth Hub – shared logic. Loaded on every page. */

/* ---------- Storage helpers ---------- */
const store = {
  get(key, fallback = null) {
    try { const v = localStorage.getItem(key); return v === null ? fallback : v; }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); } catch { /* storage unavailable */ }
  }
};

const getPoints = () => parseInt(store.get("points"), 10) || 0;
const todayKey = () => new Date().toDateString();
const weekKey = () => {
  const d = new Date();
  const jan1 = new Date(d.getFullYear(), 0, 1);
  return d.getFullYear() + "-w" + Math.floor((d - jan1) / 604800000);
};

function addPoints(amount) {
  store.set("points", getPoints() + amount);
  refreshStats();
}

/* Give points only once per `key`. Returns true if points were given. */
function awardOnce(key, amount, message) {
  if (store.get("done:" + key)) {
    alert("✅ You've already earned this one.");
    return false;
  }
  store.set("done:" + key, "1");
  addPoints(amount);
  alert(message || `🎉 +${amount} Points Earned!`);
  return true;
}

/* ---------- Badge ---------- */
function getBadge(points) {
  if (points >= 500) return "🏆 Community Hero";
  if (points >= 300) return "🧠 Quiz Champion";
  if (points >= 100) return "📖 Story Seeker";
  return "🌱 Beginner";
}

/* ---------- Shared navigation ---------- */
const NAV_LINKS = [
  ["home.html", "🏠 Home"],
  ["pages/stories.html", "📖 Stories"],
  ["pages/quizzes.html", "🧠 Quizzes"],
  ["pages/challenges.html", "🏆 Challenges"],
  ["pages/points.html", "⭐ Prayer Points"],
  ["pages/science.html", "🔬 Science"],
  ["pages/math.html", "➗ Math"],
  ["pages/anasheed.html", "🎵 Anasheed"],
  ["pages/crafts.html", "🎨 Crafts"],
  ["pages/leaderboard.html", "🥇 Leaderboard"]
];

function buildNav() {
  const nav = document.getElementById("nav");
  if (!nav) return;
  const base = document.body.dataset.base || "";
  const here = location.pathname.split("/").pop();
  nav.className = "navbar";
  nav.innerHTML = NAV_LINKS.map(([href, label]) => {
    const active = href.split("/").pop() === here ? ' class="active"' : "";
    return `<a href="${base}${href}"${active}>${label}</a>`;
  }).join("");
}

/* ---------- Stats on the home page ---------- */
function refreshStats() {
  const points = getPoints();
  const username = store.get("username");
  const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };

  set("welcome", username ? "Assalamu Alaikum, " + username + "!" : "Assalamu Alaikum!");
  set("points", points);
  set("badge", getBadge(points));
  set("streak", (parseInt(store.get("streak"), 10) || 0) + " Days");
  set("total", points);

  const loginBtn = document.getElementById("loginBtn");
  if (loginBtn) {
    loginBtn.textContent = username ? "Log out" : "Login";
    loginBtn.href = "index.html";
  }
}

/* ---------- Login / logout ---------- */
function login() {
  const input = document.getElementById("username");
  const name = input.value.trim();
  if (!name) { alert("Please enter a username."); input.focus(); return; }
  store.set("username", name);
  if (store.get("points") === null) store.set("points", 0);
  window.location.href = "home.html";
}

function logout() {
  try { localStorage.removeItem("username"); } catch { /* ignore */ }
}

/* ---------- Daily reward & streak ---------- */
function dailyReward() {
  const today = todayKey();
  if (store.get("lastDailyReward") === today) {
    alert("✅ You already claimed today's reward!");
    return;
  }
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  const streak = store.get("lastDailyReward") === yesterday
    ? (parseInt(store.get("streak"), 10) || 0) + 1
    : 1;
  store.set("streak", streak);
  store.set("lastDailyReward", today);
  addPoints(10);
  alert("🎉 You earned 10 points!");
}

/* ---------- Generic "earn once" buttons ----------
   <button data-award="story-nuh" data-points="25" data-period="once|day|week">  */
function setupAwardButtons() {
  document.querySelectorAll("[data-award]").forEach(btn => {
    const period = btn.dataset.period || "once";
    const suffix = period === "day" ? ":" + todayKey() : period === "week" ? ":" + weekKey() : "";
    const key = btn.dataset.award + suffix;
    const label = btn.textContent;

    const markDone = () => { btn.disabled = true; btn.textContent = "✅ Done"; };
    if (store.get("done:" + key)) { markDone(); return; }

    btn.addEventListener("click", () => {
      if (awardOnce(key, parseInt(btn.dataset.points, 10))) markDone();
      else btn.textContent = label;
    });
  });
}

/* ---------- Quiz buttons ----------
   <div class="quiz" data-id="q-ark" data-points="10"> <button class="answer" data-correct="true"> */
function setupQuizzes() {
  document.querySelectorAll(".quiz").forEach(quiz => {
    const key = "quiz:" + quiz.dataset.id;
    const points = parseInt(quiz.dataset.points, 10) || 10;
    const answers = quiz.querySelectorAll(".answer");
    const lock = () => answers.forEach(a => (a.disabled = true));

    if (store.get("done:" + key)) {
      lock();
      answers.forEach(a => { if (a.dataset.correct) a.classList.add("right"); });
      return;
    }
    answers.forEach(a => a.addEventListener("click", () => {
      if (a.dataset.correct) {
        a.classList.add("right");
        lock();
        awardOnce(key, points, `✅ Correct! +${points} Points`);
      } else {
        a.classList.add("wrong");
        a.disabled = true;
        alert("❌ Not quite. Try again!");
      }
    }));
  });
}

/* ---------- Leaderboard ---------- */
function renderLeaderboard() {
  const box = document.getElementById("board");
  if (!box) return;
  const players = [["Ahmed", 520], ["Fatima", 480], ["Yusuf", 430]];
  const me = store.get("username");
  if (me) players.push([me + " (you)", getPoints()]);
  players.sort((a, b) => b[1] - a[1]);
  const medals = ["🥇", "🥈", "🥉"];
  box.innerHTML = players
    .map((p, i) => `<p>${medals[i] || (i + 1) + "."} ${p[0].replace(/</g, "&lt;")} – ${p[1]}</p>`)
    .join("");
}

/* ---------- Start ---------- */
document.addEventListener("DOMContentLoaded", () => {
  buildNav();
  refreshStats();
  setupAwardButtons();
  setupQuizzes();
  renderLeaderboard();
  const loginBtn = document.getElementById("loginBtn");
  if (loginBtn) loginBtn.addEventListener("click", logout);
});


const selected =
[...islamQuestions]
.sort(() => Math.random() - 0.5)
.slice(0,5);
