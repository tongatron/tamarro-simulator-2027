// Inventario dei personaggi Maranza. La prova in /test vive solo nella pagina.
(() => {
  const tipi = {
    Maranza: 'Gira con la crew e prepara il borsello.',
    Fumo: 'Una nuvola accompagna il personaggio anche a borsello vuoto.',
    Capo: 'Può vendere il fumo e collezionare la lama.'
  };
  const nuovo = () => ({tipo: 'Maranza', gettoni: 20, fumo: 0, lama: false});
  const key = window.tabbozSim?.radice + '\\Borsello';
  function leggi() {
    try {
      const s = JSON.parse(localStorage.getItem(key));
      if (s && Object.hasOwn(tipi, s.tipo) && Number.isSafeInteger(s.gettoni) && s.gettoni >= 0 &&
          Number.isSafeInteger(s.fumo) && s.fumo >= 0 && typeof s.lama === 'boolean') return s;
    } catch {}
    return nuovo();
  }
  function figura(img, stato) {
    img.src = 'resources/packs/maranza/' + stato.tipo.toLowerCase() + '-figura.png';
    img.alt = 'Personaggio ' + stato.tipo;
  }
  window.ritrattoMaranza = img => figura(img, leggi());
  function apri(prova) {
    let stato = prova ? nuovo() : leggi();
    const root = document.createElement(prova ? 'section' : 'dialog');
    root.className = 'borsello';
    root.innerHTML = `<header><h1>Il tuo personaggio</h1></header>
      <div class="scheda-tipo"><div class="scena"><span class="nuvola" hidden>☁</span><img alt=""></div>
      <div><label>Tipo di personaggio<select></select></label><p class="descrizione"></p></div></div>
      <section><h2>Borsello</h2><dl><div><dt>Saldo</dt><dd></dd></div><div><dt>Fumo</dt><dd></dd></div><div><dt>Lama</dt><dd></dd></div></dl>
      <div class="azioni"><button data-op="compra">Compra fumo · 3 €</button><button data-op="vendi">Vendi fumo · 2 €</button><button data-op="lama">Compra lama · 8 €</button></div></section>
      <output aria-live="polite"></output>`;
    const q = s => root.querySelector(s);
    const select = q('select');
    for (const tipo of Object.keys(tipi)) select.add(new Option(tipo, tipo));
    const refresh = () => {
      select.value = stato.tipo;
      q('.scena img').src = '/resources/packs/maranza/' + stato.tipo.toLowerCase() + '.png';
      q('.descrizione').textContent = tipi[stato.tipo];
      q('.nuvola').hidden = !(stato.fumo || stato.tipo === 'Fumo');
      const valori = [stato.gettoni + " €", stato.fumo, stato.lama ? 'Presente' : 'Assente'];
      root.querySelectorAll('dd').forEach((el,i) => el.textContent = valori[i]);
      const capo = stato.tipo === 'Capo';
      q('[data-op=compra]').disabled = stato.gettoni < 3;
      q('[data-op=vendi]').hidden = q('[data-op=lama]').hidden = !capo;
      q('[data-op=vendi]').disabled = !stato.fumo;
      q('[data-op=lama]').disabled = stato.lama || stato.gettoni < 8;
    };
    function aggiorna(msg) {
      if (!prova) {
        document.querySelectorAll(".figura-maranza").forEach(img => figura(img, stato));
        try { localStorage.setItem(key, JSON.stringify(stato)); }
        catch { msg += ' Memoria locale non disponibile.'; }
      }
      refresh();
      q('output').textContent = msg;
    }
    select.onchange = () => { stato.tipo = select.value; aggiorna('Tipo aggiornato.'); };
    q('.azioni').onclick = event => {
      const op = event.target.dataset.op;
      if (op === 'compra' && stato.gettoni >= 3) {
        stato.gettoni -= 3; stato.fumo++; aggiorna('Fumo aggiunto al borsello.');
      } else if (op === 'vendi' && stato.tipo === 'Capo' && stato.fumo > 0) {
        stato.fumo--; stato.gettoni += 2; aggiorna('Fumo venduto.');
      } else if (op === 'lama' && stato.tipo === 'Capo' && !stato.lama && stato.gettoni >= 8) {
        stato.lama = true; stato.gettoni -= 8; aggiorna('Lama aggiunta al borsello.');
      }
    };
    const btn = document.createElement('button');
    if (prova) {
      btn.textContent = 'Ricomincia la prova';
      btn.onclick = () => { stato = nuovo(); aggiorna('Prova ricominciata.'); };
      root.append(btn);
      document.querySelector('main').append(root);
    } else {
      btn.textContent = 'Chiudi';
      btn.onclick = () => root.close();
      q('header').append(btn);
      document.body.append(root);
      root.addEventListener('close', () => root.remove(), {once:true});
      root.showModal();
    }
    refresh();
  }
  window.apriBorsello = () => apri(false);
  if (document.body.hasAttribute('data-prova')) apri(true);
})();
