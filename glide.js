// A backup for the animation between Home and the other pages.
// Browsers sometimes skip their own animation (or are too old to have one). When that happens,
// this moves the photo, name, line and menu from where they were to where they are now.
// You shouldn't need to edit this file.
(() => {
  const PARTS = { photo: ".photo", name: ".title h1, .name", line: ".title p", menu: ".hero nav" };
  const TIME = { duration: 600, easing: "cubic-bezier(.65, 0, .2, 1)", fill: "backwards" };
  const root = document.documentElement;
  const find = (s) => document.querySelector(s);
  const isHome = () => document.body.classList.contains("home");

  // Leaving: remember where everything was
  addEventListener("pagehide", () => {
    try {
      const was = { time: Date.now(), home: isHome(), bottom: find(".page")?.getBoundingClientRect().top ?? innerHeight };
      for (const key in PARTS) {
        const r = find(PARTS[key]).getBoundingClientRect();
        was[key] = [r.left, r.top, r.width];
      }
      sessionStorage.glide = JSON.stringify(was);
    } catch {}
  });

  // Arriving: read it once, so an old note is never used
  let was = null;
  try { was = JSON.parse(sessionStorage.glide ?? "null"); delete sessionStorage.glide; } catch {}

  function play() {
    const old = was;
    was = null;
    if (!old || Date.now() - old.time > 6000 || document.hidden || !find(".photo") || old.home === isHome()) return;
    if (performance.getEntriesByType("navigation")[0]?.type !== "navigate") return;      // back, forward and reload
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    root.classList.add("gliding");
    const moves = [];
    for (const key in PARTS) {
      const el = find(PARTS[key]), now = el.getBoundingClientRect(), [left, top, width] = old[key];
      const size = key === "menu" ? 1 : width / now.width;
      moves.push(el.animate([
        { transformOrigin: "0 0", transform: `translate(${left - now.left}px, ${top - now.top}px) scale(${size})` },
        { transformOrigin: "0 0", transform: "none" },
      ], TIME));
    }
    const shade = (height) => ({ height: `${height}px` });
    moves.push(find(".shade").animate([shade(old.bottom), shade(find(".hero").offsetHeight)], TIME));
    let sheet;
    const page = find(".page");
    if (page) {                                        // the page slides up from below the photo
      const drop = old.bottom - page.getBoundingClientRect().top;
      moves.push(page.animate([{ transform: `translateY(${drop}px)` }, { transform: "none" }], TIME));
      moves.push(find("main").animate([{ opacity: 0 }, { opacity: 0, offset: .35 }, { opacity: 1 }], TIME));
    } else {                                           // going Home: the page slides back down
      sheet = document.createElement("div");
      sheet.className = "sheet";
      document.body.append(sheet);
      moves.push(sheet.animate([{ transform: `translateY(${old.bottom}px)` }, { transform: `translateY(${innerHeight}px)` }], { ...TIME, fill: "both" }));
    }
    Promise.allSettled(moves.map((m) => m.finished)).then(() => { root.classList.remove("gliding"); sheet?.remove(); });
  }
  const ready = (run) => document.readyState === "loading" ? addEventListener("DOMContentLoaded", run, { once: true }) : run();

  if ("onpagereveal" in window) {
    addEventListener("pagereveal", (e) => {
      if (e.viewTransition) e.viewTransition.ready.then(() => { was = null; }, () => ready(play));      // skipped: use the backup
      else ready(play);
    }, { once: true });
  } else ready(play);
})();
