// Responsive presentation of the existing Novantotto controls. GPL-3.0.
function modernDialog(win, id) {
  const body = win.lastElementChild;
  if (Number(id) === 1) {
    dashboard(win, body);
    return;
  }
  win.classList.add('sheet');
  body.className = 'sheet-body';
  // The resource compiler emits controls in paint order. Read in visual order.
  const items = Array.from(body.children).sort((a, b) =>
    parseFloat(a.style.top) - parseFloat(b.style.top) ||
    parseFloat(a.style.left) - parseFloat(b.style.left));
  body.append(...items);
  for (const button of body.querySelectorAll('.button_ok,.button_cancel')) {
    button.textContent = button.classList.contains('button_ok') ? 'OK' : 'Annulla';
  }
  if (window.tabbozSim?.id === 'maranza') {
    const n = Number(id);
    if ((n >= 78 && n <= 86) || n === 121 || n === 123) catalogo(body, n);
    if (n === 14) body.querySelector('.control107')?.parentElement.remove();
  }
  if (Number(id) === 10) school(body);
  if (Number(id) === 7) garage(body);
  if (Number(id) === 12) {
    const logo = body.querySelector('img');
    if (window.tabbozSim?.id === 'maranza') {
      const intro = document.createElement('section');
      intro.className = 'intro-maranza';
      intro.innerHTML = '<div><h1>Maranza<br>Simulator</h1><p>Tuta buona, borsello a tracolla e la crew che aspetta in piazza.</p></div><img class="figura-maranza">';
      window.ritrattoMaranza(intro.querySelector('img'));
      logo.replaceWith(intro);
    } else logo.alt = 'Tabboz Simulator';
    const next = document.createElement('button');
    next.className = 'control202';
    next.textContent = 'Continua →';
    body.append(next);
  }
  win.querySelector('.title-bar-controls [aria-label="Close"]')?.setAttribute('aria-label', 'Chiudi');
}

function dashboard(win, body) {
  win.classList.add('dashboard');
  const control = id => body.querySelector('.control' + id);
  const panel = document.createElement('article');
  panel.className = 'profile';
  panel.innerHTML = '<header><p>Il tuo personaggio</p><h1></h1></header><div class="portrait"></div><dl></dl>';
  panel.querySelector('header p').append(' · ', control(157));
  panel.querySelector('h1').append(control(102));
  panel.querySelector('.portrait').append(control(103));
  if (window.tabbozSim?.id === 'maranza') {
    const figura = document.createElement('img');
    figura.className = 'figura-maranza';
    window.ritrattoMaranza(figura);
    panel.querySelector('.portrait').append(figura);
  }
  const shareStatus = document.createElement('button');
  shareStatus.className = 'share-status';
  shareStatus.textContent = 'Condividi il tuo status';
  shareStatus.onclick = () => window.tabbozStatus?.open();
  panel.querySelector('header').append(shareStatus);
  const stats = panel.querySelector('dl');
  for (const [label, ids] of [['Soldi',[105]],['Reputazione',[152]],['Figosità',[151]],['Profitto scolastico',[153]],['Scooter',[150,156]],['Relazione',[155,154]]]) {
    const term = document.createElement('dt');
    const value = document.createElement('dd');
    term.textContent = label;
    if (label === 'Relazione') term.replaceChildren(control(170));
    value.append(...ids.map(control));
    stats.append(term, value);
  }
  const activities = document.createElement('section');
  activities.className = 'activities';
  activities.innerHTML = '<h2>Attività</h2><div class="tiles"></div>';
  for (const [id, icon] of [[130,'SCOOTER'],[131,'ZEURO'],[132,'ZDISCO'],[136,'ZSCUOLA'],[137,'ZLAVORO2'],[134,'ZCOMUNE'],[135,'ZFAMIGLIA'],[133,'ZTIPA']]) {
    const button = control(id);
    button.style.setProperty('--icon', 'url(resources/icons/' + icon + '.gif)');
    activities.lastElementChild.append(button);
  }
  if (window.tabbozSim?.id === 'maranza') {
    const borsello = document.createElement('button');
    borsello.textContent = 'Personaggio e borsello';
    borsello.onclick = window.apriBorsello;
    activities.lastElementChild.prepend(borsello);
  }
  const menu = document.createElement('details');
  menu.innerHTML = '<summary>Menu di gioco</summary><div class="commands"></div>';
  for (const item of win.querySelectorAll('.main-menu > li')) {
    const group = document.createElement('section');
    const heading = document.createElement('h3');
    heading.textContent = item.firstChild.textContent.trim();
    group.append(heading);
    for (const entry of item.querySelectorAll('li.menu')) {
      const button = document.createElement('button');
      button.className = entry.className;
      button.textContent = entry.textContent.replace(/\.\.\.$/, '');
      button.addEventListener('click', () => { menu.open = false; });
      group.append(button);
    }
    menu.lastElementChild.append(group);
  }
  win.querySelector('#menubar').remove();
  body.className = 'overview';
  body.replaceChildren(panel, activities, savePanel(), menu);
}

// I controlli originali restano collegati al motore per selezione, prezzi e acquisto.
function catalogo(body, id) {
  const find = n => body.querySelector('.control' + n);
  const mezzo = id === 78 || id === 79;
  const abiti = id >= 80 && id <= 86;
  const tabelle = window.tabbozSim.dati.tabelle;
  const grid = document.createElement('div');
  grid.className = 'catalog-items';
  const descriptions = [...body.querySelectorAll('div.control.ss_center:not(.dlg_item)')];
  const numero = el => Number(el.className.match(/control(\d+)/)[1]);
  const radios = [...body.querySelectorAll('input[type=radio]')].sort((a,b) => numero(a) - numero(b));
  for (const radio of radios) {
    const row = radio.parentNode;
    const label = row.querySelector('label');
    const n = numero(radio);
    const title = document.createElement('strong');
    const price = document.createElement('span');
    if (mezzo) {
      const model = tabelle.mezzi[n - 120];
      title.textContent = model.nome;
      price.textContent = window.tabbozSim.euro(Math.floor(model.prezzo / 2));
    } else if (id === 121) {
      title.textContent = tabelle.telefoni[n - 110].nome;
      price.append(find(n + 10));
    } else if (abiti) {
      // La descrizione è accanto al radio nella risorsa, anche nei negozi su due righe.
      const distance = el => Math.abs(parseFloat(el.style.left) - parseFloat(row.style.left)) +
        Math.abs(parseFloat(el.style.top) - parseFloat(row.style.top));
      const desc = descriptions.slice().sort((a,b) => distance(a) - distance(b))[0];
      title.textContent = desc?.textContent.trim() || 'Articolo';
    } else {
      title.textContent = tabelle.operatori[n - 110].nome + (n < 113 ? ' · Attivazione' : ' · Ricarica');
    }
    row.removeAttribute('style');
    row.className = 'catalog-choice';
    row.prepend(title);
    if (mezzo || id === 121) {
      label.setAttribute('aria-label', title.textContent);
      label.textContent = '';
      row.append(price);
    } else radio.setAttribute('aria-label',title.textContent);
    row.onclick = e => {
      if (e.target !== radio && e.target !== label) radio.click();
    };
    grid.append(row);
  }
  const lines = document.createElement('dl');
  lines.className = 'catalog-summary';
  const fields = mezzo ? [['Velocità',110],['Marmitta',111],['Carburatore',112],['Cilindrata',113],['Filtro',114],['Prezzo',117]] :
    abiti ? [['Figosità',121]] : id === 123 ? [['Abbonamento',105]] : [];
  fields.push(['Saldo',abiti ? 120 : 104]);
  for (const [name,n] of fields) {
    const line = document.createElement('div');
    const term = document.createElement('dt');
    const value = document.createElement('dd');
    term.textContent = name;
    value.append(find(n)); line.append(term,value); lines.append(line);
  }
  const actions = document.createElement('div');
  actions.className = 'catalog-actions';
  const ok = find(1);
  ok.textContent = 'Acquista';
  ok.disabled = !radios.some(radio => radio.checked);
  grid.addEventListener('change', () => { ok.disabled = false; });
  actions.append(find(2), ok);
  body.classList.add('catalog');
  body.replaceChildren(grid,lines,actions);
}

function garage(body) {
  const find = id => body.querySelector('.control' + id);
  const title = find(116);
  const stats = document.createElement('dl');
  for (const [label, id] of [['Soldi',104],['Velocità',110],['Cilindrata',113],['Efficienza',115],['Benzina',107]]) {
    const term = document.createElement('dt');
    const value = document.createElement('dd');
    term.textContent = label;
    value.append(find(id));
    stats.append(term, value);
  }
  const actions = [101,102,103,105,106,1].map(find);
  body.classList.add('garage');
  body.replaceChildren(title, stats, ...actions);
}

function school(body) {
  const find = id => body.querySelector('.control' + id);
  const subjects = document.createElement('div');
  subjects.className = 'subjects';
  for (let i = 0; i < 9; i++) {
    const row = find(110 + i).parentElement;
    row.append(find(120 + i));
    subjects.append(row);
  }
  const stats = document.createElement('dl');
  stats.className = 'school-stats';
  for (const [label,id] of [['Profitto',106],['Reputazione',105],['Soldi',104]]) {
    const term = document.createElement('dt');
    const value = document.createElement('dd');
    term.textContent = label;
    value.append(find(id));
    stats.append(term,value);
  }
  body.replaceChildren(subjects,find(249),find(103),find(102),find(101),stats,find(1));
}

const registryRoot = (window.tabbozSim ? window.tabbozSim.radice : 'HKEY_CURRENT_USER\\Software\\Obscured Truckware\\Tabboz Simulator 32');
const bookmarkKey = 'tabboz.checkpoint.v1' + (window.tabbozSim ? window.tabbozSim.suffisso : '');
function gameKeys() {
  return Object.keys(localStorage).filter(key => key === registryRoot || key.startsWith(registryRoot + '\\'));
}
function savePanel() {
  const panel = document.createElement('section');
  panel.className = 'saves';
  panel.innerHTML = '<div><h2>Disco locale</h2><p>Il gioco registra i progressi su questo browser a ogni cambio di giornata.</p></div><button>Copia ultimo salvataggio</button><button class="transfer">Gioca dal telefono</button><output aria-live="polite"></output>';
  panel.querySelector('.transfer').onclick = () => window.tabbozTransfer?.open();
  panel.querySelector('button').onclick = () => {
    const output = panel.querySelector('output');
    try {
      const keys = gameKeys();
      if (!keys.includes(registryRoot + '\\Giorno')) {
        output.textContent = 'Completa una giornata per salvare.';
        return;
      }
      const entries = Object.fromEntries(keys.map(key => [key,localStorage.getItem(key)]));
      localStorage.setItem(bookmarkKey, JSON.stringify({entries,time:Date.now()}));
      output.textContent = 'Copia salvata. Puoi riaprirla dalla schermata iniziale.';
    } catch { output.textContent = 'Memoria locale non disponibile.'; }
  };
  return panel;
}
function setupResume(play) {
  try {
    if (gameKeys().includes(registryRoot + '\\Giorno')) play.textContent = 'Riprendi partita →';
    const raw = localStorage.getItem(bookmarkKey);
    if (!raw) return;
    const saved = JSON.parse(raw);
    const restore = document.createElement('button');
    restore.textContent = 'Ripristina copia · ' + new Date(saved.time).toLocaleString('it-IT');
    restore.onclick = () => {
      if (!window.confirm('Sostituire la partita corrente con la copia locale?')) return;
      try {
        for (const [key,value] of Object.entries(saved.entries)) {
          if (key === registryRoot || key.startsWith(registryRoot + '\\')) localStorage.setItem(key,value);
        }
        for (const key of gameKeys()) if (!(key in saved.entries)) localStorage.removeItem(key);
        play.click();
      } catch { restore.textContent = 'Ripristino fallito. Riprova.'; }
    };
    play.after(restore);
  } catch { play.textContent = 'Memoria locale non disponibile'; play.disabled = true; }
}

// Le finestre del gioco si centrano nello spazio sotto la barra in alto, che sul telefono
// può andare su due righe: ne misuro l'altezza invece di darla per fissa.
(() => {
  const mast = document.querySelector('.mast');
  if (!mast) return;
  const set = () => document.documentElement.style.setProperty('--mast-h', mast.offsetHeight + 'px');
  set();
  if ('ResizeObserver' in window) new ResizeObserver(set).observe(mast);
  else addEventListener('resize', set);
})();
