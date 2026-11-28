(async function initGalleryPage() {
  const [categories, gallery] = await Promise.all([
    fetchGalleryCategories(),
    fetchGallery(),
  ]);

  const selectedCategory = getSelectedCategoryFromURL(); // null | string
  const { selectedGallery, activeCategoryId } = selectGalleryByCategory(
    gallery,
    selectedCategory,
  );

  renderView("gallery-categories-template", "categories", categories);
  renderView("gallery-template", "gallery", selectedGallery);

  highlightCategoryTab(activeCategoryId);
})().catch((err) => console.error("Init gallery failed:", err));

function getSelectedCategoryFromURL() {
  return new URLSearchParams(window.location.search).get("category");
}

function selectGalleryByCategory(gallery, categoryId) {
  // Mặc định: All
  if (!categoryId) {
    return { selectedGallery: gallery, activeCategoryId: "All" };
  }

  const filtered = gallery.filter(
    (i) => String(i.category_id) === String(categoryId),
  );

  // Nếu category không hợp lệ -> fallback về All
  if (filtered.length === 0) {
    return { selectedGallery: gallery, activeCategoryId: "All" };
  }

  return { selectedGallery: filtered, activeCategoryId: categoryId };
}

function highlightCategoryTab(categoryId) {
  const categoriesRoot = document.querySelector("#categories");
  if (!categoriesRoot) return;

  categoriesRoot.querySelector(".active")?.classList.remove("active");

  // Escape id để tránh lỗi nếu categoryId có ký tự đặc biệt
  const safeId = CSS.escape(`category${categoryId}`);
  categoriesRoot.querySelector(`#${safeId} a`)?.classList.add("active");
}
