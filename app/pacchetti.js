// Simulatori a pacchetti: lo stesso motore gioca Tabboz, Maranza o altri, letti da resources/packs.
// Formato descritto in resources/packs/FORMATO.md. GPL-3.0.
(() => {
  // Elenco dei pacchetti. Il primo è quello di partenza e usa i salvataggi storici.
  const ELENCO = [
    { id: 'tabboz', nome: 'Tabboz', anno: '1998', sottotitolo: 'Il paninaro con lo scooter truccato' },
    { id: 'maranza', nome: 'Maranza', anno: '2026', sottotitolo: 'Tuta, TN, monopattino e svapo' },
  ];
  const BASE = 'HKEY_CURRENT_USER\\Software\\Obscured Truckware\\';

  const scelto = () => {
    if (location.hostname === 'maranzasimulator.tongatron.org') return 'maranza';
    const daLink = new URLSearchParams(location.search).get('sim');
    if (daLink && ELENCO.some(p => p.id === daLink)) {
      try { localStorage.setItem('tabboz.sim', daLink); } catch {}
      return daLink;
    }
    try { const s = localStorage.getItem('tabboz.sim'); if (ELENCO.some(p => p.id === s)) return s; } catch {}
    return ELENCO[0].id;
  };
  const id = scelto();
  const info = ELENCO.find(p => p.id === id);
  // Ogni simulatore ha la sua chiave di registro, quindi il suo salvataggio. Tabboz resta dov'era.
  const registro = id === 'tabboz' ? 'Tabboz Simulator 32' : 'Simulatori\\' + id;

  const sim = {
    id, info, elenco: ELENCO,
    titolo: info.nome + ' Simulator',
    registro,                         // letto dal motore C (pacchetto.c)
    radice: BASE + registro,          // chiave radice in localStorage
    suffisso: id === 'tabboz' ? '' : '.' + id, // per le chiavi tabboz.* della pagina
    dati: null,
    scegli(nuovo) {
      if (nuovo === id) return;
      try { localStorage.setItem('tabboz.sim', nuovo); } catch {}
      location.replace(location.pathname);
    },
  };

  // Testi: prima la sostituzione esatta (per finestra, poi generale), poi le sostituzioni di pezzi.
  // Il confronto esatto ignora spazi e a capo in più, che nelle finestre originali variano.
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const mappe = new Map();
  const mappa = obj => {
    if (!obj) return null;
    if (!mappe.has(obj)) mappe.set(obj, new Map(Object.entries(obj).map(([k, v]) => [norm(k), v])));
    return mappe.get(obj);
  };
  const euro = valore => new Intl.NumberFormat('it-IT', {
    style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 2
  }).format(valore);
  sim.euro = euro;
  function testo(s, finestra) {
    const d = sim.dati;
    if (!d || typeof s !== 'string' || !s.trim()) return s;
    const t = norm(s);
    const perFinestra = finestra != null && d.finestre ? mappa(d.finestre[finestra]) : null;
    const generali = mappa(d.testi);
    let out = s;
    if (perFinestra && perFinestra.has(t)) out = perFinestra.get(t);
    else if (generali && generali.has(t)) out = generali.get(t);
    else for (const [da, a] of d.sostituzioni || []) out = out.split(da).join(a);
    if (id === 'maranza') {
      out = out.replace(/\b(\d+(?:[.,]\d+)?)(?:\s*euro\b|e\b)/gi,
        (_, n) => euro(Number(n.replace(',', '.'))));
      out = out.replace(/\b(\d[\d.]*)\s*(?:lire\b|L\.(?!\w))/gi,
        (_, n) => euro(Number(n.replaceAll('.', '')) / 2000));
    }
    return out;
  }
  // Immagini: resources/bitmaps/1205.png -> l'immagine del pacchetto, se c'è.
  function immagine(url) {
    const d = sim.dati;
    if (!d || !d.immagini) return url;
    const nome = url.replace(/^.*?resources\//, '');
    return d.immagini[nome] ? 'resources/packs/' + d.immagini[nome] : url;
  }
  // Applica testi e immagini all'HTML di una finestra del gioco, prima che venga mostrata.
  function finestra(html, numero) {
    if (!sim.dati) return html;
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    const walker = document.createTreeWalker(tpl.content, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) n.nodeValue = testo(n.nodeValue, String(numero));
    tpl.content.querySelectorAll('img[src]').forEach(img => img.setAttribute('src', immagine(img.getAttribute('src'))));
    return tpl.innerHTML;
  }

  sim.testo = testo;
  sim.immagine = immagine;
  sim.finestra = finestra;
  sim.pronto = fetch(`resources/packs/${id}.json`)
    .then(r => r.ok ? r.json() : {})
    .catch(() => ({}))
    .then(d => { sim.dati = d || {}; return sim.dati; });
  window.tabbozSim = sim;

  // Nome del simulatore nella pagina e scelta nella schermata iniziale.
  document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.dataset.sim = id;
    document.documentElement.style.setProperty('--sim-titolo', JSON.stringify(sim.titolo));
    if (id !== 'tabboz') {
      document.title = document.title.replace('Tabboz Simulator', sim.titolo);
      document.querySelectorAll('#start h1, #landing h1, .mast-name').forEach(el => {
        el.innerHTML = el.innerHTML.replace('Tabboz', info.nome);
      });
    }
    if (id === 'maranza') {
      const copy = {
        titolo: sim.titolo,
        benvenuto: 'Benvenuto in ' + sim.titolo,
        tagline: 'La parodia del Tabboz nel 2026. Tuta da outlet, monopattino sbloccato e un solo pensiero: chi ha visto la tua storia?',
        soldi: 'La paghetta arriva ogni settimana. Quanti euro riesci a tenere da parte?',
        acquisti: 'Sblocca il monopattino, cerca le TN e scegli lo svapo.',
        intro: 'Sabato al centro commerciale. Hai la tuta buona, il monopattino e la paghetta appena presa. Quanto ti dura?',
      };
      document.querySelectorAll('[data-sim-copy]').forEach(el => {
        el.textContent = copy[el.dataset.simCopy];
      });
      document.querySelectorAll('.mast > img, #start .win-title img, .cover img').forEach(img => {
        img.src = 'resources/packs/maranza/monopattino.png';
      });
      document.querySelector('.cover img').alt = 'Monopattino elettrico in pixel art';
      document.querySelector('meta[name="theme-color"]').content =
        getComputedStyle(document.documentElement).getPropertyValue('--desk').trim();
    }
    const start = document.querySelector('#start h1');
    if (!start || id === 'maranza') return;
    const scelta = document.createElement('div');
    scelta.className = 'sim-scelta';
    scelta.setAttribute('role', 'radiogroup');
    scelta.setAttribute('aria-label', 'Scegli il simulatore');
    for (const p of ELENCO) {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(p.id === id));
      b.innerHTML = `<b></b><small></small>`;
      b.querySelector('b').textContent = `${p.nome} '${p.anno.slice(2)}`;
      b.querySelector('small').textContent = p.sottotitolo;
      b.onclick = () => sim.scegli(p.id);
      scelta.append(b);
    }
    start.before(scelta);
  });
})();
