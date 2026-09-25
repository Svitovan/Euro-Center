/**
 * Claim Notification Form Client-side Controller
 * Handles:
 * 1. Phone Country Code Combobox & Native Mobile Select Sync
 * 2. "Same as Policy Holder" data duplication
 * 3. Drag-and-drop document upload with 2MB validation
 * 4. Client-side form validation & mock submission with success screen
 */

document.addEventListener("DOMContentLoaded", () => {
  initPhoneInputs();
  initCopyButtons();
  initFileUpload();
  initFormSubmission();
  initStepperNavigation();
});

/* ==========================================================================
   1. Phone Input & Country Selector Logic
   ========================================================================== */
function initPhoneInputs() {
  const wrappers = document.querySelectorAll("[data-phone-wrapper]");
  if (!wrappers.length) return;

  // Timezone-based country detection mapping
  const tzMap = {
    "Europe/Prague": { code: "CZ", dial: "+420", flag: "🇨🇿" },
    "Europe/Berlin": { code: "DE", dial: "+49", flag: "🇩🇪" },
    "Europe/Copenhagen": { code: "DK", dial: "+45", flag: "🇩🇰" },
    "Europe/Madrid": { code: "ES", dial: "+34", flag: "🇪🇸" },
    "Europe/Paris": { code: "FR", dial: "+33", flag: "🇫🇷" },
    "Europe/Rome": { code: "IT", dial: "+39", flag: "🇮🇹" },
    "Europe/Warsaw": { code: "PL", dial: "+48", flag: "🇵🇱" },
    "Europe/Stockholm": { code: "SE", dial: "+46", flag: "🇸🇪" },
    "Europe/Oslo": { code: "NO", dial: "+47", flag: "🇳🇴" },
    "Europe/Helsinki": { code: "FI", dial: "+358", flag: "🇫🇮" },
    "Europe/London": { code: "GB", dial: "+44", flag: "🇬🇧" },
    "Asia/Bangkok": { code: "TH", dial: "+66", flag: "🇹🇭" },
    "America/New_York": { code: "US", dial: "+1", flag: "🇺🇸" },
    "America/Chicago": { code: "US", dial: "+1", flag: "🇺🇸" },
    "America/Los_Angeles": { code: "US", dial: "+1", flag: "🇺🇸" },
  };

  let detectedCountry = null;
  try {
    const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (userTz && tzMap[userTz]) {
      detectedCountry = tzMap[userTz];
    }
  } catch {
    // Fallback silently if Intl is unsupported
  }

  wrappers.forEach((wrapper) => {
    const btn = wrapper.querySelector(".phone-combobox-btn");
    const popover = wrapper.querySelector(".phone-popover");
    const searchInput = wrapper.querySelector(".phone-search-input");
    const options = wrapper.querySelectorAll(".phone-option");
    const nativeSelect = wrapper.querySelector(".phone-native-select");
    const phoneInput = wrapper.querySelector(".phone-number-input");

    if (!btn || !popover) return;

    // Apply detected country on initial load if available
    if (detectedCountry) {
      setPhoneCountry(
        wrapper,
        detectedCountry.code,
        detectedCountry.dial,
        detectedCountry.flag,
      );
    }

    // Toggle popover
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isExpanded = btn.getAttribute("aria-expanded") === "true";
      closeAllPhonePopovers();
      if (!isExpanded) {
        openPopover(btn, popover, searchInput);
      }
    });

    // Search filter
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        const query = searchInput.value.trim().toLowerCase();
        options.forEach((opt) => {
          const name = (opt.dataset.name || "").toLowerCase();
          const dial = (opt.dataset.dial || "").toLowerCase();
          const code = (opt.dataset.code || "").toLowerCase();
          const match =
            name.includes(query) ||
            dial.includes(query) ||
            code.includes(query);
          opt.style.display = match ? "flex" : "none";
        });
      });

      // Prevent closing when clicking inside search input
      searchInput.addEventListener("click", (e) => e.stopPropagation());
    }

    // Option click
    options.forEach((opt) => {
      opt.addEventListener("click", (e) => {
        e.stopPropagation();
        const code = opt.dataset.code;
        const dial = opt.dataset.dial;
        const flag = opt.dataset.flag;
        setPhoneCountry(wrapper, code, dial, flag);
        closePopover(btn, popover);
        if (phoneInput) phoneInput.focus();
      });
    });

    // Native select change on mobile
    if (nativeSelect) {
      nativeSelect.addEventListener("change", () => {
        const selectedOpt = nativeSelect.options[nativeSelect.selectedIndex];
        if (selectedOpt) {
          const dial = selectedOpt.value;
          const code = selectedOpt.dataset.code;
          const flag = selectedOpt.dataset.flag;
          setPhoneCountry(wrapper, code, dial, flag);
        }
      });
    }
  });

  // Global listener to close popovers on outside click or escape
  document.addEventListener("click", () => closeAllPhonePopovers());
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllPhonePopovers();
  });
}

function openPopover(btn, popover, searchInput) {
  popover.removeAttribute("hidden");
  btn.setAttribute("aria-expanded", "true");
  if (searchInput) {
    searchInput.value = "";
    const options = popover.querySelectorAll(".phone-option");
    options.forEach((opt) => (opt.style.display = "flex"));
    setTimeout(() => searchInput.focus(), 50);
  }
}

function closePopover(btn, popover) {
  popover.setAttribute("hidden", "");
  btn.setAttribute("aria-expanded", "false");
}

function closeAllPhonePopovers() {
  document.querySelectorAll(".phone-popover:not([hidden])").forEach((pop) => {
    pop.setAttribute("hidden", "");
  });
  document
    .querySelectorAll('.phone-combobox-btn[aria-expanded="true"]')
    .forEach((b) => {
      b.setAttribute("aria-expanded", "false");
    });
}

/**
 * Public helper to set phone country programmatically
 */
export function setPhoneCountry(wrapper, code, dial, flag) {
  if (!wrapper) return;
  const flagEl = wrapper.querySelector(".phone-flag");
  const dialEl = wrapper.querySelector(".phone-dial-code");
  const isoHidden = wrapper.querySelector(".phone-iso-hidden");
  const nativeSelect = wrapper.querySelector(".phone-native-select");
  const options = wrapper.querySelectorAll(".phone-option");

  if (flagEl && flag) flagEl.textContent = flag;
  if (dialEl && dial) dialEl.textContent = dial;
  if (isoHidden && code) isoHidden.value = code;

  if (nativeSelect) {
    for (let i = 0; i < nativeSelect.options.length; i++) {
      if (
        nativeSelect.options[i].dataset.code === code ||
        nativeSelect.options[i].value === dial
      ) {
        nativeSelect.selectedIndex = i;
        break;
      }
    }
  }

  // Update selected class in popover options
  options.forEach((opt) => {
    const isSelected = opt.dataset.code === code || opt.dataset.dial === dial;
    opt.classList.toggle("selected", isSelected);
    opt.setAttribute("aria-selected", isSelected ? "true" : "false");
  });

  wrapper.dataset.selectedCode = code;
  wrapper.dataset.selectedDial = dial;
}

/* ==========================================================================
   2. "Same as Policy Holder" Data Duplication
   ========================================================================== */
function initCopyButtons() {
  const claimantCopyBtn = document.getElementById(
    "copy-policyholder-to-claimant",
  );
  if (claimantCopyBtn) {
    claimantCopyBtn.addEventListener("click", policyHolderEqualClaimant);
  }

  const contactCopyBtn = document.getElementById(
    "copy-policyholder-to-contact",
  );
  if (contactCopyBtn) {
    contactCopyBtn.addEventListener("click", policyHolderEqualContactPerson);
  }
}

function policyHolderEqualClaimant() {
  // First Name & Surname
  const phName = document.getElementById("policyHolder-name")?.value || "";
  const phSurname =
    document.getElementById("policyHolder-surname")?.value || "";
  const phEmail = document.getElementById("policyHolder-email")?.value || "";
  const phPhone = document.getElementById("policyHolder-phone")?.value || "";

  const claimantName = document.getElementById("claimant-name");
  const claimantSurname = document.getElementById("claimant-surname");
  const claimantEmail = document.getElementById("claimant-email");
  const claimantPhone = document.getElementById("claimant-phone");
  const claimantType = document.getElementById("claimant-type");

  if (claimantName) claimantName.value = phName;
  if (claimantSurname) claimantSurname.value = phSurname;
  if (claimantEmail) claimantEmail.value = phEmail;
  if (claimantPhone) claimantPhone.value = phPhone;
  if (claimantType) claimantType.selectedIndex = 0;

  // Gender
  const checkedPhGender = document.querySelector(
    'input[name="policy-holder-gender"]:checked',
  );
  if (checkedPhGender) {
    const claimantGenderRadio = document.querySelector(
      `input[name="claimant-gender"][value="${checkedPhGender.value}"]`,
    );
    if (claimantGenderRadio) claimantGenderRadio.checked = true;
  }

  // Phone Country Code
  const phWrapper = document.getElementById("policyHolder-phone-wrapper");
  const claimantWrapper = document.getElementById("claimant-phone-wrapper");
  if (phWrapper && claimantWrapper) {
    const code = phWrapper.dataset.selectedCode;
    const dial = phWrapper.dataset.selectedDial;
    const flag = phWrapper.querySelector(".phone-flag")?.textContent;
    setPhoneCountry(claimantWrapper, code, dial, flag);
  }

  showCopyFeedback("copy-claimant-feedback");
}

function policyHolderEqualContactPerson() {
  const phName = document.getElementById("policyHolder-name")?.value || "";
  const phSurname =
    document.getElementById("policyHolder-surname")?.value || "";
  const phEmail = document.getElementById("policyHolder-email")?.value || "";
  const phPhone = document.getElementById("policyHolder-phone")?.value || "";

  const cpName = document.getElementById("contactPerson-name");
  const cpSurname = document.getElementById("contactPerson-surname");
  const cpEmail = document.getElementById("contactPerson-email");
  const cpPhone = document.getElementById("contactPerson-phone");
  const cpType = document.getElementById("contactPerson-type");

  if (cpName) cpName.value = phName;
  if (cpSurname) cpSurname.value = phSurname;
  if (cpEmail) cpEmail.value = phEmail;
  if (cpPhone) cpPhone.value = phPhone;
  if (cpType) cpType.selectedIndex = 0;

  // Gender
  const checkedPhGender = document.querySelector(
    'input[name="policy-holder-gender"]:checked',
  );
  if (checkedPhGender) {
    const cpGenderRadio = document.querySelector(
      `input[name="contact-person-gender"][value="${checkedPhGender.value}"]`,
    );
    if (cpGenderRadio) cpGenderRadio.checked = true;
  }

  // Phone Country Code
  const phWrapper = document.getElementById("policyHolder-phone-wrapper");
  const cpWrapper = document.getElementById("contactPerson-phone-wrapper");
  if (phWrapper && cpWrapper) {
    const code = phWrapper.dataset.selectedCode;
    const dial = phWrapper.dataset.selectedDial;
    const flag = phWrapper.querySelector(".phone-flag")?.textContent;
    setPhoneCountry(cpWrapper, code, dial, flag);
  }

  showCopyFeedback("copy-contact-feedback");
}

function showCopyFeedback(feedbackId) {
  const el = document.getElementById(feedbackId);
  if (!el) return;
  el.classList.add("visible");
  setTimeout(() => {
    el.classList.remove("visible");
  }, 2500);
}

// Attach to window so inline onclick in HTML (if any) still works smoothly
window.policyHolderEqualClaimant = policyHolderEqualClaimant;
window.policyHolderEqualContactPerson = policyHolderEqualContactPerson;

/* ==========================================================================
   3. File Upload with Drag & Drop and Size Limit
   ========================================================================== */
function initFileUpload() {
  const component = document.querySelector(".file-upload-component");
  if (!component) return;

  const dropzone = component.querySelector(".file-dropzone");
  const fileInput = component.querySelector(".file-input-hidden");
  const fileList = component.querySelector(".file-list");
  const errorEl = component.querySelector(".file-upload-error");

  const maxFiles = parseInt(component.dataset.maxFiles || "3", 10);
  const maxSizeMb = parseFloat(component.dataset.maxSizeMb || "2");
  const maxSizeBytes = maxSizeMb * 1024 * 1024;

  let attachedFiles = [];

  function showError(msg) {
    if (!errorEl) return;
    errorEl.textContent = msg;
    errorEl.removeAttribute("hidden");
  }

  function clearError() {
    if (!errorEl) return;
    errorEl.setAttribute("hidden", "");
    errorEl.textContent = "";
  }

  function renderFileList() {
    if (!fileList) return;
    fileList.innerHTML = "";
    attachedFiles.forEach((file, index) => {
      const item = document.createElement("div");
      item.className = "file-item";

      const sizeKb = (file.size / 1024).toFixed(1);
      const sizeStr =
        file.size >= 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
          : `${sizeKb} KB`;

      item.innerHTML = `
        <div class="file-item-left">
          <svg class="file-item-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
          </svg>
          <div class="file-item-info">
            <span class="file-item-name"></span>
            <span class="file-item-size"></span>
          </div>
        </div>
        <button type="button" class="file-remove-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      `;

      const nameEl = item.querySelector(".file-item-name");
      nameEl.textContent = file.name;
      nameEl.title = file.name;
      item.querySelector(".file-item-size").textContent = sizeStr;

      const removeBtn = item.querySelector(".file-remove-btn");
      removeBtn.dataset.index = String(index);
      removeBtn.setAttribute("aria-label", `Remove ${file.name}`);
      removeBtn.addEventListener("click", () => {
        attachedFiles.splice(index, 1);
        renderFileList();
      });

      fileList.appendChild(item);
    });
  }

  function handleFiles(newFiles) {
    clearError();
    for (const file of newFiles) {
      if (attachedFiles.length >= maxFiles) {
        showError(`Maximum of ${maxFiles} files allowed.`);
        break;
      }

      if (file.size > maxSizeBytes) {
        showError(`File "${file.name}" exceeds the ${maxSizeMb} MB limit.`);
        continue;
      }

      const ext = "." + file.name.split(".").pop().toLowerCase();
      const allowedExts = [".pdf", ".txt", ".jpg", ".jpeg", ".png", ".webp"];
      if (
        !allowedExts.includes(ext) &&
        !file.type.startsWith("image/") &&
        file.type !== "application/pdf" &&
        file.type !== "text/plain"
      ) {
        showError(
          `File format not supported for "${file.name}". Please upload PDF, TXT or images.`,
        );
        continue;
      }

      // Check if already added
      const isDuplicate = attachedFiles.some(
        (f) => f.name === file.name && f.size === file.size,
      );
      if (!isDuplicate) {
        attachedFiles.push(file);
      }
    }
    renderFileList();
  }

  dropzone.addEventListener("click", () => fileInput.click());
  dropzone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInput.click();
    }
  });

  fileInput.addEventListener("change", () => {
    if (fileInput.files) {
      handleFiles(Array.from(fileInput.files));
      fileInput.value = ""; // Reset input so same file can be re-selected if removed
    }
  });

  // Drag & drop handlers
  ["dragenter", "dragover"].forEach((eventName) => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add("dragover");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.remove("dragover");
    });
  });

  dropzone.addEventListener("drop", (e) => {
    if (e.dataTransfer && e.dataTransfer.files) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  });
}

/* ==========================================================================
   4. Client-side Form Validation & Mock Submission
   ========================================================================== */
function initFormSubmission() {
  const form = document.getElementById("claim-notification-form");
  const successCard = document.getElementById("claim-success-card");
  const submitBtn = document.getElementById("submit-claim-btn");
  const resetBtn = document.getElementById("btn-submit-another-claim");

  if (!form || !successCard) return;

  const isThai =
    document.documentElement.lang === "th" ||
    document.body.classList.contains("lang-th") ||
    window.location.pathname.includes("-th");
  const originalSubmitHtml = submitBtn ? submitBtn.innerHTML : "";

  // Set today's date as maximum for Date of Birth & Trip Start
  const today = new Date().toISOString().split("T")[0];
  const dobInput = document.getElementById("policyHolder-dateOfBirth");
  if (dobInput) dobInput.setAttribute("max", today);

  const tripStartInput = document.getElementById("trip-start");
  if (tripStartInput) tripStartInput.setAttribute("max", today);

  const tripEndInput = document.getElementById("trip-end");
  if (tripStartInput && tripEndInput) {
    tripStartInput.addEventListener("change", () => {
      if (tripStartInput.value) {
        tripEndInput.setAttribute("min", tripStartInput.value);
      }
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Check HTML5 validity
    if (!form.checkValidity()) {
      form.reportValidity();
      const firstInvalid = form.querySelector(":invalid");
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        firstInvalid.focus();
      }
      return;
    }

    // Trip dates logical validation
    if (
      tripStartInput &&
      tripEndInput &&
      tripStartInput.value &&
      tripEndInput.value
    ) {
      if (new Date(tripEndInput.value) < new Date(tripStartInput.value)) {
        alert(
          isThai
            ? "วันสิ้นสุดการเดินทางต้องไม่อยู่ก่อนวันเริ่มเดินทาง"
            : "Trip End date cannot be earlier than Trip Start date.",
        );
        tripEndInput.focus();
        return;
      }
    }

    // Set loading state
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <span class="btn-spinner" aria-hidden="true"></span>
        <span>${isThai ? "กำลังส่งข้อมูล..." : "Submitting claim..."}</span>
      `;
    }

    // Collect data for the summary screen
    const policyHolderName =
      `${document.getElementById("policyHolder-name")?.value || ""} ${document.getElementById("policyHolder-surname")?.value || ""}`.trim();
    const claimantName =
      `${document.getElementById("claimant-name")?.value || ""} ${document.getElementById("claimant-surname")?.value || ""}`.trim();
    const insuranceCompany =
      document.getElementById("insurance-company")?.value ||
      (isThai ? "ไม่มีข้อมูล" : "N/A");
    const policyNumber =
      document.getElementById("policy-number")?.value ||
      (isThai ? "ไม่มีข้อมูล" : "N/A");
    const destCountry =
      document.getElementById("destination-country")?.value ||
      (isThai ? "ไม่มีข้อมูล" : "N/A");

    // Simulate network delay (Option D: Mock submission)
    await new Promise((resolve) => setTimeout(resolve, 1200));

    // Generate reference code: EC-CLM-2026-XXXXXX
    const randomSix = Math.floor(100000 + Math.random() * 900000);
    const refCode = `EC-CLM-${new Date().getFullYear()}-${randomSix}`;

    // Fill summary fields
    const refEl = document.getElementById("success-ref-code");
    if (refEl) refEl.textContent = refCode;

    const sHolder = document.getElementById("summary-policy-holder");
    if (sHolder)
      sHolder.textContent =
        policyHolderName || (isThai ? "ไม่ระบุ" : "Not provided");

    const sClaimant = document.getElementById("summary-claimant");
    if (sClaimant) sClaimant.textContent = claimantName || policyHolderName;

    const sInsurance = document.getElementById("summary-insurance");
    if (sInsurance) sInsurance.textContent = insuranceCompany;

    const sPolicy = document.getElementById("summary-policy-num");
    if (sPolicy) sPolicy.textContent = policyNumber;

    const sDest = document.getElementById("summary-destination");
    if (sDest) sDest.textContent = destCountry;

    const sTime = document.getElementById("summary-time");
    if (sTime) {
      sTime.textContent = new Date().toLocaleString(
        isThai ? "th-TH" : "en-US",
        {
          dateStyle: "medium",
          timeStyle: "short",
        },
      );
    }

    // Switch view
    form.style.display = "none";
    const stepper = document.getElementById("claim-stepper-nav");
    if (stepper) stepper.style.display = "none";
    successCard.removeAttribute("hidden");
    successCard.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Reset & submit another
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      form.reset();
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalSubmitHtml;
      }
      successCard.setAttribute("hidden", "");
      form.style.display = "flex";
      const stepper = document.getElementById("claim-stepper-nav");
      if (stepper) stepper.style.display = "flex";
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}

/* ==========================================================================
   5. Stepper Smooth Scroll Navigation
   ========================================================================== */
function initStepperNavigation() {
  const pills = document.querySelectorAll(".step-pill");
  pills.forEach((pill) => {
    pill.addEventListener("click", (e) => {
      e.preventDefault();
      const targetId = pill.getAttribute("href");
      if (targetId && targetId.startsWith("#")) {
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    });
  });
}
