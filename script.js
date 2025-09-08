let questions = JSON.parse(localStorage.getItem("quizQuestions")) || [
  {
    question: "HTML гэдэг нь юуны товчлол вэ?",
    answers: ["HyperText Makeup Language", "HyperText Markup Language", "HighText Machine Language", "None"],
    correct: "HyperText Markup Language"
  }
];


let currentQuestion = 0;
let score = 0;
let timer;
let timeLeft = 10;
let selectedBtn = null;


const questionEl = document.getElementById("question");
const answersEl = document.getElementById("answers");
const nextBtn = document.getElementById("nextBtn");
const resultEl = document.getElementById("result");
const timerEl = document.getElementById("timer");


// Login хэсэг
function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  if (username === "admin" && password === "1234") {
    localStorage.setItem("adminLoggedIn", "true");
    showToast("Амжилттай нэвтэрлээ!", "success");
    checkAdminStatus();
  } else {
    showToast("Нэвтрэх нэр эсвэл нууц үг буруу!", "error");
  }
}

function logout() {
  localStorage.removeItem("adminLoggedIn");
  showToast("Амжилттай гарлаа!", "success");
  setTimeout(() => location.reload(), 700);
}


// Admin эсэхийг шалгаж тохируулах функц
function checkAdminStatus() {
  const isAdmin = localStorage.getItem("adminLoggedIn") === "true";
  document.getElementById("loginForm").style.display = isAdmin ? "none" : "block";
  document.getElementById("adminPanel").style.display = isAdmin ? "block" : "none";
  document.getElementById("quiz").style.display = isAdmin ? "block" : "none";
  if (isAdmin) showQuestion();
}

checkAdminStatus();


// Quiz хэсэг
function showQuestion() {
  if (currentQuestion >= questions.length) {
    showResult();
    return;
  }

  const q = questions[currentQuestion];
  questionEl.textContent = q.question;
  answersEl.innerHTML = "";
  selectedBtn = null;

  const shuffledAnswers = [...q.answers].sort(() => Math.random() - 0.5);

  shuffledAnswers.forEach(answer => {
    const btn = document.createElement("button");
    btn.textContent = answer;
    btn.className = "answer-btn";
    btn.onclick = () => selectAnswer(btn, answer);
    answersEl.appendChild(btn);
  });

  nextBtn.style.display = "none";
  startTimer();
}

function selectAnswer(btn, answer) {
  if (selectedBtn) return;
  selectedBtn = btn;
  clearInterval(timer);
  const correct = questions[currentQuestion].correct;
  if (answer === correct) {
    btn.style.background = "linear-gradient(90deg, #43e97b 0%, #38f9d7 100%)";
    btn.style.color = "#fff";
    btn.style.fontWeight = "bold";
    btn.style.transform = "scale(1.07)";
    btn.style.boxShadow = "0 4px 16px rgba(67,233,123,0.15)";
    score++;
    showToast("Зөв!", "success");
  } else {
    btn.style.background = "linear-gradient(90deg, #ff4e50 0%, #f9d423 100%)";
    btn.style.color = "#fff";
    btn.style.fontWeight = "bold";
    btn.style.transform = "scale(1.07)";
    btn.style.boxShadow = "0 4px 16px rgba(255,78,80,0.15)";
    showToast("Буруу!", "error");
    // Highlight correct answer
    Array.from(answersEl.children).forEach(b => {
      if (b.textContent === correct) {
        b.style.background = "linear-gradient(90deg, #43e97b 0%, #38f9d7 100%)";
        b.style.color = "#fff";
        b.style.fontWeight = "bold";
        b.style.transform = "scale(1.04)";
        b.style.boxShadow = "0 4px 16px rgba(67,233,123,0.10)";
      }
    });
  }
  nextBtn.style.display = "block";
}

nextBtn.onclick = () => {
  currentQuestion++;
  showQuestion();
};


// Timer auto-submit
function checkAnswer(answer) {
  if (selectedBtn) return;
  clearInterval(timer);
  const correct = questions[currentQuestion].correct;
  if (answer === correct) {
    score++;
    showToast("Зөв!", "success");
  } else {
    showToast("Буруу!", "error");
  }
  // Highlight correct answer
  Array.from(answersEl.children).forEach(b => {
    if (b.textContent === correct) {
      b.style.background = "linear-gradient(90deg, #43e97b 0%, #38f9d7 100%)";
      b.style.color = "#fff";
      b.style.fontWeight = "bold";
    }
  });
  nextBtn.style.display = "block";
  selectedBtn = true;
}


function showResult() {
  document.getElementById("quiz").style.display = "none";
  resultEl.style.display = "block";

  let highScore = localStorage.getItem("highScore") || 0;
  let isNewHigh = false;
  if (score > highScore) {
    localStorage.setItem("highScore", score);
    highScore = score;
    isNewHigh = true;
    showToast("Шинэ өндөр оноо!", "success");
  }

  resultEl.innerHTML = `
    <div style="animation: fadeIn 1s;">
      <h2 style="color:#0077ff; font-size:2rem; margin-bottom:10px;">Таны оноо: <span style='color:#28a745;'>${score}</span> / ${questions.length}</h2>
      <p style="font-size:18px; margin-bottom:8px;">🏆 Өндөр оноо: <span style="color:#28a745; font-weight:bold;">${highScore}</span></p>
      ${isNewHigh ? '<div style="color:#43e97b; font-size:1.1rem; font-weight:600; margin-bottom:8px;">🎉 Шинэ дээд амжилт!</div>' : ''}
      <button onclick="restartQuiz()" style="margin-top:18px; padding:12px 0; width:100%; background:linear-gradient(90deg,#0077ff 0%,#00c6ff 100%); color:#fff; border:none; border-radius:8px; font-size:17px; font-weight:600; cursor:pointer; box-shadow:0 2px 8px rgba(0,119,255,0.08); transition:background 0.3s;">Дахин эхлэх</button>
    </div>
  `;
}


function restartQuiz() {
  currentQuestion = 0;
  score = 0;
  resultEl.style.display = "none";
  document.getElementById("quiz").style.display = "block";
  showQuestion();
}


function startTimer() {
  timeLeft = 10;
  timerEl.textContent = `⏰ Үлдсэн хугацаа: ${timeLeft} сек`;
  timerEl.style.color = "#0077ff";

  timer = setInterval(() => {
    timeLeft--;
    timerEl.textContent = `⏰ Үлдсэн хугацаа: ${timeLeft} сек`;
    if (timeLeft <= 3) timerEl.style.color = "#ff4e50";
    if (timeLeft <= 0) {
      clearInterval(timer);
      checkAnswer(null);
    }
  }, 1000);
}


// Асуулт нэмэх функц
function addNewQuestion() {
  const qText = document.getElementById("newQuestion").value.trim();
  const a1 = document.getElementById("answer1").value.trim();
  const a2 = document.getElementById("answer2").value.trim();
  const a3 = document.getElementById("answer3").value.trim();
  const a4 = document.getElementById("answer4").value.trim();
  const correct = document.getElementById("correctAnswer").value.trim();

  if (!qText || !a1 || !a2 || !a3 || !a4 || !correct) {
    showToast("Бүх талбарыг бөглөнө үү!", "error");
    return;
  }

  const newQuestion = {
    question: qText,
    answers: [a1, a2, a3, a4],
    correct: correct
  };

  questions.push(newQuestion);
  localStorage.setItem("quizQuestions", JSON.stringify(questions));
  showToast("✅ Асуулт хадгалагдлаа!", "success");

  document.getElementById("newQuestion").value = "";
  document.getElementById("answer1").value = "";
  document.getElementById("answer2").value = "";
  document.getElementById("answer3").value = "";
  document.getElementById("answer4").value = "";
  document.getElementById("correctAnswer").value = "";
}


// Асуулт устгах функц
function deleteAllQuestions() {
  if (confirm("Бүх асуултыг устгах уу?")) {
    localStorage.removeItem("quizQuestions");
    showToast("❌ Бүх асуулт устгагдлаа.", "error");
    setTimeout(() => location.reload(), 700);
  }
}

// Toast мэдэгдэл функц
function showToast(message, type = "info") {
  let toast = document.createElement("div");
  let icon = "";
  if (type === "success") icon = "✅ ";
  else if (type === "error") icon = "❌ ";
  else if (type === "info") icon = "ℹ️ ";
  toast.innerHTML = `<span style='font-size:20px; margin-right:8px;'>${icon}</span>${message}`;
  toast.style.position = "fixed";
  toast.style.bottom = "32px";
  toast.style.left = "50%";
  toast.style.transform = "translateX(-50%)";
  toast.style.padding = "14px 32px";
  toast.style.borderRadius = "12px";
  toast.style.fontSize = "17px";
  toast.style.fontWeight = "bold";
  toast.style.zIndex = "9999";
  toast.style.boxShadow = "0 8px 32px rgba(0,119,255,0.10)";
  toast.style.color = "#fff";
  toast.style.opacity = "0";
  toast.style.pointerEvents = "none";
  toast.style.backdropFilter = "blur(2px)";
  toast.style.transition = "opacity 0.5s, transform 0.5s";
  if (type === "success") toast.style.background = "linear-gradient(90deg,#43e97b 0%,#38f9d7 100%)";
  else if (type === "error") toast.style.background = "linear-gradient(90deg,#ff4e50 0%,#f9d423 100%)";
  else toast.style.background = "linear-gradient(90deg,#0077ff 0%,#00c6ff 100%)";
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0.97";
    toast.style.transform = "translateX(-50%) scale(1.05)";
  }, 50);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(-50%) scale(0.95)";
    setTimeout(() => document.body.removeChild(toast), 400);
  }, 1400);
}
