// Resume contact form. Without JavaScript the form stays hidden and the email link is the contact path.
(() => {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;
  form.hidden = false;
  const status = form.querySelector(".form-status");
  const button = form.querySelector("button[type=submit]");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    if (data.get("website")) return; // honeypot
    button.disabled = true;
    status.textContent = "Sending…";
    try {
      const response = await fetch("/api/recruiter-contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          company: data.get("company"),
          role: "Not provided",
          message: data.get("message"),
          consent: data.get("consent") === "on",
        }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        // Field errors (400) are useful to show; anything else gets a plain fallback.
        throw new Error(response.status === 400 && body?.error?.message ? body.error.message : "The form isn't working right now");
      }
      form.reset();
      status.textContent = "Thanks. Your message was sent, and I'll reply by email.";
    } catch (error) {
      status.textContent = `${error.message}. Please email hello@nitishprasad.com instead.`;
    } finally {
      button.disabled = false;
    }
  });
})();
