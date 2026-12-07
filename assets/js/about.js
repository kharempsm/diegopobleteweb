(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function createMarquee(section) {
    const viewport = section.querySelector(".about-loop__viewport");
    const track = section.querySelector(".about-loop__track");
    const items = track.firstElementChild;
    const copy = items.cloneNode(true);
    const control = section.querySelector(".about-loop__motion");
    const speed = section.classList.contains("about-tools") ? 0.044 : 0.032;
    let frame = 0;
    let inView = true;
    let paused = false;
    let manualUntil = 0;
    let ramp = 0;
    let drag = null;
    let suppressClick = false;

    copy.setAttribute("aria-hidden", "true");
    copy.querySelectorAll("button").forEach((button) => { button.tabIndex = -1; });

    function sync() {
      cancelAnimationFrame(frame);
      control.hidden = reducedMotion.matches;

      if (reducedMotion.matches) {
        copy.remove();
        viewport.removeAttribute("data-loop");
        return;
      }

      if (!copy.isConnected) track.append(copy);
      const cycle = copy.getBoundingClientRect().left - items.getBoundingClientRect().left;
      if (cycle <= 0 || viewport.scrollWidth - viewport.clientWidth < Math.ceil(cycle)) return;

      viewport.setAttribute("data-loop", "");
      if (!inView || document.hidden) return;

      let position = viewport.scrollLeft;
      let lastTime = performance.now();

      function advance(time) {
        const elapsed = Math.min(time - lastTime, 50);
        lastTime = time;

        if (drag || time < manualUntil) {
          position = viewport.scrollLeft;
        } else {
          const resting = paused || section.hasAttribute("data-reading") ||
            viewport.matches(":focus-visible") || viewport.querySelector(":focus-visible");
          ramp = Math.max(0, Math.min(1, ramp + (resting ? -1 : 1) * elapsed / 800));
          if (ramp > 0) {
            const eased = ramp * ramp * (3 - 2 * ramp);
            position = (Math.max(0, position) + speed * eased * elapsed) % cycle;
            viewport.scrollLeft = position;
          } else {
            position = viewport.scrollLeft;
          }
        }
        frame = requestAnimationFrame(advance);
      }
      frame = requestAnimationFrame(advance);
    }

    function holdForInput() {
      manualUntil = performance.now() + 1350;
      ramp = 0;
    }

    viewport.addEventListener("pointerdown", (event) => {
      suppressClick = false;
      holdForInput();
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      if (event.target.closest('[aria-hidden="true"] button')) event.preventDefault();
      drag = { id: event.pointerId, x: event.clientX, position: viewport.scrollLeft, active: false };
    });

    viewport.addEventListener("pointermove", (event) => {
      if (!drag || drag.id !== event.pointerId) return;
      const distance = event.clientX - drag.x;
      if (!drag.active && Math.abs(distance) < 6) return;
      if (!drag.active) {
        drag.active = true;
        suppressClick = true;
        viewport.setPointerCapture(event.pointerId);
        viewport.setAttribute("data-dragging", "");
      }
      viewport.scrollLeft = drag.position - distance;
      holdForInput();
    });

    function releaseInput(event) {
      if (drag && drag.id !== event.pointerId) return;
      drag = null;
      viewport.removeAttribute("data-dragging");
      holdForInput();
    }

    window.addEventListener("pointerup", (event) => { if (drag) releaseInput(event); });
    viewport.addEventListener("pointercancel", releaseInput);
    viewport.addEventListener("touchend", holdForInput, { passive: true });
    viewport.addEventListener("wheel", (event) => {
      if (event.deltaX || event.shiftKey) holdForInput();
    }, { passive: true });
    viewport.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") holdForInput();
    });
    viewport.addEventListener("scroll", () => {
      if (performance.now() < manualUntil) holdForInput();
    }, { passive: true });
    viewport.addEventListener("dragstart", (event) => event.preventDefault());
    viewport.addEventListener("click", (event) => {
      if (!suppressClick || event.detail === 0) return;
      suppressClick = false;
      event.stopPropagation();
    }, true);

    control.addEventListener("click", () => {
      paused = !paused;
      control.textContent = paused ? "Resume motion" : "Pause motion";
    });
    window.addEventListener("resize", sync, { passive: true });
    document.addEventListener("visibilitychange", sync);
    reducedMotion.addEventListener("change", sync);
    document.fonts?.ready.then(sync);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        sync();
      }).observe(viewport);
    }
    sync();
  }

  const recommendations = document.querySelector(".about-page__reviews");
  let active = null;

  function showRecommendation(id) {
    if (active) active.hidden = true;
    active = id ? document.getElementById(id) : null;
    if (active) {
      active.hidden = false;
      active.scrollIntoView({ block: "nearest", behavior: reducedMotion.matches ? "instant" : "smooth" });
    }
    recommendations.toggleAttribute("data-reading", Boolean(active));
    recommendations.querySelectorAll(".about-review__summary").forEach((button) => {
      button.setAttribute("aria-expanded", String(button.getAttribute("aria-controls") === id));
    });
  }

  recommendations.addEventListener("click", (event) => {
    const button = event.target.closest(".about-review__summary");
    if (!button) return;
    const id = button.getAttribute("aria-controls");
    showRecommendation(active?.id === id ? null : id);
  });

  document.addEventListener("click", (event) => {
    if (!active || event.target.closest(".about-review__summary, .about-review__quote")) return;
    showRecommendation(null);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && active) showRecommendation(null);
  });

  document.querySelectorAll("[data-about-marquee]").forEach(createMarquee);
})();
