const emailGroup = document.querySelector('[data-contact-email]');
const address = emailGroup?.querySelector<HTMLAnchorElement>('a[href^="mailto:"]');
const copyButton = emailGroup?.querySelector<HTMLButtonElement>('[data-copy-email]');
const copyStatus = emailGroup?.querySelector<HTMLElement>('[data-copy-status]');

if (address && copyButton && copyStatus) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    copyStatus.textContent = '';
    try {
      await navigator.clipboard.writeText(address.textContent?.trim() ?? '');
      copyStatus.textContent = copyButton.dataset.copied ?? '';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      copyStatus.textContent = copyButton.dataset.copyFailed ?? '';
    }
  });
}
