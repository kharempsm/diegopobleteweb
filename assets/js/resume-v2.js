(() => {
  const map = document.querySelector(".career-map");
  if (!map) return;

  const board = map.querySelector(".career-map__board");
  if (!board) return;
  const nodes = [...board.querySelectorAll(".career-map__node")];
  const roles = nodes.map((node) => {
    const detail = document.getElementById(node.getAttribute("aria-controls"));
    return { node, detail, close: detail?.querySelector(".career-map__close") };
  });
  if (!roles.length || roles.some(({ detail, close }) => !detail || !close)) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileLayout = window.matchMedia("(max-width: 767px)");
  const motionButton = document.querySelector(".resume-v2__motion");
  const englishBanner = map.querySelector(".career-map__english");
  const countryList = englishBanner?.querySelector(".career-map__countries");
  const countries = Array.from(countryList?.children ?? []);
  const countryCopies = [];
  let activeRole = null;
  let countryFrame = 0;
  let manualScrollUntil = 0;

  function closeRole({ returnFocus = false } = {}) {
    if (!activeRole) return;

    activeRole.node.setAttribute("aria-expanded", "false");
    if (returnFocus) activeRole.node.focus();
    activeRole.detail.hidden = true;
    activeRole.detail.classList.remove("is-opening");
    activeRole = null;
  }

  function openRole(role, { focusDetail = false } = {}) {
    closeRole();
    activeRole = role;
    role.node.setAttribute("aria-expanded", "true");
    role.detail.hidden = false;
    role.detail.classList.add("is-opening");

    const header = role.detail.querySelector(".career-map__detail-header");
    if (focusDetail) header.querySelector("h3").focus({ preventScroll: true });
    header.scrollIntoView({
      block: "center",
      behavior: reduceMotion.matches ? "instant" : "smooth",
    });
  }

  roles.forEach((role) => {
    const { node, detail, close } = role;
    node.setAttribute("aria-expanded", "false");
    detail.hidden = true;
    close.hidden = false;
    node.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (activeRole === role) closeRole();
      else openRole(role, { focusDetail: event.detail === 0 });
    });
    close.addEventListener("click", () => closeRole({ returnFocus: true }));
  });

  map.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && activeRole) {
      event.preventDefault();
      closeRole({ returnFocus: true });
    }
  });

  const roleFromHash = roles.find(({ detail }) => {
    const headingId = detail.getAttribute("aria-labelledby");
    return location.hash === `#${detail.id}` || location.hash === `#${headingId}`;
  });
  if (roleFromHash) openRole(roleFromHash);

  if (englishBanner && "ResizeObserver" in window) {
    const bannerObserver = new ResizeObserver(() => {
      document.body.style.setProperty("--english-banner-height", `${englishBanner.offsetHeight}px`);
      syncCountryScroll();
    });
    bannerObserver.observe(englishBanner);
  }

  function syncCountryScroll() {
    cancelAnimationFrame(countryFrame);
    if (!countries.length) return;

    if (!mobileLayout.matches || reduceMotion.matches) {
      countryCopies.flat().forEach((copy) => copy.remove());
      countryCopies.length = 0;
      countryList.removeAttribute("data-country-loop");
      return;
    }

    if (document.body.hasAttribute("data-motion-paused") || document.hidden || !countryList.clientWidth) return;

    if (!countryCopies.length) appendCountryCopy();

    const cycleWidth = countryCopies[0][0].getBoundingClientRect().left - countries[0].getBoundingClientRect().left;
    if (cycleWidth <= 0) return;

    // Keep a full viewport of repeated items available when the first cycle ends.
    const missingWidth = Math.ceil(cycleWidth) + countryList.clientWidth - countryList.scrollWidth;
    const copiesNeeded = countryCopies.length + Math.ceil(missingWidth / cycleWidth);
    while (countryCopies.length < copiesNeeded) appendCountryCopy();
    countryList.setAttribute("data-country-loop", "");

    let offset = Math.max(0, countryList.scrollLeft);
    let previousTime = performance.now();

    function advance(time) {
      const elapsed = Math.min(time - previousTime, 50);
      previousTime = time;

      if (time < manualScrollUntil || countryList.matches(":focus-visible")) {
        offset = Math.max(0, countryList.scrollLeft);
      } else {
        offset = (offset + elapsed * 0.028) % cycleWidth;
        countryList.scrollLeft = offset;
      }

      countryFrame = requestAnimationFrame(advance);
    }

    countryFrame = requestAnimationFrame(advance);
  }

  function appendCountryCopy() {
    const copies = countries.map((country) => {
      const copy = country.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      return copy;
    });
    countryList.append(...copies);
    countryCopies.push(copies);
  }

  if (countryList) {
    const allowManualScroll = () => { manualScrollUntil = performance.now() + 3000; };
    countryList.addEventListener("pointerdown", allowManualScroll, { passive: true });
    countryList.addEventListener("pointerup", allowManualScroll, { passive: true });
    countryList.addEventListener("pointercancel", allowManualScroll, { passive: true });
    countryList.addEventListener("wheel", allowManualScroll, { passive: true });
    mobileLayout.addEventListener("change", syncCountryScroll);
    reduceMotion.addEventListener("change", syncCountryScroll);
    document.addEventListener("visibilitychange", syncCountryScroll);
    document.fonts?.ready.then(syncCountryScroll);
    syncCountryScroll();
  }

  if (motionButton) {
    const syncMotionButton = () => { motionButton.hidden = reduceMotion.matches; };
    syncMotionButton();
    reduceMotion.addEventListener("change", syncMotionButton);
    motionButton.addEventListener("click", () => {
      const motionPaused = document.body.toggleAttribute("data-motion-paused");
      motionButton.textContent = motionPaused ? "Resume motion" : "Pause motion";
      syncCountryScroll();
    });
  }
})();
