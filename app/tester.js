// Modalità tester. GPL-3.0.
// Il pulsante «Tester» è sempre visibile in basso a destra.
// Scrive i valori nel registro salvato in localStorage, che il motore legge all'avvio.
(() => {
  const ROOT = (window.tabbozSim ? window.tabbozSim.radice : 'HKEY_CURRENT_USER\\Software\\Obscured Truckware\\Tabboz Simulator 32');
  const key = name => ROOT + '\\' + name;
  const read = name => {
    try { return JSON.parse(localStorage.getItem(key(name)) || '{}')['']; } catch { return undefined; }
  };
  const write = (name, value) => {
    let dict = {};
    try { dict = JSON.parse(localStorage.getItem(key(name)) || '{}'); } catch {}
    dict[''] = String(value);
    localStorage.setItem(key(name), JSON.stringify(dict));
  };
  const clamp = (v, min, max) => Math.min(max, Math.max(min, Math.round(Number(v) || 0)));

  // Soldi e paghetta sono in migliaia di lire: 10 = 10.000 L.
  const LEVELS = [
    ['Sfigato', {soldi: 10, paghetta: 20, reputazione: 0, fama: 0, studio: 20, rapporti: 0}],
    ['Normale', {soldi: 300, paghetta: 50, reputazione: 30, fama: 30, studio: 60, rapporti: 40}],
    ['Figo', {soldi: 3000, paghetta: 100, reputazione: 70, fama: 70, studio: 70, rapporti: 75}],
    ['Leggenda', {soldi: 999999, paghetta: 500, reputazione: 100, fama: 100, studio: 100, rapporti: 100}],
  ];
  const maranza = window.tabbozSim?.id === 'maranza';
  const unit = name => maranza && ['soldi','paghetta'].includes(name) ? 2 : 1;
  const FIELDS = [
    ['soldi', maranza ? 'Soldi (€)' : 'Soldi (migliaia di lire)', 0, 99999999],
    ['paghetta', 'Paghetta settimanale (migliaia)', 0, 99999],
    ['reputazione', 'Reputazione', 0, 100],
    ['fama', 'Figosità', 0, 100],
    ['studio', 'Profitto scolastico', 0, 100],
    ['rapporti', 'Rapporto con la tipa', 0, 100],
  ];

  function current() {
    const materie = read('Materie') || 'AAAAAAAAA';
    const avg = [...materie].reduce((s, c) => s + clamp(c.charCodeAt(0) - 65, 0, 10), 0) / 9;
    return {
      soldi: read('Soldi') ?? 10, paghetta: read('Paghetta') ?? 0,
      reputazione: read('Reputazione') ?? 0, fama: read('Fama') ?? 0,
      studio: Math.round(avg * 10), rapporti: read('Rapporti') ?? 0,
    };
  }

  function apply(v) {
    if (read('City') === undefined) return 'Crea prima il personaggio e completa una giornata: senza salvataggio il gioco riparte da zero.';
    write('Soldi', clamp(v.soldi, 0, 99999999));
    write('Paghetta', clamp(v.paghetta, 0, 99999));
    write('Reputazione', clamp(v.reputazione, 0, 100));
    write('Fama', clamp(v.fama, 0, 100));
    // Il profitto è la media delle 9 materie (voti 0-10).
    const voto = clamp(v.studio / 10, 0, 10);
    write('Materie', String.fromCharCode(65 + voto).repeat(9));
    write('Studio', voto * 10);
    // Il rapporto ha senso solo se c'è una tipa.
    if (read('Nometipa')) write('Rapporti', clamp(v.rapporti, 0, 100));
    return null;
  }

  function buildPanel() {
    const panel = document.createElement('dialog');
    panel.id = 'tester';
    panel.innerHTML = `<form method="dialog">
      <h2>Modalità tester</h2>
      <p>Scegli un livello o modifica i valori. La partita si ricarica dall'ultimo salvataggio (fine giornata o Menu → Chiudi): i progressi non salvati vanno persi.</p>
      <div class="levels"></div>
      <div class="fields"></div>
      <div class="quick"><button type="button" data-add="100">+100.000 L</button><button type="button" data-add="1000">+1.000.000 L</button></div>
      <output aria-live="polite"></output>
      <div class="row"><button value="apply" class="primary">Applica e ricarica</button><button value="close">Chiudi</button></div>
    </form>`;
    const form = panel.querySelector('form');
    for (const [name, label, min, max] of FIELDS) {
      const row = document.createElement('label');
      row.innerHTML = `<span>${label}</span><input type="number" inputmode="numeric" name="${name}" min="${min}" max="${max / unit(name)}" step="${1 / unit(name)}">`;
      panel.querySelector('.fields').append(row);
    }
    for (const [label, values] of LEVELS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.onclick = () => fill(form, values);
      panel.querySelector('.levels').append(b);
    }
    for (const b of panel.querySelectorAll('[data-add]')) {
      if (maranza) b.textContent = '+' + window.tabbozSim.euro(Number(b.dataset.add) / 2);
      b.onclick = () => { form.elements.soldi.value = Number(form.elements.soldi.value || 0) + Number(b.dataset.add) / unit('soldi'); };
    }
    form.onsubmit = event => {
      if (event.submitter?.value !== 'apply') return;
      const values = Object.fromEntries(FIELDS.map(([name]) => [name, Number(form.elements[name].value) * unit(name)]));
      const error = apply(values);
      if (error) {
        event.preventDefault();
        panel.querySelector('output').textContent = error;
        return;
      }
      location.reload();
    };
    document.body.append(panel);
    return panel;
  }
  const fill = (form, values) => { for (const [name] of FIELDS) form.elements[name].value = values[name] / unit(name); };

  const dialog = buildPanel();
  const toggle = document.createElement('button');
  toggle.id = 'tester-toggle';
  toggle.textContent = '🛠 Tester';
  toggle.onclick = () => {
    dialog.querySelector('output').textContent = '';
    fill(dialog.querySelector('form'), current());
    dialog.showModal();
  };
  document.body.append(toggle);
})();
