// Split text into individual letters so each one can move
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

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Letters in the hero name wave and drift as you scroll
function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  document.getElementById("progress").style.width = (y / max) * 100 + "%";

  if (reduceMotion) return;
  const limit = window.innerHeight;
  if (y < limit) {
    heroLetters.forEach((l, i) => {
      const wave = Math.sin(y / 60 + i * 0.7) * 18;
      const drift = (y / limit) * (i % 2 ? -30 : 30);
      l.style.transform = `translate(${drift}px, ${wave}px) rotate(${Math.sin(y / 80 + i) * 6}deg)`;
    });
  }
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Reveal cards and section titles when they scroll into view
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("in");
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll(".reveal, .reveal-letters").forEach((el) => io.observe(el));

document.getElementById("year").textContent = new Date().getFullYear();
