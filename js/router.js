// ==========================================================================
// ROUTER.JS — Router SPA đơn giản dựa trên location.hash
// Định dạng route: #/ten-view/tham-so (tham số là tuỳ chọn)
// ==========================================================================

const routes = new Map(); // name -> { onEnter(params) }
let currentRoute = null;

export function registerRoute(name, onEnter) {
  routes.set(name, { onEnter });
}

function parseHash() {
  const hash = window.location.hash.replace(/^#\/?/, ""); // bỏ "#/"
  const [name, param] = hash.split("/").filter(Boolean);
  return { name: name || "home", param };
}

function setActiveNavLinks(routeName) {
  document.querySelectorAll("[data-route]").forEach((el) => {
    el.classList.toggle("active", el.dataset.route === routeName);
  });
}

function showView(routeName) {
  document.querySelectorAll(".view").forEach((el) => {
    el.classList.toggle("active", el.dataset.view === routeName);
  });
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

async function handleRouteChange() {
  const { name, param } = parseHash();
  const route = routes.get(name) ?? routes.get("home");
  const routeName = routes.has(name) ? name : "home";

  showView(routeName);
  setActiveNavLinks(routeName);
  currentRoute = routeName;

  try {
    await route.onEnter(param);
  } catch (err) {
    console.error(`Lỗi khi vào route "${routeName}":`, err);
  }
}

export function navigateTo(path) {
  if (window.location.hash === `#${path}`) {
    handleRouteChange(); // ép làm mới nếu người dùng bấm lại link hiện tại
  } else {
    window.location.hash = path;
  }
}

export function getCurrentRoute() {
  return currentRoute;
}

export function initRouter() {
  window.addEventListener("hashchange", handleRouteChange);

  if (!window.location.hash) window.location.hash = "#/home";
  handleRouteChange();
}
