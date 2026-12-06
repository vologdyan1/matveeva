(() => {
  const successClass = "consult-form__status--success";

  for (const form of document.querySelectorAll("#consult-form, #contacts-form")) {
    const observer = new MutationObserver((changes) => {
      // The form adds this class only after Web3Forms accepts the inquiry.
      const accepted = changes.some(({ target, oldValue }) =>
        target.classList.contains("consult-form__status") &&
        target.classList.contains(successClass) &&
        !oldValue?.split(/\s+/).includes(successClass)
      );
      if (accepted) {
        window.ym?.(107058101, "reachGoal", "lead_success", { form_source: form.id });
      }
    });
    observer.observe(form, {
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
      attributeOldValue: true,
    });
  }
})();
