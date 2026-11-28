// ===============================
// KHAI BÁO SUPABASE
// ===============================
const SUPABASE_URL = "https://tjfgmjvxsokalnsmaxdv.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_ZPtypm3I4CVUgULqeuAHRA_bp5KklbK";

const { createClient } = supabase;

// Create a single supabase client for interacting with your database
const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ===============================
// Utilities functions
// ===============================

// Hàm lấy giá trị input từ form
function getValue(form, selector) {
  return form.querySelector(selector)?.value?.trim() ?? "";
}

// Hàm parse số nguyên dương
function parsePositiveInt(value) {
  if (value == null) return null;
  const n = Number.parseInt(value, 10);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function getIntQueryParam(key) {
  const value = new URLSearchParams(window.location.search).get(key);
  const n = Number.parseInt(value, 10);
  return Number.isNaN(n) ? null : n;
}

// ===============================
//  HÀM RENDER VIEW
// ===============================

function renderView(templateId, viewId, data, precompiled = true) {
  let template;
  if (precompiled) {
    template = Handlebars.templates[`${templateId}`];
  } else {
    let source = document.querySelector(`#${templateId}`).innerHTML;
    template = Handlebars.compile(source);
  }

  document.querySelector(`#${viewId}`).innerHTML = template({ data });
}

// ===============================
// SET ACTIVE HEADER VA FOOTER MENU LINK
// ===============================
function setActiveLink(menu = "header") {
  document.querySelectorAll(`${menu} a:not(.isLogin)`).forEach((link) => {
    if (link.pathname == document.location.pathname) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });
}

(async function () {
  setActiveLink("header");
  setActiveLink("footer");
})();

// ===============================
// AUTH FUNCTIONS
// ===============================

// Đăng ký (demo)
async function signUp(email, password, name) {
  let { data, error } = await client.auth.signUp({
    email,
    password,
  });

  if (error) throw error;

  ({ error } = await client.from("users").insert({ id: data.user.id, name }));

  if (error) throw error;

  return data;
}

// Đăng nhập email + password
async function login(email, password) {
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

// Đăng xuất
async function logout() {
  const { error } = await client.auth.signOut();
  if (error) throw error;
}

// Lấy session hiện tại (client side)
async function getCurrentSession() {
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  return data.session;
}

// ===============================
// UI BINDING THEO TỪNG TRANG
// ===============================

// Button logout
function handleLogoutButton() {
  document.querySelectorAll(".logout-btn").forEach((logoutBtn) => {
    logoutBtn.addEventListener("click", async () => {
      try {
        await logout();
        // initAuthUI(null);
      } catch (err) {
        alert(`Logout Error: ${err.message}`);
      }
    });
  });
}

// Profile Form
function handleProfileForm() {
  let profileForm = document.querySelector("#profile-form");
  if (profileForm) {
    profileForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const form = e.target;
      const name = getValue(form, "#user-name");
      const id = getValue(form, "#user-id");
      if (!name && !id) return;

      let message = e.target.querySelector("#user-message");
      try {
        await updateUserProfile(id, name);
        message.innerText = "";
        document.querySelector("#close-btn").click();
      } catch (error) {
        console.error(error);
        message.innerText = error.message;
      }
    });
  }
}

// ===============================
// BẢO VỆ TRANG & HIỂN THỊ USER
// ===============================
function toggleHidden(selector, shouldHide) {
  document.querySelectorAll(selector).forEach((el) => {
    el.classList.toggle("hidden", shouldHide);
  });
}

function setValueIfExists(selector, value) {
  const el = document.querySelector(selector);
  if (el) el.value = value ?? "";
}

async function initAuthUI(session) {
  const isLoggedIn = Boolean(session?.user);

  // UI: login/logout
  toggleHidden(".isLogout", isLoggedIn);
  toggleHidden(".isLogin", !isLoggedIn);

  if (!isLoggedIn) return;

  const { id, email } = session.user;

  // Fill basic user info
  setValueIfExists("#user-email", email);
  setValueIfExists("#user-id", id);

  // Fetch profile (name)
  const profile = await fetchUserProfile(id);
  setValueIfExists("#user-name", profile?.name);
}

async function redirectIfIsLogin() {
  const returnUrl =
    document.referrer &&
    document.referrer.search("login.html") < 0 &&
    document.referrer.search("register.html") < 0
      ? document.referrer
      : "blogs.html";

  const session = await getCurrentSession();

  if (session) {
    window.location.replace(returnUrl);
    return;
  }
}

// ===============================
// LẮNG NGHE THAY ĐỔI AUTH STATE
// ===============================
client.auth.onAuthStateChange((event, session) => {
  // console.log("Auth event:", event, session);

  // Có thể xử lý UI realtime tại đây nếu muốn
  // ví dụ: TOKEN_REFRESHED, SIGNED_IN, SIGNED_OUT...
  initAuthUI(session);
});

(async function initPage() {
  try {
    // const session = await getCurrentSession();
    // initAuthUI(session);

    handleLogoutButton();
    handleProfileForm();
  } catch (err) {
    console.error("Init auth UI error:", err);
  }
})();
