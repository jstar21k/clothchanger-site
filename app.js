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
  let currentAfter = afterImg ? afterImg.getAttribute("src") : "https://clothchanger-site.jstar69k.workers.dev/assets/sample2-after.jpg";
  let currentLabel = afterTag ? afterTag.textContent : "Emerald Satin";
  let currentPose = "Original Pose";
  let uploadedName = "";

  const USECASES = {
    satin: {
      title: "Casual Blazer → Emerald Satin Dress",
      desc: "Turn everyday jackets, tops, or denim into tailored evening wear while keeping exact facial features, lighting, and hands natural.",
      before: "https://clothchanger-site.jstar69k.workers.dev/assets/sample2-before.jpg",
      after: "https://clothchanger-site.jstar69k.workers.dev/assets/sample2-after.jpg",
      beforeLbl: "Original",
      afterLbl: "Emerald Satin"
    },
    resort: {
      title: "Cotton Sundress → Tailored Resort Dress",
      desc: "Preview vacation dresses and summer silhouettes directly on outdoor travel portraits with matched natural sunlight.",
      before: "https://clothchanger-site.jstar69k.workers.dev/assets/sample3-before.jpg",
      after: "https://clothchanger-site.jstar69k.workers.dev/assets/sample3-after.jpg",
      beforeLbl: "Original",
      afterLbl: "Crimson Resort"
    },
    casual: {
      title: "Streetwear & Tops → Custom Colorways",
      desc: "Test subtle wardrobe swaps, tank tops, or layered studio looks without booking a photoshoot.",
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

  // Native range slider guarantees 100% responsive drag on desktop mouse + mobile touch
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
      if (mode === "side") {
        box.classList.add("mode-sidebyside");
      } else if (mode === "single") {
        box.classList.add("mode-single");
      } else {
        setSplit(50);
      }
    });
  });

  function syncHighlights(bSrc, aSrc) {
    sampleBtns.forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-before") === bSrc);
    });
    presetBtns.forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-style-src") === aSrc);
    });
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
      if (promptNote) promptNote.textContent = `Preset: ${currentLabel} · ${currentPose}`;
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
    if (promptNote) promptNote.textContent = `Loaded "${file.name}". Launch Studio to render "${currentLabel}" in HD.`;
    if (launchBtn) launchBtn.textContent = `Render "${currentLabel}" in Studio →`;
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
