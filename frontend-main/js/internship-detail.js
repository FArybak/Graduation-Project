(function () {
  "use strict";

  const params = new URLSearchParams(window.location.search);
  const internshipId = params.get("id");

  const loading = document.getElementById("detailLoading");
  const grid = document.getElementById("internshipDetailGrid");
  const applyForm = document.getElementById("detailApplyForm");
  const saveBtn = document.getElementById("detailSaveBtn");

  function escText(value) {
    return value == null || value === "" ? "—" : String(value);
  }

  function initialsFromCompany(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function extractDuration(trainingNature) {
    const text = String(trainingNature || "");
    const match = text.match(/(?:المدة|duration)\s*:?\s*([^\n]+)/i);
    return match ? match[1].trim() : "Not specified";
  }

  function extractWorkType(item) {
    const blob = `${item.category || ""} ${item.training_nature || ""}`.toLowerCase();
    if (blob.includes("remote")) return "Remote";
    if (blob.includes("hybrid")) return "Hybrid";
    if (blob.includes("on-site") || blob.includes("onsite")) return "On-site";
    return item.category || "Internship";
  }

  async function getInternship() {
    if (!internshipId) throw new Error("Missing internship id");

    try {
      const res = await fetch(`${API_BASE}/internships/${encodeURIComponent(internshipId)}`);
      if (res.ok) return await res.json();
    } catch (_) {}

    const fallback = await fetch(`${API_BASE}/internships`);
    const arr = await fallback.json();
    return arr.find((x) => String(x.internship_id) === String(internshipId));
  }

  function render(item) {
    if (!item) throw new Error("Internship not found");

    const company = item.provider_name || "Company";
    const initials = initialsFromCompany(company);
    const duration = item.duration || extractDuration(item.training_nature);
    const workType = extractWorkType(item);
    const applicants = item.applicants_count ?? item.applications_count ?? 0;

    document.title = `${item.title || "Internship"} | TADREEBCOM`;
    document.getElementById("detailInitials").textContent = initials;
    document.getElementById("detailWorkType").textContent = workType;
    document.getElementById("detailTitle").textContent = escText(item.title);
    document.getElementById("detailCompany").textContent = company;
    document.getElementById("detailLocation").textContent = `⌾ ${item.location || "Jordan"}`;
    document.getElementById("detailDuration").textContent = `◷ ${duration}`;
    document.getElementById("detailMajor").textContent = escText(item.target_major || item.major);
    document.getElementById("detailApplicants").textContent = `${applicants} applicants`;
    document.getElementById("detailDescription").textContent = item.training_nature || item.description || "No description available.";
    document.getElementById("aboutCompanyTitle").textContent = `About ${company}`;
    document.getElementById("aboutCompanyText").textContent = `${company} is offering this internship through TADREEBCOM.`;
    document.getElementById("companyCity").textContent = item.location || "Jordan";

    saveBtn.dataset.id = `db-${item.internship_id}`;
    saveBtn.dataset.internshipId = item.internship_id;
    saveBtn.dataset.title = item.title || "Internship";
    saveBtn.dataset.company = company;
    saveBtn.dataset.initials = initials;

    if (loading) loading.classList.add("hidden");
    if (grid) grid.classList.remove("hidden");
    if (typeof window.TadreebSyncSaveButtons === "function") window.TadreebSyncSaveButtons();
  }

  async function applyToInternship(e) {
    e.preventDefault();
    const studentId = localStorage.getItem("tadreeb_user_id");

    if (!studentId) {
      alert("يرجى تسجيل الدخول أولاً");
      window.location.href = "login.html";
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, internshipId })
      });

      const result = await response.json().catch(() => ({}));
      if (response.ok) {
        alert("✅ " + (result.message || "تم التقديم بنجاح"));
      } else {
        alert("⚠️ " + (result.error || "حدث خطأ أثناء التقديم"));
      }
    } catch (error) {
      alert("❌ تعذر الاتصال بالسيرفر، تأكد من تشغيله.");
    }
  }

  async function init() {
    try {
      const item = await getInternship();
      render(item);
      applyForm?.addEventListener("submit", applyToInternship);
    } catch (error) {
      if (loading) {
        loading.innerHTML = `
          <h2>Internship not found</h2>
          <p>رجع لصفحة التدريبات واختار فرصة موجودة.</p>
          <a class="primary small" href="internships.html">Back to internships</a>
        `;
      }
    }
  }

  init();
})();
