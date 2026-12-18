// Simple beginner-level backend using Node.js + Express
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());          // allows the frontend to talk to this server
app.use(express.json());  // lets us read JSON sent from the frontend

// The prediction formula: a simple points system, not real machine learning
function predictRisk(d) {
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

// Test route
app.get("/", (req, res) => {
  res.send("Heart Disease Predictor backend is running!");
});

// Main route: frontend sends the form data, we send back the prediction
app.post("/predict", (req, res) => {
  const data = {
    age: Number(req.body.age) || 30,
    gender: req.body.gender || "male",
    bp: Number(req.body.bp) || 120,
    cholesterol: Number(req.body.cholesterol) || 180,
    bmi: Number(req.body.bmi) || 22,
    exercise: req.body.exercise || "sometimes",
    smoker: Boolean(req.body.smoker),
    diabetes: Boolean(req.body.diabetes),
    family: Boolean(req.body.family)
  };
  res.json(predictRisk(data));
});

app.listen(PORT, () => {
  console.log("Server running at http://localhost:" + PORT);
});
