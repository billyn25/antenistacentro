(() => {
  let bank;
  function load() {
    if (!bank) bank = fetch('/consejos.json?v=2')
      .then(r => { if (!r.ok) throw Error('consejos'); return r.json(); })
      .catch(error => { bank = null; throw error; });
    return bank;
  }
  for (const widget of document.querySelectorAll('[data-consejos]')) {
    const next = widget.querySelector('[data-otro-consejo]');
    const heading = widget.querySelector('[data-consejo-titulo]');
    const body = widget.querySelector('[data-consejo-texto]');
    const link = widget.querySelector('[data-consejo-enlace]');
    const status = widget.querySelector('[data-consejo-estado]');
    const groups = new Set(widget.dataset.consejos.split(','));
    let index = Number(widget.dataset.consejoIndice), pending = false;
    if (!next || !heading || !body || !link || !status || !Number.isInteger(index)) continue;
    next.hidden = false;
    next.addEventListener('click', async () => {
      if (pending) return;
      pending = true;
      status.hidden = true;
      try {
        const list = (await load()).filter(row => groups.has(row[0]));
        if (list.length < 2) throw Error('consejos');
        index = (index + 1) % list.length;
        const [,title,text,url] = list[index];
        if (!url.startsWith('/') || url.startsWith('//')) throw Error('enlace');
        heading.textContent = title;
        body.textContent = text;
        link.href = url;
      } catch {
        status.textContent = 'No se pudo cargar otro consejo. La guía actual sigue disponible.';
        status.hidden = false;
      } finally {
        pending = false;
      }
    });
  }
})();
