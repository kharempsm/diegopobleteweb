// Register before the first paint. Both snapshots must use the same scope,
// including when going back or forward through the browser history.
(() => {
  function selectPanel(event) {
    if (!event.viewTransition?.types || !window.navigation) return;

    const other = event.type === "pageswap"
      ? event.activation?.entry
      : window.navigation.activation?.from;

    if (!other?.url || /\/how-i-work(?:\.html)?\/?$/.test(new URL(other.url).pathname)) return;
    event.viewTransition.types.add("portfolio-panel");
  }

  window.addEventListener("pageswap", selectPanel);
  window.addEventListener("pagereveal", selectPanel);
})();
