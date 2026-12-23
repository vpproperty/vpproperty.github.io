/* ==========================================================================
   VPProperty (IQI ACE VP Group) — Interactive Logic
   ========================================================================== */

/**
 * KONFIGURASI PANTAS PEMILIK LAMAN
 * Masukkan nombor WhatsApp rasmi tanpa tanda "+" atau sengkang (contoh: "60123456789").
 * Jika dibiarkan kosong, borang akan menyalin teks pertanyaan dan membuka pilihan perkongsian WhatsApp.
 */
const SITE_CONFIG = {
  whatsappNumber: "60107715714",
  portalUrl: "https://vpproperty.co",
  tiktokUrl: "https://www.tiktok.com/@vpproperty"
};

document.addEventListener("DOMContentLoaded", () => {
  initHeader();
  initMobileMenu();
  initScrollReveal();
  initRegionTabs();
  initLoanCalculator();
  initConsultationForm();
  initServiceShortcuts();

  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});

/* --------------------------------------------------------------------------
   Header scroll state
   -------------------------------------------------------------------------- */
function initHeader() {
  const header = document.getElementById("siteHeader");
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 36);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* --------------------------------------------------------------------------
   Mobile navigation drawer
   -------------------------------------------------------------------------- */
function initMobileMenu() {
  const toggle = document.getElementById("menuToggle");
  const drawer = document.getElementById("mobileDrawer");
  if (!toggle || !drawer) return;

  const closeMenu = () => {
    toggle.setAttribute("aria-expanded", "false");
    drawer.hidden = true;
  };

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    drawer.hidden = expanded;
  });

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

/* --------------------------------------------------------------------------
   Scroll reveal animation
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  if (!("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
  );

  elements.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   Coverage region tabs & SVG highlight
   -------------------------------------------------------------------------- */
const REGION_DATA = {
  "pantai-timur": {
    title: "Pahang, Terengganu & Kelantan",
    desc: "Liputan utama kami di Pantai Timur berpusat di Pejabat IQI Realty Sdn Bhd, Kuantan. Merangkumi rumah subsale, projek perumahan baharu, tanah lot & pertanian, serta hartanah komersial di seluruh Pahang, Terengganu dan Kelantan.",
    tags: ["Kuantan (Base IQI)", "Pahang", "Terengganu", "Kelantan"]
  },
  "pantai-barat": {
    title: "Gombak & Pasaran Pantai Barat",
    desc: "Gombak, Selangor menjadi pintu masuk strategik VPProperty ke pasaran Pantai Barat—memudahkan urusan jual beli kediaman, pelaburan hartanah, dan sewaan di Lembah Klang serta kawasan sekitarnya.",
    tags: ["Gombak", "Selangor", "Lembah Klang", "Pantai Barat"]
  },
  "seluruh-malaysia": {
    title: "Rangkaian Kolaborasi 1 Malaysia",
    desc: "Di bawah payung Team ACE, IQI Realty Sdn Bhd, kami mempunyai rangkaian perunding berdaftar di seluruh Malaysia bagi memastikan transaksi hartanah serta peluang kerjaya REN anda berjalan lancar di mana sahaja.",
    tags: ["Seluruh Malaysia", "Team ACE IQI", "Semakan Bank & LPPSA", "Pendaftaran REN Nasional"]
  }
};

function initRegionTabs() {
  const tabs = document.querySelectorAll(".region-tab");
  const titleEl = document.getElementById("regionTitle");
  const descEl = document.getElementById("regionDesc");
  const tagsEl = document.getElementById("regionTags");
  if (!tabs.length || !titleEl || !descEl || !tagsEl) return;

  const setActiveRegion = (regionKey) => {
    const data = REGION_DATA[regionKey];
    if (!data) return;

    tabs.forEach((tab) => {
      const active = tab.dataset.region === regionKey;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    titleEl.textContent = data.title;
    descEl.textContent = data.desc;
    tagsEl.innerHTML = data.tags.map((tag) => `<li>${tag}</li>`).join("");

    document.querySelectorAll(".route-line").forEach((line) => {
      const match = regionKey === "seluruh-malaysia" || line.dataset.route === regionKey;
      line.style.opacity = match ? "1" : "0.25";
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => setActiveRegion(tab.dataset.region));
  });
}

/* --------------------------------------------------------------------------
   Malaysian Home Loan Calculator (Bank & LPPSA)
   -------------------------------------------------------------------------- */
function initLoanCalculator() {
  const loanButtons = document.querySelectorAll(".loan-btn");
  const priceInput = document.getElementById("propertyPrice");
  const marginInput = document.getElementById("marginInput");
  const rateInput = document.getElementById("interestRate");
  const tenureInput = document.getElementById("loanTenure");

  const priceDisplay = document.getElementById("propertyPriceDisplay");
  const marginDisplay = document.getElementById("marginDisplay");
  const interestDisplay = document.getElementById("interestDisplay");
  const tenureDisplay = document.getElementById("tenureDisplay");

  const badgeEl = document.getElementById("calcLoanBadge");
  const monthlyEl = document.getElementById("monthlyPayment");
  const loanAmountEl = document.getElementById("loanAmountOut");
  const depositEl = document.getElementById("depositOut");
  const minIncomeEl = document.getElementById("minIncomeOut");
  const applyCalcBtn = document.getElementById("applyCalcBtn");

  if (!priceInput || !marginInput || !rateInput || !tenureInput) return;

  let currentLoanType = "bank";

  const formatRM = (amount) =>
    "RM " + Math.round(amount).toLocaleString("en-MY");

  const recalculate = () => {
    const price = Number(priceInput.value);
    const margin = Number(marginInput.value);
    const annualRate = Number(rateInput.value);
    const years = Number(tenureInput.value);

    const loanAmount = price * (margin / 100);
    const deposit = price - loanAmount;

    const monthlyRate = annualRate / 100 / 12;
    const totalMonths = years * 12;

    let monthly = 0;
    if (monthlyRate === 0) {
      monthly = loanAmount / totalMonths;
    } else {
      const factor = Math.pow(1 + monthlyRate, totalMonths);
      monthly = (loanAmount * monthlyRate * factor) / (factor - 1);
    }

    const recommendedIncome = monthly / 0.6;

    priceDisplay.textContent = formatRM(price);
    marginDisplay.textContent = `${margin}% (Deposit ${formatRM(deposit)})`;
    interestDisplay.textContent = `${annualRate.toFixed(2)}%`;
    tenureDisplay.textContent = `${years} Tahun`;

    badgeEl.textContent =
      currentLoanType === "lppsa"
        ? "Anggaran Pinjaman LPPSA (Kerajaan)"
        : "Anggaran Pinjaman Bank (Swasta)";
    monthlyEl.textContent = formatRM(monthly);
    loanAmountEl.textContent = formatRM(loanAmount);
    depositEl.textContent = formatRM(deposit);
    minIncomeEl.textContent = `${formatRM(recommendedIncome)} / bln`;
  };

  loanButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentLoanType = btn.dataset.loanType;
      loanButtons.forEach((b) => b.classList.toggle("is-active", b === btn));

      if (currentLoanType === "lppsa") {
        marginInput.value = "100";
        rateInput.value = "4.00";
        tenureInput.value = "35";
      } else {
        marginInput.value = "90";
        rateInput.value = "4.10";
        tenureInput.value = "35";
      }
      recalculate();
    });
  });

  [priceInput, marginInput, rateInput, tenureInput].forEach((input) => {
    input.addEventListener("input", recalculate);
  });

  if (applyCalcBtn) {
    applyCalcBtn.addEventListener("click", () => {
      const loanLabel =
        currentLoanType === "lppsa" ? "Pinjaman LPPSA (Kerajaan)" : "Pinjaman Bank";
      const summary = `Saya ingin semak kelayakan ${loanLabel} untuk hartanah berharga ${priceDisplay.textContent} (margin ${marginInput.value}%, tempoh ${tenureInput.value} tahun, anggaran ansuran ${monthlyEl.textContent}/bln).`;

      selectConsultationTopic("beli-rumah", summary);
    });
  }

  recalculate();
}

/* --------------------------------------------------------------------------
   Service card & Career CTA shortcuts -> Pre-select Consultation Form
   -------------------------------------------------------------------------- */
function initServiceShortcuts() {
  document.querySelectorAll("[data-select-topic]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      selectConsultationTopic(trigger.dataset.selectTopic);
    });
  });
}

function selectConsultationTopic(topicValue, prefillNotes = "") {
  const radio = document.querySelector(`input[name="topic"][value="${topicValue}"]`);
  if (radio) {
    radio.checked = true;
  }

  const notesEl = document.getElementById("clientNotes");
  if (notesEl && prefillNotes) {
    notesEl.value = prefillNotes;
  }

  const contactSection = document.getElementById("hubungi");
  if (contactSection) {
    contactSection.scrollIntoView({ behavior: "smooth" });
  }

  const nameInput = document.getElementById("clientName");
  if (nameInput) {
    setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
  }
}

/* --------------------------------------------------------------------------
   Consultation Form (4 WhatsApp Business Paths)
   -------------------------------------------------------------------------- */
const TOPIC_LABELS = {
  "jual-semak": "Semak harga pasaran / Jual rumah & tanah",
  "beli-rumah": "Beli rumah (Subsale / Projek Baharu)",
  sewaan: "Urusan sewaan kediaman & komersial",
  "kerjaya-ren": "Sertai kerjaya Perunding Hartanah (IQI ACE VP Group)"
};

function initConsultationForm() {
  const form = document.getElementById("consultationForm");
  const copyBtn = document.getElementById("copyInquiryBtn");
  const feedbackEl = document.getElementById("formFeedback");
  if (!form || !feedbackEl) return;

  const buildMessage = () => {
    const selectedTopic = form.querySelector('input[name="topic"]:checked')?.value || "jual-semak";
    const name = document.getElementById("clientName").value.trim();
    const location = document.getElementById("clientLocation").value.trim();
    const notes = document.getElementById("clientNotes").value.trim();

    if (!name || !location) {
      return { error: "Sila isi Nama Penuh dan Negeri / Kawasan anda terlebih dahulu." };
    }

    const topicText = TOPIC_LABELS[selectedTopic] || selectedTopic;
    const lines = [
      "Assalamualaikum & Salam Sejahtera VPProperty (IQI ACE VP Group),",
      "",
      `Nama: ${name}`,
      `Kawasan / Negeri: ${location}`,
      `Keperluan: ${topicText}`
    ];

    if (notes) {
      lines.push(`Catatan: ${notes}`);
    }

    lines.push("", "Mohon maklum balas daripada pasukan Dr. Nik Mohd Izual. Terima kasih.");
    return { text: lines.join("\n") };
  };

  const showFeedback = (htmlMessage, isError = false) => {
    feedbackEl.hidden = false;
    feedbackEl.classList.toggle("is-error", isError);
    feedbackEl.innerHTML = htmlMessage;
  };

  const copyToClipboard = async (text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const result = buildMessage();
    if (result.error) {
      showFeedback(result.error, true);
      return;
    }

    const encoded = encodeURIComponent(result.text);
    const cleanPhone = SITE_CONFIG.whatsappNumber.replace(/\D/g, "");

    if (cleanPhone) {
      window.open(`https://wa.me/${cleanPhone}?text=${encoded}`, "_blank", "noopener,noreferrer");
      showFeedback("Mesej pertanyaan anda telah dibuka di WhatsApp.");
    } else {
      try {
        await copyToClipboard(result.text);
      } catch (_) {
        // Ignore clipboard errors in restricted contexts
      }
      showFeedback(
        `Teks pertanyaan anda telah disediakan dan disalin ke papan keratan. Anda boleh terus berkongsi melalui <a href="https://wa.me/?text=${encoded}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700;">WhatsApp</a> atau layari portal rasmi <a href="${SITE_CONFIG.portalUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700;">vpproperty.co</a>.`
      );
    }
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const result = buildMessage();
      if (result.error) {
        showFeedback(result.error, true);
        return;
      }
      try {
        await copyToClipboard(result.text);
        showFeedback("Teks pertanyaan berjaya disalin! Anda boleh tampal terus di WhatsApp atau DM TikTok @vpproperty.");
      } catch (_) {
        showFeedback("Tidak dapat menyalin secara automatik. Sila gunakan butang WhatsApp di sebelah.", true);
      }
    });
  }
}
