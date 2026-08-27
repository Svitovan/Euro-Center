document.addEventListener("DOMContentLoaded", () => {
  const hamburger = document.getElementById("hamburger-btn");
  const mobileNav = document.getElementById("mobile-nav-overlay");

  if (hamburger && mobileNav) {
    const mobileCloseBtn = document.getElementById("mobile-nav-close-btn");
    const mobileLinks = mobileNav.querySelectorAll(".mobile-nav-link");
    const focusableSelector =
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const openMobileNav = () => {
      hamburger.classList.add("active");
      mobileNav.classList.add("active");
      hamburger.setAttribute("aria-expanded", "true");
      mobileNav.setAttribute("aria-hidden", "false");
      mobileNav.removeAttribute("inert");
      document.body.style.overflow = "hidden";
      if (mobileCloseBtn) mobileCloseBtn.focus();
    };

    const closeMobileNav = (restoreFocus = true) => {
      const wasOpen = mobileNav.classList.contains("active");
      hamburger.classList.remove("active");
      mobileNav.classList.remove("active");
      hamburger.setAttribute("aria-expanded", "false");
      mobileNav.setAttribute("aria-hidden", "true");
      mobileNav.setAttribute("inert", "");
      document.body.style.overflow = "";
      if (wasOpen && restoreFocus) hamburger.focus();
    };

    hamburger.addEventListener("click", () => {
      if (mobileNav.classList.contains("active")) closeMobileNav();
      else openMobileNav();
    });

    if (mobileCloseBtn)
      mobileCloseBtn.addEventListener("click", () => closeMobileNav());
    mobileLinks.forEach((link) =>
      link.addEventListener("click", () => closeMobileNav(false)),
    );

    document.addEventListener("keydown", (event) => {
      if (!mobileNav.classList.contains("active")) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeMobileNav();
        return;
      }

      if (event.key !== "Tab") return;
      const focusableElements = Array.from(
        mobileNav.querySelectorAll(focusableSelector),
      );
      if (focusableElements.length === 0) {
        event.preventDefault();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 992 && mobileNav.classList.contains("active"))
        closeMobileNav(false);
    });
  }
});
