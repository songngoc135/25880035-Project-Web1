(async function initBlogListPage() {
  try {
    const { category, page, keyword } = getBlogListQuery();
    const selectedCategory = category ?? "All";

    const [categories, blogs] = await Promise.all([
      fetchBlogCategories(),
      fetchBlogs(selectedCategory, keyword, page),
    ]);

    renderView("blog-categories-template", "categories", {
      categories,
      keyword,
    });
    renderView("blogs-template", "blogs", blogs);

    highlightCategoryTab(selectedCategory);
  } catch (err) {
    console.error("Init blog list page failed:", err);
  }
})();

function getBlogListQuery() {
  const params = new URLSearchParams(window.location.search);

  const category = params.get("category"); // null | string
  const keyword = params.get("keyword"); // null | string
  const page = parsePositiveInt(params.get("page")) ?? 1;

  return { category, keyword, page };
}

function highlightCategoryTab(categoryId) {
  const root = document.querySelector("#categories");
  if (!root) return;

  root.querySelector(".active")?.classList.remove("active");

  const safeId = CSS.escape(`category${categoryId}`);
  root.querySelector(`#${safeId} a`)?.classList.add("active");
}
