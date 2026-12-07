(() => {
  const catalog = document.querySelector(".project-catalog");
  if (!catalog) return;

  const search = catalog.querySelector(".project-search");
  const input = search.elements.namedItem("keyword");
  const topic = search.elements.namedItem("topic");
  const clear = search.querySelector(".project-search__clear");
  const status = catalog.querySelector(".project-search__status");
  const empty = catalog.querySelector(".project-search__empty");
  const groups = [...catalog.querySelectorAll(".project-board")];
  const normalize = (text) => text.normalize("NFD").toLowerCase()
    .replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const cases = [...catalog.querySelectorAll(".project-case")].map((card) => ({
    card,
    terms: normalize(`${card.textContent} ${card.dataset.keywords || ""}`),
  }));
  let openCase = null;

  function filterCases() {
    const words = normalize(input.value).split(/\s+/).filter(Boolean);
    let count = 0;

    for (const { card, terms } of cases) {
      const matches = (!topic.value || card.dataset.topic === topic.value) &&
        words.every((word) => terms.includes(word));
      card.hidden = !matches;
      if (matches) count += 1;
      else if (card.open) card.open = false;
    }

    groups.forEach((group) => { group.hidden = !group.querySelector(".project-case:not([hidden])"); });
    status.textContent = count === cases.length
      ? `${count} cases`
      : `${count} of ${cases.length} cases`;
    empty.hidden = count > 0;
    clear.disabled = !(input.value || topic.value);
  }

  function showLinkedCase() {
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const card = document.getElementById(id)?.closest(".project-case");
    if (!card || !catalog.contains(card)) return;

    if (card.hidden) {
      search.reset();
      filterCases();
    }
    card.open = true;
    card.scrollIntoView({ block: "start" });
  }

  catalog.addEventListener("toggle", (event) => {
    const card = event.target;
    if (!card.matches(".project-case") || !card.open) return;

    if (openCase && openCase !== card) openCase.open = false;
    openCase = card;
    card.querySelector("summary").scrollIntoView({ block: "nearest" });
  }, true);

  catalog.addEventListener("click", (event) => {
    const button = event.target.closest(".project-case__close");
    if (!button) return;

    const card = button.closest(".project-case");
    card.open = false;
    card.querySelector("summary").focus();
  });

  search.addEventListener("submit", (event) => { event.preventDefault(); });
  input.addEventListener("input", filterCases);
  topic.addEventListener("change", filterCases);
  clear.addEventListener("click", () => {
    search.reset();
    filterCases();
    input.focus();
  });
  window.addEventListener("hashchange", showLinkedCase);

  catalog.dataset.enhanced = "true";
  search.hidden = false;
  filterCases();
  showLinkedCase();
})();
