// Plays a video right on the Media page when its picture is clicked. You shouldn't need to edit this file.
// If the site is opened by double-clicking the file, YouTube won't play inside it, so the link opens YouTube instead.
let open = null;   // the picture that is hidden while its video plays

const close = () => {
  if (!open) return;
  open.nextElementSibling.remove();
  open.hidden = false;
  open = null;
};

document.querySelectorAll(".video").forEach((link) => link.addEventListener("click", (e) => {
  if (!location.protocol.startsWith("http") || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  close();                                   // only one video at a time
  const id = new URL(link.href).searchParams.get("v");
  const player = Object.assign(document.createElement("iframe"), {
    className: "player",
    src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`,
    title: link.getAttribute("aria-label").replace("Play video: ", ""),
    allow: "autoplay; encrypted-media; picture-in-picture; fullscreen",
    referrerPolicy: "strict-origin-when-cross-origin",
  });
  player.allowFullscreen = true;
  link.after(player);
  link.hidden = true;
  open = link;
  player.focus({ preventScroll: true });
}));
