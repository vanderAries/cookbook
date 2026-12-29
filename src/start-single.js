// Entry of the single-file version: shows the page named after "#" in the address.
// PAGES and PHOTOS are written into the file by the build.
const FRONT_PAGE = "index.html";
const opened = new Map();
let current = null;
let linkClicked = false;

function createPage(path) {
  const element = document.createElement("div");
  element.innerHTML = PAGES[path].html;
  for (const image of element.querySelectorAll("[data-photo]")) image.src = PHOTOS[image.dataset.photo];
  return { path, element, scroll: 0 };
}

// A page that was already open keeps its ticked ingredients and batch size.
// Going back also returns to the same place, a link starts from the top.
function showPage() {
  // Other addresses, such as "#sauce", are places on the front page and the browser scrolls to them
  const target = decodeURIComponent(location.hash.slice(1));
  const path = target in PAGES ? target : FRONT_PAGE;

  if (current?.path !== path) {
    if (current) current.scroll = window.scrollY;
    const isNew = !opened.has(path);
    if (isNew) opened.set(path, createPage(path));
    current = opened.get(path);
    document.querySelector("#page").replaceChildren(current.element);
    document.title = PAGES[path].title;
    if (isNew) setUpPage();
    centerCurrentTab();
    window.scrollTo({ top: linkClicked ? 0 : current.scroll, behavior: "instant" });
  }
  linkClicked = false;
}

history.scrollRestoration = "manual";
document.addEventListener("click", (event) => {
  linkClicked = Boolean(event.target.closest('a[href^="#"]'));
});
window.addEventListener("hashchange", showPage);
showPage();
