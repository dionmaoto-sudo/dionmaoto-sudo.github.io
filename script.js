const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Split text into letters ---------- */
function splitLetters(el) {
  const text = el.textContent;
  el.setAttribute("aria-label", text);
  el.textContent = "";
  let i = 0;
  for (const ch of text) {
    const span = document.createElement("span");
    span.className = "ch";
    span.setAttribute("aria-hidden", "true");
    span.style.setProperty("--i", i++);
    span.textContent = ch === " " ? "\u00A0" : ch;
    el.appendChild(span);
  }
}
document.querySelectorAll(".split").forEach(splitLetters);
const heroName = document.getElementById("heroName");
splitLetters(heroName);
const heroLetters = heroName.querySelectorAll(".ch");

/* ---------- Scroll: letters, progress bar, cat ---------- */
const cat = document.getElementById("cat");
let catTimer;

function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  document.getElementById("progress").style.width = (max > 0 ? (y / max) * 100 : 0) + "%";

  if (!reduceMotion) {
    // cat licks while scrolling, stops shortly after
    cat.classList.add("licking");
    clearTimeout(catTimer);
    catTimer = setTimeout(() => cat.classList.remove("licking"), 250);

    // hero letters wave and drift
    const limit = window.innerHeight;
    if (y < limit) {
      heroLetters.forEach((l, i) => {
        const wave = Math.sin(y / 60 + i * 0.7) * 18;
        const drift = (y / limit) * (i % 2 ? -30 : 30);
        l.style.transform = `translate(${drift}px, ${wave}px) rotate(${Math.sin(y / 80 + i) * 6}deg)`;
      });
    }
  }
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Reveal on scroll ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("in");
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal, .reveal-letters").forEach((el) => io.observe(el));

/* ---------- Black rain: heavier the faster you scroll ---------- */
const canvas = document.getElementById("rain");
const ctx = canvas.getContext("2d");
let W = 0, H = 0;

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

function makeDrop(initial) {
  return {
    x: Math.random() * (W + 200) - 100,
    y: initial ? Math.random() * H : -60,
    len: 14 + Math.random() * 30,
    sp: 6 + Math.random() * 9,
    w: 0.7 + Math.random() * 1.3
  };
}
const drops = Array.from({ length: 200 }, () => makeDrop(true));
let lastY = window.scrollY;
let smooth = 0;

function rain() {
  const vel = Math.abs(window.scrollY - lastY);
  lastY = window.scrollY;
  smooth = smooth * 0.92 + vel * 0.08;

  const active = Math.floor(30 + Math.min(170, smooth * 7)); // light drizzle when still
  const mult = 0.5 + Math.min(3, smooth * 0.15);

  ctx.clearRect(0, 0, W, H);
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(0, 0, 0, 0.65)";

  for (let i = 0; i < active; i++) {
    const d = drops[i];
    d.y += d.sp * mult;
    d.x += d.sp * mult * 0.12;
    ctx.lineWidth = d.w;
    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x - d.len * 0.12, d.y - d.len);
    ctx.stroke();
    if (d.y - d.len > H) Object.assign(d, makeDrop(false));
  }
  requestAnimationFrame(rain);
}
if (!reduceMotion) rain();

document.getElementById("year").textContent = new Date().getFullYear();
