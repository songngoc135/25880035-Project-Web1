(async function () {
  await redirectIfIsLogin();
  handleLoginForm();
})();

function handleLoginForm() {
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.target;

      const returnUrl = document.referrer ? document.referrer : "blogs.html";

      const email = getValue(form, "#email");
      const password = document.getElementById("password")?.value;

      if (!email && !password) {
        showToast("error", `Login Error: Email and password can not be empty!`);
        return;
      }

      try {
        document.querySelector("button[type=submit]").innerText =
          "Signing in...";
        await login(email, password);
        // redirect trang
        window.location.replace(returnUrl);
      } catch (error) {
        document.querySelector("button[type=submit]").innerText = "Sign in";
        showToast("error", `Login Error: ${error.message}`);
      }
    });
  }
}
