// Keeps the change between pages smooth, and remembers how small the photo area was:
// if it was scrolled small on one tab, the next tab opens with it at the same size.
// You shouldn't need to edit this file.
(() => {
  const root = document.documentElement;
  let clicked = "";
  addEventListener("click", (e) => { clicked = e.target.closest?.("a[href]")?.href ?? ""; }, true);

  // How many pixels of scrolling it takes for the photo area to get small (the same sum as --shrink in style.css)
  function distance() {
    const hero = document.querySelector(".short"), photo = hero?.querySelector(".photo");
    if (!photo || getComputedStyle(hero).position !== "sticky") return 0;
    return Math.max(0, hero.offsetHeight - photo.offsetTop - photo.offsetWidth * .257 - 1.25 * parseFloat(getComputedStyle(root).fontSize));
  }

  // Holds the photo area still while the page changes. size: 0 = full, 1 = small. px: how far the page is scrolled
  function hold(size, px) {
    root.style.setProperty("--size", size);
    root.style.setProperty("--keep", px + "px");       // makes sure a short page can scroll that far
    scrollTo({ top: px, behavior: "instant" });
  }

  addEventListener("pageswap", (e) => {                // leaving this page
    const to = e.activation?.entry?.url || clicked;
    const px = distance(), home = !/(about|media|dates|contact)(\.html)?([?#]|$)/.test(to);
    const size = home || !px ? 0 : Math.min(1, Math.max(0, scrollY / px));
    // "past": how far the small photo area has already scrolled off the top
    const past = size === 1 ? Math.min(scrollY - px, document.querySelector(".short").offsetHeight - px) : 0;
    try {
      if (home) delete sessionStorage.size;
      else { sessionStorage.size = size; sessionStorage.past = past; }
    } catch {}
    root.classList.add("changing");
    hold(size, size * px + past);
  });

  addEventListener("pagereveal", (e) => {              // arriving on this page
    let size = 0, past = 0, tabs = false;                        // tabs: coming from another tab, not from Home
    try { tabs = "size" in sessionStorage; size = Number(sessionStorage.size) || 0; past = Number(sessionStorage.past) || 0; delete sessionStorage.size; delete sessionStorage.past; } catch {}
    const px = distance(), back = performance.getEntriesByType("navigation")[0]?.type === "back_forward";
    if (size && px && !back) hold(size, size * px + past);
    else root.style.setProperty("--size", px ? Math.min(1, Math.max(0, scrollY / px)) : 0);
    root.classList.toggle("changing", !!e.viewTransition);
    root.classList.toggle("tabs", tabs && !!e.viewTransition);
    root.classList.toggle("still", tabs && !back && !!e.viewTransition);     // the photo area looks the same on both, so it isn't faded
    e.viewTransition?.finished.finally(() => root.classList.remove("changing", "tabs", "still"));
  });
})();
