// data
async function fetchDataByTypes(types = ["products"]) {
  const { data, error } = await client
    .from("information")
    .select(
      `
      *,
      categories!information_category_id_fkey!inner (
        type
      )
    `,
    )
    .in("categories.type", types);

  if (error) {
    console.error(error);
    return [];
  }

  return (data ?? []).map(({ categories, ...info }) => ({
    ...info,
    type: categories?.type ?? null,
  }));
}

async function fetchDataById(id) {
  const { data, error } = await client
    .from("information")
    .select()
    .eq("id", id)
    .single();

  if (error) {
    console.error(error);
    return null;
  }

  return data;
}

async function fetchDataByKeyword(keyword) {
  const textSearch = (keyword || "").trim();
  const excluded = [31, 32, 33, 34];
  let query = client
    .from("information")
    .select(
      `
      id,
      title,
      summary,
      thumbpath
    `,
    )
    .not("category_id", "in", `(${excluded.join(",")})`);

  if (textSearch) {
    // Tìm không phân biệt hoa thường trên 3 cột
    query = query.or(
      `title.ilike.%${textSearch}%,summary.ilike.%${textSearch}%,description.ilike.%${textSearch}%`,
    );
  }

  const { data, error } = await query;

  if (error) {
    console.error("search Data error:", error);
    return null;
  }

  return data;
}

// testimonials
async function fetchTestimonials() {
  const { data, error } = await client.from("testimonials").select(`
    *,
    user:users!testimonials_author_id_fkey(*)
    `);

  if (error) {
    console.error(error);
    return null;
  }

  return (data ?? []).map(({ user, ...info }) => ({
    ...info,
    name: user?.name ?? "Anonymous",
    email: user?.email ?? null,
  }));
}

// subscriptions

async function subscribe(email) {
  const { error } = await client.from("subscriptions").insert({ email });
  if (error) throw error;
}

// gallery
async function fetchGalleryCategories() {
  const { data, error } = await client
    .from("categories")
    .select()
    .eq("type", "gallery");

  if (error) {
    console.error(error);
    return [];
  }

  return data;
}

async function fetchGallery() {
  return fetchDataByTypes(["gallery"]);
}

// blogs
async function fetchBlogCategories() {
  const { data, error } = await client
    .from("categories")
    .select()
    .eq("type", "blogs");

  if (error) {
    console.error(error);
    return [];
  }

  return data;
}

async function fetchBlogById(id) {
  const { data, error } = await client
    .from("information")
    .select(
      `
    id,
    title,
    category_id,
    author_id,
    imagepath,
    description,
    created_at,
    author:users!information_author_id_fkey (
      id,
      name
    ),
    category:categories!information_category_id_fkey!inner (
      id,
      name 
    ),
    comments:comments!comments_blog_id_fkey(
      id,
      message,
      created_at,
      author:users!comments_author_id_fkey (
        id,
        name
      )
    )
  `,
    )
    .eq("id", id)
    .order("created_at", { ascending: false, foreignTable: "comments" })
    .single();

  if (error) {
    console.error(error);
    return null;
  }

  return data;
}

async function fetchBlogs(
  category = "All",
  keyword = "",
  page = 1,
  pageSize = 2,
) {
  // Đảm bảo page hợp lệ
  const safePage = Math.max(1, Number(page) || 1);
  const safePageSize = Math.max(1, Number(pageSize) || 5);
  const safeCategoryId = Number(category);

  // Supabase range dùng index bắt đầu từ 0 và mốc cuối là inclusive
  const from = (safePage - 1) * safePageSize;
  const to = from + safePageSize - 1;
  let query = client
    .from("information")
    .select(
      `
    id,
    title,
    category_id,
    author_id,
    thumbpath,
    summary,
    created_at,
    author:users!information_author_id_fkey (
      id,
      name
    ),
    category:categories!information_category_id_fkey!inner (
      id,
      name,
      type 
    ),
    comments:comments!comments_blog_id_fkey(
      id
    )
  `,
      { count: "exact" }, // lấy tổng số blogs để tính tổng số trang
    )
    .eq("category.type", "blogs")
    .order("created_at", { ascending: false });

  if (!Number.isNaN(safeCategoryId) && safeCategoryId > 0) {
    query = query.eq("category_id", safeCategoryId);
  }

  const textSearch = (keyword || "").trim();
  if (textSearch) {
    // Tìm không phân biệt hoa thường trên 3 cột
    query = query.or(
      `title.ilike.%${textSearch}%,summary.ilike.%${textSearch}%,description.ilike.%${textSearch}%`,
    );
  }

  const { data, error, count } = await query.range(from, to);
  if (error) {
    console.error("fetchBlogs pagination error:", error);
    return {
      data: [],
      pagination: {
        currentPage: safePage,
        prevPage: 0,
        nextPage: 0,
        pageCount: 0,
        size: 3,
        category,
        keyword,
      },
      error,
    };
  }

  const totalItems = count ?? 0;
  const pageCount = Math.ceil(totalItems / safePageSize);
  const prevPage = safePage - 1 < 1 ? 1 : safePage - 1;
  const nextPage = safePage + 1 > pageCount ? pageCount : safePage + 1;

  return {
    data,
    pagination: {
      currentPage: safePage,
      prevPage,
      nextPage,
      pageCount,
      size: 3,
      category,
      keyword,
    },
    error: null,
  };
}

async function addComment(blogId, authorId, message) {
  const { error } = await client
    .from("comments")
    .insert({ blogId, message, authorId });

  if (error) throw error;
}

// contacts
async function sendMessage(name, email, subject, message) {
  const { error } = await client
    .from("contacts")
    .insert({ email, name, subject, message });

  if (error) throw error;
}

// users profile
async function fetchUserProfile(userId) {
  const { data, error } = await client
    .from("users")
    .select("name") // chỉ lấy field cần dùng
    .eq("id", userId)
    .single();

  if (error) {
    console.error("Fetch User Profile Error", error);
    return null;
  }

  return data;
}

async function updateUserProfile(userId, name) {
  let { error } = await client.from("users").update({ name }).eq("id", userId);

  if (error) throw error;
}
