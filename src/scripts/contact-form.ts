type ContactInput = HTMLInputElement | HTMLTextAreaElement;

for (const form of document.querySelectorAll<HTMLFormElement>('[data-contact-form][action]')) {
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  if (!submit || !status) continue;

  const fields = Array.from(form.querySelectorAll<ContactInput>('[data-contact-input]'));
  let sending = false;

  function validate(field: ContactInput) {
    field.setCustomValidity('');
    const value = field.value.trim();
    let message = '';
    if (!value) message = form.dataset.required ?? '';
    else if (field.validity.typeMismatch) message = form.dataset.invalidEmail ?? '';
    else if (value.length > field.maxLength) message = form.dataset.tooLong ?? '';

    field.setCustomValidity(message);
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');

    const hint = document.getElementById(`${field.id}-error`);
    if (hint) hint.textContent = message;
    return !message;
  }

  for (const field of fields) {
    field.addEventListener('invalid', () => validate(field));
    field.addEventListener('input', () => {
      if (field.hasAttribute('aria-invalid')) validate(field);
    });
  }

  const showStatus = (message: string, state: 'sending' | 'success' | 'error') => {
    status.dataset.state = state;
    status.textContent = message;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;

    if (fields.map(validate).includes(false)) {
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    if (data.get('_gotcha')) {
      showStatus(form.dataset.error ?? '', 'error');
      return;
    }

    for (const field of fields) data.set(field.name, field.value.trim());

    const hadSubmitFocus = document.activeElement === submit;
    sending = true;
    submit.disabled = true;
    fields.forEach((field) => { field.readOnly = true; });
    showStatus(form.dataset.sending ?? '', 'sending');

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
        signal: controller.signal,
      });
      if (!response.ok) throw new Error('Formspree rejected the submission');

      form.reset();
      showStatus(form.dataset.success ?? '', 'success');
    } catch {
      showStatus(form.dataset.error ?? '', 'error');
    } finally {
      window.clearTimeout(timeout);
      sending = false;
      submit.disabled = false;
      fields.forEach((field) => { field.readOnly = false; });
      if (hadSubmitFocus && document.activeElement === document.body) submit.focus({ preventScroll: true });
    }
  });
}
