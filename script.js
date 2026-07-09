const SUPABASE_URL = "https://tffjkbvqpbrfurauzsvn.supabase.co";
const SUPABASE_KEY = "sb_publishable_aioFUD0xkMQg6O-xtppLGQ_GfbJTVjO";
const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let step = 0;
let xp = 0;
const answers = {};

document.querySelectorAll(".choices button").forEach(btn => {
  btn.addEventListener("click", e => {
    e.preventDefault();
    const group = btn.parentElement;
    group.querySelectorAll("button").forEach(b => b.classList.remove("selected"));
    btn.classList.add("selected");
    burst(8);
  });
});

function collect(){
  document.querySelectorAll("input, textarea").forEach(el => answers[el.id] = el.value.trim());
  document.querySelectorAll(".choices").forEach(group => {
    const selected = group.querySelector(".selected");
    answers[group.dataset.name] = selected ? selected.textContent : "";
  });
}

function showStep(n){
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.querySelector(`[data-step="${n}"]`).classList.add("active");
  step = n;
  window.scrollTo({top:0, behavior:"smooth"});
}

function addXp(points){
  xp += points;
  document.getElementById("xp").textContent = `${xp} XP`;
}

function nextStep(points=10){
  collect();
  addXp(points);
  burst(12);
  showStep(step + 1);
}

async function finishMission(){
  collect();
  const sendBtn = document.getElementById("sendBtn");
  const errorBox = document.getElementById("errorBox");
  errorBox.textContent = "";
  sendBtn.disabled = true;
  sendBtn.textContent = "Se trimite...";

  const payload = {
    first_name: answers.first_name || null,
    age: answers.age ? Number(answers.age) : null,
    grade: answers.grade || null,
    city: answers.city || null,
    answers
  };

  const { error } = await client.from("mission_responses").insert(payload);

  if(error){
    console.error(error);
    errorBox.textContent = "Nu s-a putut trimite. Încearcă încă o dată.";
    sendBtn.disabled = false;
    sendBtn.textContent = "Trimite răspunsurile 🎉";
    return;
  }

  addXp(30);
  burst(80);
  showStep(7);
}

function burst(count){
  const colors = ["#f7c948","#55d8ff","#2ee59d","#ff6b6b","#ffffff"];
  for(let i=0;i<count;i++){
    const el = document.createElement("div");
    el.className = "confetti-piece";
    el.style.left = Math.random()*100 + "vw";
    el.style.background = colors[Math.floor(Math.random()*colors.length)];
    el.style.animationDelay = (Math.random()*0.25) + "s";
    document.body.appendChild(el);
    setTimeout(()=>el.remove(), 1700);
  }
}
