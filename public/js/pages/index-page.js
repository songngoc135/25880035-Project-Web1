async function signup(e) {
  e.preventDefault();
  const form = e.target;

  const email = getValue(form, "#email");
  if (!email) return;

  try {
    await subscribe(email);
    showToast("success", "Your email has been saved successfully!");
  } catch (error) {
    console.error(error);
    showToast("error", error.message);
  }
}

(async function initHomePage() {
  try {
    const allData = await fetchDataByTypes(["products", "news"]);
    const { products, news } = splitByType(allData);

    const newsWithDate = news.map(enrichNewsDate);

    renderView("products-template", "products", products);
    renderView("news-template", "news", newsWithDate);

    setupProductIconHover("#products");
  } catch (err) {
    console.error("Init home page failed:", err);
  }
})();

function splitByType(items = []) {
  return items.reduce(
    (acc, item) => {
      if (item?.type === "products") acc.products.push(item);
      else if (item?.type === "news") acc.news.push(item);
      return acc;
    },
    { products: [], news: [] },
  );
}

function enrichNewsDate(n) {
  const d = new Date(n.created_at);
  return {
    ...n,
    day: d.getDate(),
    month: d.toLocaleString("default", { month: "short" }),
  };
}

function setupProductIconHover(containerSelector) {
  const root = document.querySelector(containerSelector);
  if (!root) return;

  // Event delegation: chỉ cần 2 listeners cho cả container
  root.addEventListener("mouseover", (e) => {
    const img = e.target.closest("img");
    if (!img || !root.contains(img)) return;

    const original = img.dataset.originalSrc || img.src;
    img.dataset.originalSrc = original;

    const active = img.dataset.activeSrc || toActiveIconPath(original);
    img.dataset.activeSrc = active;

    img.src = active;
  });

  root.addEventListener("mouseout", (e) => {
    const img = e.target.closest("img");
    if (!img || !root.contains(img)) return;

    const original = img.dataset.originalSrc;
    if (original) img.src = original;
  });
}

function toActiveIconPath(src) {
  // thay ".png" cuối chuỗi -> "-active.png" (an toàn hơn replace thường)
  return src.replace(/\.png(\?.*)?$/i, "-active.png$1");
}
