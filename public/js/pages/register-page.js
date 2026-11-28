function validatePasswords() {
  let password = document.getElementById("password");
  let confirmPassword = document.getElementById("confirm-password");

  if (password.value != confirmPassword.value) {
    confirmPassword.setCustomValidity("Passwords must match!");
    confirmPassword.reportValidity();
  } else {
    confirmPassword.setCustomValidity("");
  }
}

(async function () {
  await redirectIfIsLogin();

  // set up validate password and confirm password
  handlePasswordsValidation();
  // handle signup form submit
  handleSignUpForm();
})();

function handlePasswordsValidation() {
  let password = document.getElementById("password");
  let confirmPassword = document.getElementById("confirm-password");

  password.onchange = validatePasswords;
  confirmPassword.onkeyup = validatePasswords;
}

function handleSignUpForm() {
  const signupForm = document.querySelector("#signup-form");
  if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const form = e.target;

      const email = getValue(form, "#email");
      const name = getValue(form, "#name");
      const password = e.target.querySelector("#password")?.value;
      const confirm = e.target.querySelector("#confirm-password")?.value;
      if (!email && !name && !password) {
        showToast(
          "error",
          `Register Error: Email, name, and password can not be empty!`,
        );
        return;
      }

      if (password != confirm) {
        showToast(
          "error",
          `Register Error: Password and confirm password must match!`,
        );
        return;
      }

      const createBtn = e.target.querySelector("button[type=submit]");
      try {
        createBtn.innerText = "Creating an account...";
        const data = await signUp(email, password, name);
        // console.log("signUp data:", data);

        window.location.replace("blogs.html");
      } catch (error) {
        console.error(error);
        createBtn.innerText = "Create an account";

        showToast("error", `Register Error: ${error.message}`);
      }
    });
  }
}
