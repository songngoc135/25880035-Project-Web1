async function send(e) {
  e.preventDefault();
  const form = e.target;

  const name = getValue(form, "#name");
  const email = getValue(form, "#your_email");
  const subject = getValue(form, "#subject");
  const message = getValue(form, "#message");

  if (!name || !email || !subject || !message) return;

  try {
    await sendMessage(name, email, subject, message);
    showToast("success", "Your message has been saved successfully!");
    form.reset();
  } catch (error) {
    console.error(error);
    showToast("error", error.message);
  }
}
