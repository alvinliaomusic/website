// On Home, the lightest scroll down, swipe up or press of the down arrow opens About.
// You shouldn't need to edit this file.
let going = false;
function go() {
  if (going) return;
  going = true;
  setTimeout(() => { going = false; }, 1500);         // try again if the page didn't open
  try { sessionStorage.scrolledIn = "yes"; } catch {}
  location.href = "about.html";
}

// Mouse wheel and trackpad
addEventListener("wheel", (e) => {
  if (!e.ctrlKey && e.deltaY > 0 && e.deltaY >= Math.abs(e.deltaX)) go();
}, { passive: true });

// Fingers: opens while the finger is still moving
let x, y;
addEventListener("touchstart", (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
addEventListener("touchmove", (e) => {
  const up = y - e.touches[0].clientY;
  if (e.touches.length === 1 && up > 12 && up > Math.abs(x - e.touches[0].clientX)) go();
}, { passive: true });

// Keyboard
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
  if (["ArrowDown", "PageDown", " "].includes(e.key)) go();
});

addEventListener("pageshow", () => { going = false; });
