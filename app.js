document.addEventListener("DOMContentLoaded", () => {
  const box = document.getElementById("compare-box");
  const beforeWrap = document.getElementById("compare-before");
  const beforeImg = document.getElementById("compare-before-img") || (beforeWrap ? beforeWrap.querySelector("img") : null);
  const afterImg = document.getElementById("compare-after-img");
  const line = document.getElementById("compare-line");
  const knob = document.getElementById("compare-knob");
  const range = document.getElementById("compare-range");
  const afterTag = document.getElementById("after-tag");
  const dropzone = document.getElementById("photo-dropzone");
  const fileInput = document.getElementById("user-photo-input");
  const promptBox = document.getElementById("custom-prompt-input");
  const promptNote = document.getElementById("prompt-status-note");
  const launchBtn = document.getElementById("studio-launch-btn");
  const resetBtn = document.getElementById("reset-sample-btn");
  const sampleBtns = document.querySelectorAll("[data-sample-id]");
  const presetBtns = document.querySelectorAll("[data-style-src]");
  const poseBtns = document.querySelectorAll("[data-pose-name]");
  const viewBtns = document.querySelectorAll("[data-view-mode]");
  const usecaseTabs = document.querySelectorAll("[data-usecase-key]");

  let currentBefore = beforeImg ? beforeImg.getAttribute("src") : "https://clothchanger-site.jstar69k.workers.dev/assets/sample2-before.jpg";
  let currentAfter = afterImg ? afterImg.getAttribute("src") : "https://clothchanger-site.jstar69k.workers.dev/assets/sample2-swimwear.jpg";
  let currentLabel = afterTag ? afterTag.textContent : "Swimwear + Twist";
  let currentPose = "Torso Twist";
  let uploadedName = "";

  const USECASES = {
    swimwear: {
      title: "Blazer → Black Swimwear & Torso Twist",
      desc: "Replace layered outfits with fitted two-piece swimwear and natural posture shifts while keeping facial identity, hair, and lighting intact.",
      before: "https://clothchanger-site.jstar69k.workers.dev/assets/sample2-before.jpg",
      after: "https://clothchanger-site.jstar69k.workers.dev/assets/sample2-swimwear.jpg",
      beforeLbl: "Original",
      afterLbl: "Swimwear + Twist"
    },
    pose: {
      title: "Standing Portrait → Cocktail Dress + Arms Up Pose",
      desc: "Uncensored pose and dress changer in one pass — switch body arm alignment cleanly without distorted fingers or face drift.",
      before: "https://clothchanger-site.jstar69k.workers.dev/assets/sample2-before.jpg",
      after: "https://clothchanger-site.jstar69k.workers.dev/assets/sample2-pose.jpg",
      beforeLbl: "Standing",
      afterLbl: "Arms Up + Cocktail"
    },
    resort: {
      title: "Sundress → Two-Piece Resort & Hip Pose",
      desc: "Test stylish bikini-cut two-piece resort sets and confident hip poses on sunny outdoor travel photos.",
      before: "https://clothchanger-site.jstar69k.workers.dev/assets/sample3-before.jpg",
      after: "https://clothchanger-site.jstar69k.workers.dev/assets/sample3-emerald.jpg",
      beforeLbl: "Sundress",
      afterLbl: "Two-Piece + Hip Pose"
    },
    casual: {
      title: "Casual Wardrobe & Colorway Swap",
      desc: "Preview instant top swaps, evening satin dresses, or velvet gowns before styling shoots.",
      before: "https://clothchanger-site.jstar69k.workers.dev/assets/sample4-before.jpg",
      after: "https://clothchanger-site.jstar69k.workers.dev/assets/sample4-after.jpg",
      beforeLbl: "Top A",
      afterLbl: "White Ribbed Top"
    }
  };

  function setSplit(pct) {
    const p = Math.max(2, Math.min(98, Number(pct) || 50));
    if (beforeWrap && (!box || !box.classList.contains("mode-sidebyside"))) {
      beforeWrap.style.clipPath = `inset(0 ${100 - p}% 0 0)`;
    }
    if (line) line.style.left = `${p}%`;
    if (knob) knob.style.left = `${p}%`;
    if (range && Number(range.value) !== p) range.value = String(p);
  }

  if (range) {
    range.addEventListener("input", (e) => setSplit(e.target.value));
    range.addEventListener("change", (e) => setSplit(e.target.value));
  }
  setSplit(50);

  viewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      viewBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (!box) return;
      const mode = btn.getAttribute("data-view-mode");
      box.classList.remove("mode-sidebyside", "mode-single");
      if (mode === "side") box.classList.add("mode-sidebyside");
      else if (mode === "single") box.classList.add("mode-single");
      else setSplit(50);
    });
  });

  function syncHighlights(bSrc, aSrc) {
    sampleBtns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-before") === bSrc));
    presetBtns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-style-src") === aSrc));
  }

  sampleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.id === "photo-dropzone") return;
      uploadedName = "";
      currentBefore = btn.getAttribute("data-before");
      currentAfter = btn.getAttribute("data-after");
      currentLabel = btn.getAttribute("data-label") || "Edited Look";
      syncHighlights(currentBefore, currentAfter);
      if (beforeImg) beforeImg.src = currentBefore;
      if (afterImg) afterImg.src = currentAfter;
      if (afterTag) afterTag.textContent = currentLabel;
      if (promptBox) promptBox.value = btn.getAttribute("data-prompt") || "";
      if (promptNote) promptNote.textContent = `Showing ${currentLabel} (${currentPose}). Drag divider to compare.`;
      if (launchBtn) launchBtn.textContent = "Edit Your Own Photo Free →";
      setSplit(50);
    });
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const aSrc = btn.getAttribute("data-style-src");
      const bSrc = btn.getAttribute("data-before-src");
      const lbl = btn.getAttribute("data-style-label") || "Edited Look";
      if (bSrc && !uploadedName) {
        currentBefore = bSrc;
        if (beforeImg) beforeImg.src = bSrc;
      }
      currentAfter = aSrc;
      currentLabel = lbl;
      if (!uploadedName) syncHighlights(currentBefore, currentAfter);
      else {
        presetBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      }
      if (afterImg && !uploadedName) afterImg.src = aSrc;
      if (afterTag) afterTag.textContent = lbl;
      if (promptBox && btn.getAttribute("data-prompt")) promptBox.value = btn.getAttribute("data-prompt");
      if (promptNote) promptNote.textContent = `Selected preset: ${lbl}.`;
      setSplit(50);
    });
  });

  poseBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      poseBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentPose = btn.getAttribute("data-pose-name") || "Original Pose";
      const pAfter = btn.getAttribute("data-pose-src");
      const pBefore = btn.getAttribute("data-pose-before");
      const pLabel = btn.getAttribute("data-pose-label");
      if (pAfter && !uploadedName) {
        if (pBefore) {
          currentBefore = pBefore;
          if (beforeImg) beforeImg.src = pBefore;
        }
        currentAfter = pAfter;
        currentLabel = pLabel || currentPose;
        if (afterImg) afterImg.src = pAfter;
        if (afterTag) afterTag.textContent = currentLabel;
        syncHighlights(currentBefore, currentAfter);
      }
      if (promptBox && btn.getAttribute("data-prompt")) promptBox.value = btn.getAttribute("data-prompt");
      if (promptNote) promptNote.textContent = `Pose active: ${currentPose} (${currentLabel}).`;
      setSplit(50);
    });
  });

  function loadUserPhoto(file) {
    if (!file || !file.type.startsWith("image/")) return;
    uploadedName = file.name;
    const url = URL.createObjectURL(file);
    if (beforeImg) beforeImg.src = url;
    if (afterImg) afterImg.src = url;
    sampleBtns.forEach((b) => b.classList.remove("active"));
    if (dropzone) dropzone.classList.add("active");
    if (promptNote) promptNote.textContent = `Loaded "${file.name}". Open Studio to render "${currentLabel}" in HD.`;
    if (launchBtn) launchBtn.textContent = `Render "${currentLabel}" Free →`;
    setSplit(65);
  }

  if (dropzone && fileInput) {
    dropzone.addEventListener("click", () => fileInput.click());
    dropzone.addEventListener("dragover", (e) => e.preventDefault());
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) loadUserPhoto(e.dataTransfer.files[0]);
    });
    fileInput.addEventListener("change", () => {
      if (fileInput.files && fileInput.files[0]) loadUserPhoto(fileInput.files[0]);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      uploadedName = "";
      const first = document.querySelector("[data-sample-id='m1']");
      if (first) first.click();
    });
  }

  // Lightweight privacy-safe visitor & CTA telemetry
  const TRACK_URL = "https://clothchanger-site.jstar69k.workers.dev/api/event";
  function sendEvent(type) {
    try {
      let refHost = "direct";
      if (document.referrer) {
        try { refHost = new URL(document.referrer).hostname || "direct"; } catch {}
      }
      const payload = JSON.stringify({ type, path: location.pathname, ref: refHost });
      if (navigator.sendBeacon) {
        navigator.sendBeacon(TRACK_URL, new Blob([payload], { type: "application/json" }));
      } else {
        fetch(TRACK_URL, { method: "POST", body: payload, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
      }
    } catch {}
  }
  sendEvent("view");
  document.querySelectorAll('a[href*="img-editor-bot"]').forEach((el) => {
    el.addEventListener("click", () => sendEvent("cta"));
  });

  usecaseTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      usecaseTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const data = USECASES[tab.getAttribute("data-usecase-key")];
      if (!data) return;
      const tEl = document.getElementById("uc-title");
      const dEl = document.getElementById("uc-desc");
      const bImg = document.getElementById("uc-before-img");
      const aImg = document.getElementById("uc-after-img");
      const bLbl = document.getElementById("uc-before-lbl");
      const aLbl = document.getElementById("uc-after-lbl");
      if (tEl) tEl.textContent = data.title;
      if (dEl) dEl.textContent = data.desc;
      if (bImg) bImg.src = data.before;
      if (aImg) aImg.src = data.after;
      if (bLbl) bLbl.textContent = data.beforeLbl;
      if (aLbl) aLbl.textContent = data.afterLbl;
    });
  });
});
