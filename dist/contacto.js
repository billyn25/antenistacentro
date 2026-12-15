(() => {
  const button = document.querySelector('[data-contact-open]');
  const dialog = document.querySelector('#contacto-rapido');
  if (!button || !dialog || typeof dialog.showModal !== 'function') return;
  button.hidden = false;
  button.addEventListener('click', () => { if (!dialog.open) dialog.showModal(); });
  dialog.addEventListener('close', () => button.focus({preventScroll: true}));
  let backdropPress = false;
  dialog.addEventListener('pointerdown', event => { backdropPress = event.target === dialog; });
  dialog.addEventListener('click', event => {
    if (backdropPress && event.target === dialog) dialog.close();
    backdropPress = false;
  });
})();
