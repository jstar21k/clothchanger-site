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
  const statusEl = document.getElementById("studio-status");
  const launchBtn = document.getElementById("studio-launch-btn");
  const poseBtns = document.querySelectorAll("[data-pose-name]");

  let currentStyleLabel = afterTag ? afterTag.textContent : "Summer Bikini";
  let currentPoseLabel = "Original Pose";
  let uploadedFileName = "";

  function setSplit(pct) {
    const p = Math.max(5, Math.min(95, pct));
    if (before) before.style.clipPath = `inset(0 ${100 - p}% 0 0)`;
    if (line) line.style.left = `${p}%`;
    if (knob) knob.style.left = `${p}%`;
  }

  function triggerScan() {
    if (!box) return;
    box.classList.remove("scanning");
    void box.offsetWidth;
    box.classList.add("scanning");
    setTimeout(() => box.classList.remove("scanning"), 700);
  }

  function updateStatus(text) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.classList.add("show");
  }

  if (box) {
    let dragging = false;
    const updateFromClientX = (clientX) => {
      const rect = box.getBoundingClientRect();
      if (!rect.width) return;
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
      currentStyleLabel = btn.getAttribute("data-style-label") || "After";
      if (afterImg && !uploadedFileName) {
        afterImg.src = btn.getAttribute("data-style-src");
      }
      if (afterTag) afterTag.textContent = currentStyleLabel;
      triggerScan();
      setSplit(45);
      updateStatus(`Selected: ${currentStyleLabel} · ${currentPoseLabel} — Ready to render free`);
    });
  });

  poseBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      poseBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentPoseLabel = btn.getAttribute("data-pose-name") || "Original Pose";
      updateStatus(`Preset locked: ${currentStyleLabel} + ${currentPoseLabel}`);
    });
  });

  function handlePhotoFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    uploadedFileName = file.name;
    const url = URL.createObjectURL(file);
    if (beforeImg) beforeImg.src = url;
    if (afterImg) afterImg.src = url;
    setSplit(70);
    triggerScan();
    updateStatus(`Photo loaded (${file.name}). Tap Generate Free below to render "${currentStyleLabel}" on our RTX GPU!`);
    if (launchBtn) {
      launchBtn.textContent = `✨ Generate "${currentStyleLabel}" Free Now`;
    }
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
