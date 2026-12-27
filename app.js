document.addEventListener("DOMContentLoaded", () => {
  const box = document.getElementById("compare-box");
  const before = document.getElementById("compare-before");
  const line = document.getElementById("compare-line");
  const knob = document.getElementById("compare-knob");
  const afterImg = document.getElementById("compare-after-img");
  const afterTag = document.getElementById("after-tag");

  function setSplit(pct) {
    const p = Math.max(5, Math.min(95, pct));
    if (before) before.style.clipPath = `inset(0 ${100 - p}% 0 0)`;
    if (line) line.style.left = `${p}%`;
    if (knob) knob.style.left = `${p}%`;
  }

  if (box) {
    let dragging = false;
    const updateFromClientX = (clientX) => {
      const rect = box.getBoundingClientRect();
      setSplit(((clientX - rect.left) / rect.width) * 100);
    };
    box.addEventListener("pointerdown", (e) => { dragging = true; updateFromClientX(e.clientX); });
    window.addEventListener("pointermove", (e) => { if (dragging) updateFromClientX(e.clientX); });
    window.addEventListener("pointerup", () => { dragging = false; });
  }

  document.querySelectorAll("[data-style-src]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-style-src]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (afterImg) afterImg.src = btn.getAttribute("data-style-src");
      if (afterTag) afterTag.textContent = btn.getAttribute("data-style-label") || "After";
      setSplit(45);
    });
  });
});
