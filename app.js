document.addEventListener("DOMContentLoaded", () => {
  const box = document.getElementById("compare-box");
  const before = document.getElementById("compare-before");
  const beforeImg = document.getElementById("compare-before-img") || (before ? before.querySelector("img") : null);
  const line = document.getElementById("compare-line");
  const knob = document.getElementById("compare-knob");
  const afterImg = document.getElementById("compare-after-img");
  const afterTag = document.getElementById("after-tag");
  const dropzone = document.getElementById("photo-dropzone");
  const dropTitle = document.getElementById("dropzone-title");
  const fileInput = document.getElementById("user-photo-input");
  const genBtn = document.getElementById("gen-preview-btn");
  const progressBox = document.getElementById("gen-progress");
  const progressText = document.getElementById("gen-progress-text");
  const progressFill = document.getElementById("gen-bar-fill");
  const launchBtn = document.getElementById("studio-launch-btn");
  const resetBtn = document.getElementById("reset-sample-btn");
  const poseBtns = document.querySelectorAll("[data-pose-name]");
  const styleBtns = document.querySelectorAll("[data-style-src]");
  const viewBtns = document.querySelectorAll("[data-view-mode]");
  const toggleChips = document.querySelectorAll(".toggle-chip");

  let currentStyleLabel = afterTag ? afterTag.textContent : "Summer Bikini";
  let currentStyleSrc = afterImg ? afterImg.getAttribute("src") : "https://clothchanger-site.jstar69k.workers.dev/assets/bikini.jpg";
  let currentPoseLabel = "Original Pose";
  let uploadedFileName = "";
  let animTimer = null;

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
    setTimeout(() => box.classList.remove("scanning"), 750);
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
      if (mode === "side") {
        box.classList.add("mode-sidebyside");
      } else if (mode === "single") {
        box.classList.add("mode-single");
      } else {
        setSplit(48);
      }
    });
  });

  function runPreviewPipeline(isUserUpload) {
    if (!progressBox || !progressFill || !progressText) return;
    clearInterval(animTimer);
    progressBox.classList.add("show");
    progressFill.style.width = "18%";
    progressText.textContent = `[1/3] Detecting silhouette & ${currentPoseLabel}...`;
    triggerScan();

    let step = 1;
    animTimer = setInterval(() => {
      step += 1;
      if (step === 2) {
        progressFill.style.width = "62%";
        progressText.textContent = `[2/3] Matching lighting & natural skin texture...`;
      } else if (step >= 3) {
        clearInterval(animTimer);
        progressFill.style.width = "100%";
        if (isUserUpload) {
          progressText.textContent = `Ready! "${uploadedFileName}" queued for "${currentStyleLabel}" — open Telegram Studio below to render free HD output.`;
        } else {
          if (afterImg) afterImg.src = currentStyleSrc;
          if (afterTag) afterTag.textContent = currentStyleLabel;
          progressText.textContent = `Preview Complete: ${currentStyleLabel} (${currentPoseLabel}) · Drag slider to inspect`;
          setSplit(45);
        }
      }
    }, 320);
  }

  styleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      styleBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentStyleSrc = btn.getAttribute("data-style-src") || currentStyleSrc;
      currentStyleLabel = btn.getAttribute("data-style-label") || "After";
      if (afterImg && !uploadedFileName) {
        afterImg.src = currentStyleSrc;
      }
      if (afterTag) afterTag.textContent = currentStyleLabel;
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

  toggleChips.forEach((chip) => {
    chip.addEventListener("click", () => chip.classList.toggle("on"));
  });

  if (genBtn) {
    genBtn.addEventListener("click", () => runPreviewPipeline(Boolean(uploadedFileName)));
  }

  function handlePhotoFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    uploadedFileName = file.name;
    const url = URL.createObjectURL(file);
    if (beforeImg) beforeImg.src = url;
    if (afterImg) afterImg.src = url;
    if (dropTitle) dropTitle.textContent = `Loaded: ${file.name}`;
    setSplit(75);
    runPreviewPipeline(true);
    if (launchBtn) {
      launchBtn.textContent = `Render "${currentStyleLabel}" in Telegram Studio (Free)`;
    }
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      uploadedFileName = "";
      if (beforeImg) beforeImg.src = "https://clothchanger-site.jstar69k.workers.dev/assets/before.jpg";
      if (afterImg) afterImg.src = currentStyleSrc;
      if (dropTitle) dropTitle.textContent = "Drop your photo or click to upload";
      if (progressBox) progressBox.classList.remove("show");
      if (launchBtn) launchBtn.textContent = "Open Full Studio in Telegram (10 Free Coins)";
      setSplit(48);
      triggerScan();
    });
  }

  if (dropzone && fileInput) {
    dropzone.addEventListener("click", () => fileInput.click());
    dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("dragover"); });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        handlePhotoFile(e.dataTransfer.files[0]);
      }
    });
    fileInput.addEventListener("change", () => {
      if (fileInput.files && fileInput.files[0]) handlePhotoFile(fileInput.files[0]);
    });
  }
});
