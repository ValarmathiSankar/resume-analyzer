/**
 * ResumeAI — Main application controller
 */
(function () {
  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  const els = {
    dropZone: document.getElementById("dropZone"),
    fileInput: document.getElementById("fileInput"),
    uploadPreview: document.getElementById("uploadPreview"),
    fileName: document.getElementById("fileName"),
    fileSize: document.getElementById("fileSize"),
    clearFile: document.getElementById("clearFile"),
    analyzeBtn: document.getElementById("analyzeBtn"),
    targetRole: document.getElementById("targetRole"),
    loadingPanel: document.getElementById("loadingPanel"),
    loadingText: document.getElementById("loadingText"),
    results: document.getElementById("results"),
    resultsMeta: document.getElementById("resultsMeta"),
    scoreValue: document.getElementById("scoreValue"),
    scoreCircle: document.getElementById("scoreCircle"),
    strengthsList: document.getElementById("strengthsList"),
    missingSkills: document.getElementById("missingSkills"),
    noGaps: document.getElementById("noGaps"),
    suggestionsList: document.getElementById("suggestionsList"),
    analyzeAnother: document.getElementById("analyzeAnother"),
    toast: document.getElementById("toast"),
    year: document.getElementById("year")
  };

  let selectedFile = null;
  const CIRCUMFERENCE = 2 * Math.PI * 42;

  els.year.textContent = new Date().getFullYear();

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    els.toast.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => els.toast.classList.remove("show"), 3500);
  }

  function setFile(file) {
    const check = PdfParser.validateFile(file);
    if (!check.ok) {
      showToast(check.error);
      return;
    }
    selectedFile = file;
    els.fileName.textContent = file.name;
    els.fileSize.textContent = formatBytes(file.size);
    els.dropZone.classList.add("hidden");
    els.uploadPreview.classList.remove("hidden");
    els.analyzeBtn.disabled = false;
  }

  function clearFile() {
    selectedFile = null;
    els.fileInput.value = "";
    els.dropZone.classList.remove("hidden");
    els.uploadPreview.classList.add("hidden");
    els.analyzeBtn.disabled = true;
  }

  function setLoadingStep(step) {
    document.querySelectorAll(".loading-steps .step").forEach((el) => {
      const s = el.dataset.step;
      el.classList.remove("active", "done");
      if (s === step) el.classList.add("active");
      const order = ["parse", "analyze", "report"];
      if (order.indexOf(s) < order.indexOf(step)) el.classList.add("done");
    });
  }

  function animateScore(score) {
    const offset = CIRCUMFERENCE - (score / 100) * CIRCUMFERENCE;
    els.scoreCircle.style.strokeDashoffset = offset;
    if (score >= 75) els.scoreCircle.style.stroke = "var(--success)";
    else if (score >= 50) els.scoreCircle.style.stroke = "var(--accent)";
    else els.scoreCircle.style.stroke = "var(--warning)";

    let current = 0;
    const step = Math.ceil(score / 30);
    const timer = setInterval(() => {
      current = Math.min(current + step, score);
      els.scoreValue.textContent = current;
      if (current >= score) clearInterval(timer);
    }, 30);
  }

  function renderResults(report) {
    els.resultsMeta.textContent = `${report.stats.skillsCount} skills · ${report.stats.roleFitPercent}% role fit · ${report.wordCount} words · ${report.roleLabel}`;

    animateScore(report.score);

    els.strengthsList.innerHTML = report.strengths
      .map((s) => `<li>${escapeHtml(s)}</li>`)
      .join("");

    if (report.missingSkills.length > 0) {
      els.noGaps.classList.add("hidden");
      els.missingSkills.classList.remove("hidden");
      els.missingSkills.innerHTML = report.missingSkills
        .map((s) => `<span class="skill-tag">${escapeHtml(capitalize(s))}</span>`)
        .join("");
    } else {
      els.missingSkills.classList.add("hidden");
      els.missingSkills.innerHTML = "";
      els.noGaps.classList.remove("hidden");
    }

    els.suggestionsList.innerHTML = report.suggestions
      .map(
        (s) => `
        <li>
          <span class="suggestion-priority ${s.priority}">${s.priority}</span>
          <div class="suggestion-body">
            <strong>${escapeHtml(s.title)}</strong>
            <span>${escapeHtml(s.detail)}</span>
          </div>
        </li>`
      )
      .join("");
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function capitalize(str) {
    return str.replace(/\b\w/g, (c) => c.toUpperCase());
  }

  async function runAnalysis() {
    if (!selectedFile) return;

    document.getElementById("upload").classList.add("hidden");
    els.results.classList.add("hidden");
    els.loadingPanel.classList.remove("hidden");
    els.analyzeBtn.classList.add("loading");
    els.analyzeBtn.disabled = true;

    try {
      setLoadingStep("parse");
      els.loadingText.textContent = "Extracting text from PDF…";
      await delay(400);

      const { text, wordCount } = await PdfParser.extractText(selectedFile);

      setLoadingStep("analyze");
      els.loadingText.textContent = "Analyzing skills, structure, and impact…";
      await delay(500);

      const role = els.targetRole.value;
      const report = ResumeAnalyzer.analyze(text, role);
      report.wordCount = wordCount;

      setLoadingStep("report");
      els.loadingText.textContent = "Building your personalized report…";
      await delay(350);

      els.loadingPanel.classList.add("hidden");
      els.results.classList.remove("hidden");
      renderResults(report);
      els.results.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      els.loadingPanel.classList.add("hidden");
      document.getElementById("upload").classList.remove("hidden");
      showToast(err.message || "Analysis failed. Please try another PDF.");
    } finally {
      els.analyzeBtn.classList.remove("loading");
      els.analyzeBtn.disabled = !selectedFile;
    }
  }

  function resetToUpload() {
    clearFile();
    els.results.classList.add("hidden");
    els.loadingPanel.classList.add("hidden");
    document.getElementById("upload").classList.remove("hidden");
    els.scoreCircle.style.strokeDashoffset = CIRCUMFERENCE;
    els.scoreValue.textContent = "—";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function delay(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  // Events
  els.dropZone.addEventListener("click", () => els.fileInput.click());
  els.dropZone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      els.fileInput.click();
    }
  });

  els.fileInput.addEventListener("change", () => {
    const file = els.fileInput.files[0];
    if (file) setFile(file);
  });

  els.clearFile.addEventListener("click", clearFile);
  els.analyzeBtn.addEventListener("click", runAnalysis);
  els.analyzeAnother.addEventListener("click", resetToUpload);

  ["dragenter", "dragover"].forEach((ev) => {
    els.dropZone.addEventListener(ev, (e) => {
      e.preventDefault();
      els.dropZone.classList.add("drag-over");
    });
  });

  ["dragleave", "drop"].forEach((ev) => {
    els.dropZone.addEventListener(ev, (e) => {
      e.preventDefault();
      els.dropZone.classList.remove("drag-over");
    });
  });

  els.dropZone.addEventListener("drop", (e) => {
    const file = e.dataTransfer.files[0];
    if (file) setFile(file);
  });

  document.querySelectorAll("[data-scroll]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-scroll");
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    });
  });

  els.scoreCircle.style.strokeDasharray = CIRCUMFERENCE;
  els.scoreCircle.style.strokeDashoffset = CIRCUMFERENCE;
})();
