/*
 * LinkedIn recommendation photos.
 * Keep this array in the same order as the cards when you want to reorganize
 * the carousel. Text and role stay in the existing HTML so their exact wording
 * and layout remain unchanged.
 *
 * photoUpdated is an internal reminder only; it is never rendered.
 */
const recommendationPhotoData = [
  {
    "name": "Cristian Esteban Silva Inestrosa",
    "photoUrl": "assets/img/recomendaciones/cristian-silva.jpg"
  },
  {
    "name": "Icaro Arnaud",
    "photoUrl": "assets/img/recomendaciones/icaro-arnaud.jpg"
  },
  {
    "name": "Yuri Henrique Corrado Leone",
    "photoUrl": "assets/img/recomendaciones/yuri-leone.jpg"
  },
  {
    "name": "Larissa Perboire",
    "photoUrl": "assets/img/recomendaciones/larissa-perboire.jpg"
  },
  {
    "name": "Nicolas Bernazar Diaz",
    "photoUrl": "assets/img/recomendaciones/nicolas-bernazar.jpg",
    "aliases": [
      "Nicolás Bernazar Díaz"
    ]
  },
  {
    "name": "Juan Pablo Muñoz León",
    "photoUrl": "assets/img/recomendaciones/juan-pablo-munoz.jpg"
  },
  {
    "name": "Vanessa Arevalo Bazaes",
    "photoUrl": "assets/img/recomendaciones/vanessa-arevalo.jpg"
  },
  {
    "name": "Oscar Murphy Verdejo",
    "photoUrl": "assets/img/recomendaciones/oscar-murphy.jpg"
  },
  {
    "name": "Helmut Houzvic",
    "photoUrl": "assets/img/recomendaciones/helmut-houzvic.jpg"
  },
  {
    "name": "Luis Morales",
    "photoUrl": "assets/img/recomendaciones/luis-morales.jpg"
  },
  {
    "name": "Leonardo D'Amico Najum",
    "photoUrl": "assets/img/recomendaciones/leonardo-damico.jpg",
    "aliases": [
      "Leonardo D'amico"
    ]
  },
  {
    "name": "Kharem Suarez",
    "photoUrl": "assets/img/recomendaciones/kharem-suarez.jpg"
  },
  {
    "name": "Diego Salas Toledo",
    "photoUrl": "assets/img/recomendaciones/diego-salas-toledo.jpg"
  },
  {
    "name": "Geraldine Marie Valor Guerra",
    "photoUrl": "assets/img/recomendaciones/geraldine-valor.jpg",
    "aliases": [
      "Geraldine Valor"
    ]
  }
];

(() => {
  // Ajustes del comportamiento: pausa gradual, reanudación táctil y frame máximo.
  const MARQUEE_LERP_MS = 500;
  const MARQUEE_RESUME_DELAY_MS = 2200;
  const MARQUEE_MAX_FRAME_MS = 50;

  const normalize = (value) => String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "'")
    .trim()
    .toLowerCase();

  const initials = (name) => {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    return `${parts[0]?.[0] || ""}${parts[1]?.[0] || ""}`.toUpperCase();
  };

  const fallbackDataUrl = (name) => {
    const letters = initials(name);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144"><circle cx="72" cy="72" r="70" fill="#7894ad"/><text x="72" y="82" text-anchor="middle" fill="#fff" font-family="Arial,Helvetica,sans-serif" font-size="48" font-weight="700">${letters}</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  };

  const showInitials = (image, name, missingUrl = false) => {
    image.onerror = null;
    image.src = fallbackDataUrl(name);
    image.alt = `${name} — avatar with initials`;
    image.setAttribute("aria-label", image.alt);
    if (missingUrl) {
      console.info(`[Recomendaciones] Falta photoUrl para ${name}: completar la URL cuando esté disponible`);
    } else {
      console.warn(`[Recomendaciones] La foto de ${name} no carga: actualizar photoUrl`);
    }
  };

  const hydrate = () => {
    const profiles = new Map();
    const profileOrder = new Map();
    recommendationPhotoData.forEach((profile) => {
      profileOrder.set(normalize(profile.name), profileOrder.size);
      profiles.set(normalize(profile.name), profile);
      (profile.aliases || []).forEach((alias) => {
        profiles.set(normalize(alias), profile);
        profileOrder.set(normalize(alias), profileOrder.get(normalize(profile.name)));
      });
    });

    const cardsByContainer = new Map();
    document.querySelectorAll(".reviews__review").forEach((card) => {
      const cards = cardsByContainer.get(card.parentElement) || [];
      cards.push(card);
      cardsByContainer.set(card.parentElement, cards);
    });
    cardsByContainer.forEach((cards, container) => {
      cards.sort((a, b) => {
        const aName = normalize(a.querySelector(".review__name")?.textContent);
        const bName = normalize(b.querySelector(".review__name")?.textContent);
        return (profileOrder.get(aName) ?? Number.MAX_SAFE_INTEGER) -
          (profileOrder.get(bName) ?? Number.MAX_SAFE_INTEGER);
      }).forEach((card) => container.appendChild(card));
    });

    document.querySelectorAll(".reviews__review").forEach((card) => {
      const name = card.querySelector(".review__name")?.textContent.trim();
      const profile = profiles.get(normalize(name));
      const image = card.querySelector(".review__image");
      if (!profile || !image) return;

      image.width = 144;
      image.height = 144;
      image.loading = "lazy";
      image.decoding = "async";
      image.alt = `Foto de ${name}`;
      image.setAttribute("referrerpolicy", "no-referrer");
      image.onerror = () => showInitials(image, name, false);

      if (profile.photoUrl) {
        image.src = profile.photoUrl;
      } else {
        showInitials(image, name, true);
      }
    });

    initializeHomeMarquee();
  };

  const initializeHomeMarquee = () => {
    const container = document.querySelector(".reviews__container2");
    if (!container || container.dataset.marqueeReady === "true") return;
    container.dataset.marqueeReady = "true";

    const cards = [...container.querySelectorAll(":scope > .reviews__review2")];
    if (!cards.length) return;

    const viewport = document.createElement("div");
    viewport.className = "reviews__marquee-viewport";
    const track = document.createElement("div");
    track.className = "reviews__marquee-track";
    cards.forEach((card) => track.appendChild(card));
    cards.forEach((card) => {
      const clone = card.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.querySelectorAll("a, button, [tabindex]").forEach((element) => element.setAttribute("tabindex", "-1"));
      track.appendChild(clone);
    });
    viewport.appendChild(track);
    container.replaceChildren(viewport);

    const control = document.createElement("button");
    control.type = "button";
    control.className = "recommendations-marquee__control";
    control.setAttribute("aria-label", "Pause recommendations");
    control.setAttribute("aria-pressed", "false");
    control.innerHTML = '<i class="fa-solid fa-pause" aria-hidden="true"></i>';
    container.appendChild(control);

    let loopDistance = 0;
    let position = 0;
    let lastTime = performance.now();
    let currentFactor = 1;
    let targetFactor = 1;
    let activeCard = null;
    let sectionVisible = true;
    let manuallyPaused = false;
    let resumeTimer;

    const measure = () => {
      loopDistance = track.children[cards.length].offsetLeft - cards[0].offsetLeft;
      if (loopDistance > 0) position = ((position % loopDistance) + loopDistance) % loopDistance;
    };
    const setActive = (card) => {
      activeCard = card;
      container.classList.toggle("has-hover", Boolean(card));
      track.querySelectorAll(".reviews__review2").forEach((item) => item.classList.toggle("is-active", item === card));
      targetFactor = card ? 0 : (manuallyPaused ? 0 : 1);
    };
    const scheduleResume = () => {
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => { if (!manuallyPaused && !activeCard) targetFactor = 1; }, MARQUEE_RESUME_DELAY_MS);
    };
    const bindCard = (card) => {
      card.tabIndex = card.getAttribute("aria-hidden") === "true" ? -1 : 0;
      card.addEventListener("pointerenter", () => setActive(card));
      card.addEventListener("pointerleave", () => { setActive(null); scheduleResume(); });
      card.addEventListener("focusin", () => setActive(card));
      card.addEventListener("focusout", (event) => { if (!card.contains(event.relatedTarget)) { setActive(null); scheduleResume(); } });
      card.addEventListener("click", () => {
        if (window.matchMedia("(hover: none)").matches) {
          setActive(activeCard === card ? null : card);
          if (!activeCard) scheduleResume();
        }
      });
    };
    track.querySelectorAll(".reviews__review2").forEach(bindCard);
    document.addEventListener("pointerdown", (event) => {
      if (window.matchMedia("(hover: none)").matches && !container.contains(event.target)) {
        setActive(null);
        scheduleResume();
      }
    }, { passive: true });
    control.addEventListener("click", () => {
      manuallyPaused = !manuallyPaused;
      targetFactor = manuallyPaused ? 0 : 1;
      control.setAttribute("aria-pressed", String(manuallyPaused));
      control.setAttribute("aria-label", manuallyPaused ? "Play recommendations" : "Pause recommendations");
      control.innerHTML = `<i class="fa-solid fa-${manuallyPaused ? "play" : "pause"}" aria-hidden="true"></i>`;
      container.classList.toggle("is-paused", manuallyPaused);
    });

    const observer = new IntersectionObserver(([entry]) => {
      sectionVisible = entry.isIntersecting;
      if (!sectionVisible) targetFactor = 0;
      else if (!manuallyPaused && !activeCard) targetFactor = 1;
    }, { threshold: 0.05 });
    observer.observe(container);
    document.addEventListener("visibilitychange", () => { if (document.hidden) targetFactor = 0; else if (!manuallyPaused && !activeCard && sectionVisible) targetFactor = 1; });
    window.addEventListener("resize", () => window.requestAnimationFrame(measure), { passive: true });
    measure();

    const animate = (now) => {
      const delta = Math.min(now - lastTime, MARQUEE_MAX_FRAME_MS);
      lastTime = now;
      currentFactor += (targetFactor - currentFactor) * Math.min(1, delta / MARQUEE_LERP_MS);
      if (loopDistance && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        position = (position + (Number.parseFloat(getComputedStyle(container).getPropertyValue("--marquee-speed")) || 36) * delta / 1000 * currentFactor) % loopDistance;
        track.style.transform = `translate3d(${-position}px, 0, 0)`;
      }
      window.requestAnimationFrame(animate);
    };
    window.requestAnimationFrame(animate);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", hydrate, { once: true });
  } else {
    hydrate();
  }
})();
