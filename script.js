const landing = document.getElementById("landing");
const launchBtn = document.getElementById("launchBtn");

const overlay = document.getElementById("overlay");
const envelopeStage = document.getElementById("envelopeStage");
const envelope = document.getElementById("envelope");
const openEnvelopeBtn = document.getElementById("openEnvelopeBtn");

const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const btnRow = document.getElementById("btnRow");
const nudgeText = document.getElementById("nudgeText");
const askLetter = document.getElementById("askLetter");

const burstLayer = document.getElementById("burstLayer");
const result = document.getElementById("result");
const bgHearts = document.getElementById("bgHearts");

const nudges = [
  "really? 😏",
  "are you sure?? 🥺",
  "come on the burn has been enough already ❤️‍🔥",
  "please say yes 👉👈",
  "no is not an option 😌",
  "just click yes already~",
  "i’ll get you chocolates 👀",
  "don’t break my heart 😔",
  "last chance…? 🥺"
];

let nudgeIndex = 0;
let saidYes = false;
let bgHeartsRunning = false;

let noEscapeActivated = false;
let noPlaceholder = null;

// for restoring the No button if overlay closed
let noOriginalParent = null;
let noOriginalNextSibling = null;

window.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => landing.classList.add("loaded"), 60);
  startBackgroundHearts();
});

launchBtn.addEventListener("click", () => {
  overlay.classList.add("show");
  overlay.setAttribute("aria-hidden", "false");
});

openEnvelopeBtn.addEventListener("click", () => {
  envelope.classList.add("open");
  resetNoButton();
  nudgeText.textContent = "";
});

overlay.addEventListener("click", (e) => {
  if (e.target === overlay && !saidYes) {
    overlay.classList.remove("show");
    overlay.setAttribute("aria-hidden", "true");
    envelope.classList.remove("open");
    resetNoButton();
    nudgeText.textContent = "";
    nudgeIndex = 0;
  }
});

/**
 * The FIX:
 * When No enters escape mode, move it to BODY.
 * Otherwise fixed-position may be relative to transformed ancestors.
 */
noBtn.addEventListener("click", (e) => {
  if (saidYes) return;
  e.preventDefault();

  if (!noEscapeActivated) {
    noEscapeActivated = true;

    // remember original place
    noOriginalParent = noBtn.parentElement;
    noOriginalNextSibling = noBtn.nextSibling;

    // placeholder keeps spacing inside row
    noPlaceholder = document.createElement("span");
    noPlaceholder.className = "no-placeholder";
    noBtn.insertAdjacentElement("afterend", noPlaceholder);

    // move the ACTUAL button to body (portal)
    document.body.appendChild(noBtn);
    noBtn.classList.add("escape");
  }

  teleportNo();
  nudgeText.textContent = nudges[nudgeIndex % nudges.length];
  nudgeIndex++;
});

function teleportNo(){
  if (!noEscapeActivated) return;

  const border = 70; // safe edge margin
  const W = window.innerWidth;
  const H = window.innerHeight;

  const btnW = noBtn.offsetWidth || 90;
  const btnH = noBtn.offsetHeight || 48;

  // avoid the ask letter area
  const avoid = askLetter.getBoundingClientRect();
  const pad = 40;

  function rand(min, max){ return min + Math.random() * (max - min); }

  let x = rand(border + btnW/2, W - border - btnW/2);
  let y = rand(border + btnH/2, H - border - btnH/2);

  // try multiple times to avoid letter area
  for (let i = 0; i < 40; i++){
    x = rand(border + btnW/2, W - border - btnW/2);
    y = rand(border + btnH/2, H - border - btnH/2);

    const insideAvoid =
      x > (avoid.left - pad) && x < (avoid.right + pad) &&
      y > (avoid.top  - pad) && y < (avoid.bottom + pad);

    if (!insideAvoid) break;
  }

  noBtn.style.left = `${x}px`;
  noBtn.style.top  = `${y}px`;

  // force visible (paranoia-proof)
  noBtn.style.display = "inline-flex";
  noBtn.style.opacity = "1";
  noBtn.style.visibility = "visible";
}

function resetNoButton(){
  // if it was portaled to body, put it back
  if (noEscapeActivated && noOriginalParent) {
    noBtn.classList.remove("escape");
    noBtn.style.left = "";
    noBtn.style.top = "";
    noBtn.style.display = "inline-flex";
    noBtn.style.opacity = "1";
    noBtn.style.visibility = "visible";

    // restore to original row
    if (noOriginalNextSibling) {
      noOriginalParent.insertBefore(noBtn, noOriginalNextSibling);
    } else {
      noOriginalParent.appendChild(noBtn);
    }
  }

  if (noPlaceholder) {
    noPlaceholder.remove();
    noPlaceholder = null;
  }

  noEscapeActivated = false;
  noOriginalParent = null;
  noOriginalNextSibling = null;
}

yesBtn.addEventListener("click", () => {
  if (saidYes) return;
  saidYes = true;

  // remove the no button if it's in escape mode
  try { noBtn.remove(); } catch {}

  burstHearts(34);

  setTimeout(() => {
    envelopeStage.classList.add("fade-out");
    overlay.classList.remove("show");
  }, 650);

  setTimeout(() => {
    document.body.classList.add("show-result");
    result.classList.add("show");
    result.setAttribute("aria-hidden", "false");
  }, 1200);
});

function burstHearts(count){
  const W = window.innerWidth;
  const H = window.innerHeight;

  const originX = W * 0.5;
  const originY = H * 0.55;

  for (let i = 0; i < count; i++){
    const h = document.createElement("div");
    h.className = "burst-heart";
    h.textContent = Math.random() > 0.5 ? "💖" : "💗";

    h.style.setProperty("--dx", (Math.random() * 380 - 190) + "px");
    h.style.setProperty("--dy", (Math.random() * 260 - 130) + "px");

    h.style.left = (originX + (Math.random() * 90 - 45)) + "px";
    h.style.top  = (originY + (Math.random() * 80 - 40)) + "px";
    h.style.fontSize = (16 + Math.random() * 22) + "px";

    burstLayer.appendChild(h);
    setTimeout(() => h.remove(), 2000);
  }
}

/* Background hearts */
function startBackgroundHearts(){
  if (bgHeartsRunning) return;
  bgHeartsRunning = true;

  setInterval(() => spawnBgHeart(), 380);

  for (let i = 0; i < 12; i++){
    setTimeout(spawnBgHeart, i * 140);
  }
}

function spawnBgHeart(){
  const heart = document.createElement("div");
  heart.className = "bg-heart";
  heart.textContent = Math.random() > 0.5 ? "💗" : "💖";

  const W = window.innerWidth;
  heart.style.left = (Math.random() * W) + "px";
  heart.style.top  = (window.innerHeight + 30) + "px";

  const size = 14 + Math.random() * 28;
  heart.style.fontSize = size + "px";

  const dur = 7 + Math.random() * 8;
  heart.style.animationDuration = dur + "s";

  bgHearts.appendChild(heart);
  setTimeout(() => heart.remove(), (dur + 0.5) * 1000);
}

window.addEventListener("resize", () => {
  if (!saidYes && noEscapeActivated) teleportNo();
});
