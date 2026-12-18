// ---------- Settings ----------
// Backend address (run server.js locally to use it)
const BACKEND_URL = "http://localhost:3000/predict";

// ---------- Page elements ----------
const form = document.getElementById("predict-form");
const resultBox = document.getElementById("result");
const resultLabel = document.getElementById("result-label");
const resultScore = document.getElementById("result-score");
const resultTips = document.getElementById("result-tips");
const bar = document.getElementById("bar");

// ---------- Backup prediction ----------
// Same formula as server.js. Used when the backend is not running (e.g. GitHub Pages)
function backupPredict(d) {
  let points = 0;
  const tips = [];

  // Age
  if (d.age >= 65) points += 6;
  else if (d.age >= 55) points += 4;
  else if (d.age >= 40) points += 2;

  // Gender
  if (d.gender === "male") points += 1;

  // Blood pressure
  if (d.bp >= 160) points += 5;
  else if (d.bp >= 140) points += 3;
  else if (d.bp >= 120) points += 1;
  if (d.bp >= 140) tips.push("Your blood pressure is high. Reduce salt and get it checked regularly.");

  // Cholesterol
  if (d.cholesterol >= 240) points += 4;
  else if (d.cholesterol >= 200) points += 2;
  if (d.cholesterol >= 200) tips.push("Your cholesterol is high. Eat less fried and fatty food.");

  // BMI
  if (d.bmi >= 30) points += 3;
  else if (d.bmi >= 25) points += 1;
  if (d.bmi >= 25) tips.push("Your BMI is above normal. Try to reach a healthy weight.");

  // Lifestyle and history
  if (d.smoker) {
    points += 4;
    tips.push("Smoking is a major risk. Quitting helps your heart a lot.");
  }
  if (d.diabetes) {
    points += 4;
    tips.push("Keep your blood sugar under control with your doctor's help.");
  }
  if (d.family) points += 3;

  if (d.exercise === "regular") points -= 2;
  else if (d.exercise === "never") {
    points += 2;
    tips.push("Try to exercise or walk for at least 30 minutes, 3 times a week.");
  }

  // Maximum possible points is 32
  let score = Math.round((points / 32) * 100);
  score = Math.max(0, Math.min(100, score));

  let label = "High Risk 🔴";
  if (score < 25) label = "Low Risk 🟢";
  else if (score < 50) label = "Moderate Risk 🟡";

  if (tips.length === 0) tips.push("Great! Keep up your healthy habits and have regular checkups.");

  return { score: score, label: label, tips: tips };
}

// ---------- Get prediction (backend first, backup if it fails) ----------
async function getPrediction(data) {
  try {
    const response = await fetch(BACKEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    return await response.json();
  } catch (error) {
    return backupPredict(data);
  }
}

// ---------- Show result ----------
function showResult(result) {
  resultBox.classList.remove("hidden");
  resultLabel.textContent = result.label;
  resultScore.textContent = "Estimated risk score: " + result.score + "%";
  bar.style.width = result.score + "%";

  if (result.score < 25) bar.style.background = "#2e9e4f";
  else if (result.score < 50) bar.style.background = "#e8b11a";
  else bar.style.background = "#d9382f";

  resultTips.innerHTML = "";
  result.tips.forEach(function (tip) {
    const li = document.createElement("li");
    li.textContent = tip;
    resultTips.appendChild(li);
  });
}

// ---------- Form submit ----------
form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const data = {
    age: Number(document.getElementById("age").value),
    gender: document.getElementById("gender").value,
    bp: Number(document.getElementById("bp").value),
    cholesterol: Number(document.getElementById("cholesterol").value),
    bmi: Number(document.getElementById("bmi").value),
    exercise: document.getElementById("exercise").value,
    smoker: document.getElementById("smoker").checked,
    diabetes: document.getElementById("diabetes").checked,
    family: document.getElementById("family").checked
  };

  const result = await getPrediction(data);
  showResult(result);
});
