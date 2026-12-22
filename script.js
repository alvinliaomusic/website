// Moves shows that are over into "Past dates", newest first. You shouldn't need to edit this file.
const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
  .map((n) => String(n).padStart(2, "0")).join("-");
const past = document.querySelector(".past");
const shows = [...document.querySelectorAll(".show")];
const over = shows.filter((show) => show.dataset.date < today)
  .sort((a, b) => b.dataset.date.localeCompare(a.dataset.date));
over.forEach((show) => {
  const when = show.querySelector(".when");
  when.replaceChildren(when.firstChild, document.createElement("br"), show.dataset.date.slice(0, 4));   // the year replaces the time
  past.querySelector(".shows").append(show);
});
past.hidden = over.length === 0;
document.querySelector(".no-shows").hidden = shows.length > over.length;
