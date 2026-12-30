/* ==========================================================================
   KidsWonderLabs — Contact Page Validation & Static-Host Form Handler
   To connect a live email inbox on GitHub Pages / Netlify / Cloudflare Pages:
   1. Create a free Formspree endpoint (https://formspree.io) and set FORMSPREE_ENDPOINT below.
   2. Or update FALLBACK_EMAIL to your preferred KidsWonderLabs contact address.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const FORMSPREE_ENDPOINT = ""; // e.g. "https://formspree.io/f/your-id"
  const FALLBACK_EMAIL = "hello@kidswonderlabs.com";

  const form = document.getElementById("contact-form");
  const successCard = document.getElementById("contact-success");
  const mailtoLink = document.getElementById("contact-mailto-fallback");
  const resetBtn = document.getElementById("contact-send-another");

  if (!form) return;

  function setInvalid(fieldId, isInvalid) {
    const field = document.getElementById(fieldId);
    if (field) field.classList.toggle("invalid", isInvalid);
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const topic = form.topic.value;
    const message = form.message.value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    setInvalid("field-name", name.length < 2);
    setInvalid("field-email", !emailOk);
    setInvalid("field-message", message.length < 10);

    if (name.length < 2 || !emailOk || message.length < 10) {
      window.KWL.playTone("oops");
      return;
    }

    if (FORMSPREE_ENDPOINT) {
      try {
        const res = await fetch(FORMSPREE_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name, email, topic, message })
        });
        if (!res.ok) throw new Error("Form submit failed");
      } catch (err) {
        window.KWL.showToast("Could not reach server—use the direct email button below!");
      }
    }

    if (mailtoLink) {
      const subject = encodeURIComponent(`[KidsWonderLabs] ${topic} from ${name}`);
      const body = encodeURIComponent(`From: ${name} (${email})\nTopic: ${topic}\n\n${message}`);
      mailtoLink.href = `mailto:${FALLBACK_EMAIL}?subject=${subject}&body=${body}`;
    }

    form.style.display = "none";
    successCard.style.display = "block";
    window.KWL.burstConfetti();
    window.KWL.playTone("success");
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      form.reset();
      form.style.display = "grid";
      successCard.style.display = "none";
    });
  }
});
