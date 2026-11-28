(async function initBlogDetailsPage() {
  try {
    const blogId = getIntQueryParam("id");
    if (!Number.isInteger(blogId) || blogId <= 0) {
      console.error("Invalid blog id:", blogId);
      return;
    }

    // Fetch song song
    const [categories, blog, session] = await Promise.all([
      fetchBlogCategories(),
      fetchBlogById(blogId),
      getCurrentSession().catch(() => null), // session fail thì coi như chưa login
    ]);

    renderBlogDetails(categories, blog);
    highlightCategoryTab(blog?.categoryId);

    // Handle Add Comment Form
    handleAddCommentForm();

    // Auth UI cho form comment
    // initAuthAddCommentForm(session);
    document.getElementById("comments")?.scrollIntoView({
      behavior: "smooth", // mượt
      block: "start", // canh lên đầu viewport
    });
  } catch (err) {
    console.error("Init blog details page failed:", err);
  }
})();

function renderBlogDetails(categories, blog) {
  renderView("blog-categories-template", "categories", { categories });
  renderView("details-template", "details", blog);
  renderView("comments-template", "comments", blog?.comments ?? []);
}

function highlightCategoryTab(categoryId) {
  if (categoryId == null) return;

  const categoriesRoot = document.querySelector("#categories");
  if (!categoriesRoot) return;

  // nếu có active cũ thì bỏ (an toàn)
  categoriesRoot.querySelector(".active")?.classList.remove("active");

  const safeId = CSS.escape(`category${categoryId}`);
  categoriesRoot.querySelector(`#${safeId} a`)?.classList.add("active");
}

function initAuthAddCommentForm(session) {
  // Nếu đang ở dashboard mà chưa login -> ẩn form
  if (!session) {
    document.querySelector("#form-add-comment").classList.add("hidden");

    return;
  } else // Nếu đang ở login mà đã login rồi -> hiển thị form
  {
    document.querySelector("#form-add-comment").classList.remove("hidden");

    return;
  }
}

async function handleAddCommentForm(e) {
  const formAddComment = document.querySelector("#form-add-comment");
  if (formAddComment) {
    formAddComment.addEventListener("submit", async (e) => {
      e.preventDefault();

      const form = e.target;
      const message = getValue(form, "#message");
      if (!message) {
        showToast("error", "Message can not be empty!");
        return;
      }

      const queryString = window.location.search;
      const urlParams = new URLSearchParams(queryString);
      const blogId = parsePositiveInt(urlParams.get("id"));
      if (!blogId) {
        showToast("error", "Invalid blog id!");
        return;
      }

      const session = await getCurrentSession();
      if (!session) {
        showToast("error", "Unauthorized, you must login to add a comment!");
        return;
      }

      try {
        await addComment(blogId, session.user.id, message);
        window.location.reload();
      } catch (error) {
        console.error(error);
        showToast("error", error.message);
      }
    });
  }
}

// ===============================
// LẮNG NGHE THAY ĐỔI AUTH STATE
// ===============================
client.auth.onAuthStateChange((event, session) => {
  // console.log("Auth event:", event, session);

  // Có thể xử lý UI realtime tại đây nếu muốn
  // ví dụ: TOKEN_REFRESHED, SIGNED_IN, SIGNED_OUT...
  initAuthAddCommentForm(session);
});
