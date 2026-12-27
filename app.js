document.addEventListener("DOMContentLoaded", () => {
  const box = document.getElementById("compare-box");
  const before = document.getElementById("compare-before");
  const beforeImg = document.getElementById("compare-before-img") || (before ? before.querySelector("img") : null);
  const line = document.getElementById("compare-line");
  const knob = document.getElementById("compare-knob");
  const afterImg = document.getElementById("compare-after-img");
  const afterTag = document.getElementById("after-tag");
  const dropzone = document.getElementById("photo-dropzone");
  const fileInput = document.getElementById("user-photo-input");
  const promptInput = document.getElementById("custom-prompt-input");
  const genBtn = document.getElementById("gen-preview-btn");
  const progressBox = document.getElementById("gen-progress");
  const progressText = document.getElementById("gen-progress-text");
  const progressFill = document.getElementById("gen-bar-fill");
  const launchBtn = document.getElementById("studio-launch-btn");
  const resetBtn = document.getElementById("reset-sample-btn");
  const sampleBtns = document.querySelectorAll("[data-sample-id]");
  const styleBtns = document.querySelectorAll("[data-style-src]");
  const poseBtns = document.querySelectorAll("[data-pose-name]");
  const viewBtns = document.querySelectorAll("[data-view-mode]");
  const usecaseTabs = document.querySelectorAll("[data-usecase-key]");

  let activeSample = {
    id: "m1",
    before: "https://clothchanger-site.jstar69k.workers.dev/assets/before.jpg",
    after: afterImg ? afterImg.getAttribute("src") : "https://clothchanger-site.jstar69k.workers.dev/assets/bikini.jpg",
    label: afterTag ? afterTag.textContent : "Summer Bikini"
  };
  let currentPoseLabel = "Original Pose";
  let uploadedFileName = "";
  let animTimer = null;

  const USECASES = {
    casual: {
      title: "Blazer & Streetwear → Emerald Evening Dress",
      desc: "Turn everyday office blazers, tops, or denim into editorial satin gowns while keeping face identity, apartment lighting, and hands natural.",
      before: "https://clothchanger-site.jstar69k.workers.dev/assets/sample2-before.jpg",
      after: "https://clothchanger-site.jstar69k.workers.dev/assets/sample2-after.jpg",
      beforeLbl: "Beige Blazer",
      afterLbl: "Emerald Satin"
    },
    resort: {
      title: "Sundress → Vibrant Resort & Swimwear",
      desc: "Preview vacation dresses, poolside bikinis, and sunlit resort looks on outdoor balcony or travel photos with matched sea lighting.",
      before: "https://clothchanger-site.jstar69k.workers.dev/assets/sample3-before.jpg",
      after: "https://clothchanger-site.jstar69k.workers.dev/assets/sample3-after.jpg",
      beforeLbl: "Cream Sundress",
      afterLbl: "Crimson Resort"
    },
    swimwear: {
      title: "Party Dress → Summer & Micro Bikini",
      desc: "Generate realistic swimwear try-ons with matte skin grain, collarbone shadow continuity, and zero plastic gloss.",
      before: "https://clothchanger-site.jstar69k.workers.dev/assets/before.jpg",
      after: "https://clothchanger-site.jstar69k.workers.dev/assets/bikini.jpg",
      beforeLbl: "Party Dress",
      afterLbl: "Summer Bikini"
    },
    latex: {
      title: "Editorial Studio Latex, Lace & Poses",
      desc: "Combine glossy latex bodysuits or lace outfits with 18+ AI pose presets including Arms Up, Torso Twist, and Sitting.",
      before: "https://clothchanger-site.jstar69k.workers.dev/assets/before.jpg",
      after: "https://clothchanger-site.jstar69k.workers.dev/assets/latex.jpg",
      beforeLbl: "Original",
      afterLbl: "Glossy Latex"
    }
  };

  function setSplit(pct) {
    const p = Math.max(4, Math.min(96, pct));
    if (before && (!box || !box.classList.contains("mode-sidebyside"))) {
      before.style.clipPath = `inset(0 ${100 - p}% 0 0)`;
    }
    if (line) line.style.left = `${p}%`;
    if (knob) knob.style.left = `${p}%`;
  }

  function triggerScan() {
    if (!box) return;
    box.classList.remove("scanning");
    void box.offsetWidth;
    box.classList.add("scanning");
    setTimeout(() => box.classList.remove("scanning"), 720);
  }

  if (box) {
    let dragging = false;
    const updateFromClientX = (clientX) => {
      if (box.classList.contains("mode-sidebyside") || box.classList.contains("mode-single")) return;
      const rect = box.getBoundingClientRect();
      if (!rect.width) return;
      setSplit(((clientX - rect.left) / rect.width) * 100);
    };
    box.addEventListener("pointerdown", (e) => { dragging = true; updateFromClientX(e.clientX); });
    window.addEventListener("pointermove", (e) => { if (dragging) updateFromClientX(e.clientX); });
    window.addEventListener("pointerup", () => { dragging = false; });
  }

  viewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      viewBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (!box) return;
      const mode = btn.getAttribute("data-view-mode");
      box.classList.remove("mode-sidebyside", "mode-single");
      if (mode === "side") box.classList.add("mode-sidebyside");
      else if (mode === "single") box.classList.add("mode-single");
      else setSplit(48);
    });
  });

  function runPreviewPipeline(isUserUpload) {
    if (!progressBox || !progressFill || !progressText) return;
    clearInterval(animTimer);
    progressBox.classList.add("show");
    progressFill.style.width = "20%";
    progressText.textContent = `[1/3] Segmenting outfit & ${currentPoseLabel}...`;
    triggerScan();

    let step = 1;
    animTimer = setInterval(() => {
      step += 1;
      if (step === 2) {
        progressFill.style.width = "64%";
        progressText.textContent = `[2/3] Rendering cloth folds & natural skin lighting...`;
      } else if (step >= 3) {
        clearInterval(animTimer);
        progressFill.style.width = "100%";
        if (isUserUpload) {
          progressText.textContent = `Ready! "${uploadedFileName}" queued for "${activeSample.label}" — tap Launch Telegram Studio below.`;
        } else {
          if (beforeImg) beforeImg.src = activeSample.before;
          if (afterImg) afterImg.src = activeSample.after;
          if (afterTag) afterTag.textContent = activeSample.label;
          progressText.textContent = `Done: ${activeSample.label} (${currentPoseLabel}) · Drag slider to inspect`;
          setSplit(46);
        }
      }
    }, 300);
  }

  function syncActiveCards(beforeSrc, afterSrc) {
    sampleBtns.forEach((b) => {
      const match = b.getAttribute("data-before") === beforeSrc;
      b.classList.toggle("active", Boolean(match));
    });
    styleBtns.forEach((b) => {
      const match = b.getAttribute("data-style-src") === afterSrc;
      b.classList.toggle("active", Boolean(match));
    });
  }

  sampleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.id === "photo-dropzone") return;
      uploadedFileName = "";
      activeSample = {
        id: btn.getAttribute("data-sample-id"),
        before: btn.getAttribute("data-before"),
        after: btn.getAttribute("data-after"),
        label: btn.getAttribute("data-label") || "AI Swap"
      };
      syncActiveCards(activeSample.before, activeSample.after);
      if (beforeImg) beforeImg.src = activeSample.before;
      if (afterImg) afterImg.src = activeSample.after;
      if (afterTag) afterTag.textContent = activeSample.label;
      if (promptInput) promptInput.value = btn.getAttribute("data-prompt") || "";
      if (launchBtn) launchBtn.textContent = "Try Free in Telegram Studio (10 Coins)";
      triggerScan();
      setSplit(48);
    });
  });

  styleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const src = btn.getAttribute("data-style-src");
      const lbl = btn.getAttribute("data-style-label") || "AI Swap";
      const customBefore = btn.getAttribute("data-before-src");
      if (customBefore && !uploadedFileName) {
        activeSample.before = customBefore;
        if (beforeImg) beforeImg.src = customBefore;
      }
      activeSample.after = src;
      activeSample.label = lbl;
      if (!uploadedFileName) syncActiveCards(activeSample.before, activeSample.after);
      else {
        styleBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      }
      if (afterImg && !uploadedFileName) afterImg.src = src;
      if (afterTag) afterTag.textContent = lbl;
      if (promptInput && btn.getAttribute("data-prompt")) {
        promptInput.value = btn.getAttribute("data-prompt");
      }
      triggerScan();
      setSplit(46);
    });
  });

  poseBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      poseBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentPoseLabel = btn.getAttribute("data-pose-name") || "Original Pose";
      triggerScan();
    });
  });

  if (genBtn) genBtn.addEventListener("click", () => runPreviewPipeline(Boolean(uploadedFileName)));

  function handlePhotoFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    uploadedFileName = file.name;
    const url = URL.createObjectURL(file);
    if (beforeImg) beforeImg.src = url;
    if (afterImg) afterImg.src = url;
    sampleBtns.forEach((b) => b.classList.remove("active"));
    if (dropzone) dropzone.classList.add("active");
    setSplit(75);
    runPreviewPipeline(true);
    if (launchBtn) launchBtn.textContent = `Render "${activeSample.label}" on Your Photo Free`;
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      uploadedFileName = "";
      const firstSample = document.querySelector('[data-sample-id="m1"]');
      if (firstSample) firstSample.click();
      if (progressBox) progressBox.classList.remove("show");
    });
  }

  if (dropzone && fileInput) {
    dropzone.addEventListener("click", () => fileInput.click());
    dropzone.addEventListener("dragover", (e) => { e.preventDefault(); });
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handlePhotoFile(e.dataTransfer.files[0]);
    });
    fileInput.addEventListener("change", () => {
      if (fileInput.files && fileInput.files[0]) handlePhotoFile(fileInput.files[0]);
    });
  }

  // Interactive Use-Case Switcher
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
