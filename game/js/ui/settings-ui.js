/* ============ settings-ui.js — pantalla de Ajustes (PC y móvil) ============
 * Se abre por encima de lo que haya (menú o pausa) y al cerrar vuelve ahí.
 * Pestañas: Sonido · Gráficos · Controles · Partida · Acerca de.
 * Los ajustes son de este dispositivo (G.Settings / G.Audio en el navegador).
 */
G.SettingsUI = (() => {
  const $ = G.UI.$;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const VERSION = '1.2 · 2026-10-09';
  const REPO = 'https://github.com/JPTER78/pokesurvivor';
  let tab = 'sound';

  function init() {
    document.querySelectorAll('#set-tabs .gen-tab').forEach(b => { b.onclick = () => { tab = b.dataset.t; render(); }; });
    $('set-close').onclick = close;
    $('btn-settings').innerHTML = G.Icons.html('gear', 20);
    $('btn-settings').onclick = () => open();
    $('btn-pause-settings').onclick = () => open('sound');
    // Pantalla completa (si el navegador la permite; en iPhone, cómo conseguirla).
    if (canFull() || iosTip()) {
      $('btn-full').classList.remove('hidden');
      $('btn-full').innerHTML = G.Icons.html('full', 20);
      $('btn-full').onclick = toggleFull;
    }
  }

  function open(t) {
    if (t) tab = t;
    $('scr-settings').classList.remove('hidden');
    render();
  }
  function close() { $('scr-settings').classList.add('hidden'); }
  const isOpen = () => !$('scr-settings').classList.contains('hidden');

  // ---------------- pantalla completa ----------------
  function canFull() { return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled); }
  function isFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  // iPhone: Safari no deja poner una web a pantalla completa (por eso a veces
  // no salía la opción). Sí se puede abriéndola desde la pantalla de inicio.
  const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = () => !!navigator.standalone || (window.matchMedia && matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches);
  function iosTip() { return IOS && !canFull() && !standalone(); }
  const IOS_TIP = 'En iPhone, Safari no deja poner las webs a pantalla completa. Pulsa Compartir y luego "Añadir a pantalla de inicio": abriendo el juego desde ese icono se juega a pantalla completa.';
  function toggleFull() {
    if (!canFull()) { if (iosTip()) G.UI.toast(IOS_TIP, 9000); return; }
    if (isFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else {
      const el = document.documentElement;
      const p = (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
      // En móvil, además se intenta fijar la pantalla en horizontal.
      if (p && p.then) p.then(() => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* nada */ } }).catch(() => {});
    }
    setTimeout(() => { if (isOpen()) render(); }, 300);
  }

  // ---------------- piezas ----------------
  function section(title, sub) { return `<h3 class="set-h">${esc(title)}</h3>${sub ? `<p class="sub">${sub}</p>` : ''}`; }
  function toggle(key, label, desc) {
    const on = !!G.Settings.get(key);
    return `<div class="set-row"><div class="grow"><b>${esc(label)}</b><small>${esc(desc)}</small></div>
      <button class="btn small switch ${on ? 'gold' : ''}" data-k="${key}">${on ? 'Sí' : 'No'}</button></div>`;
  }
  function choice(key, opts) {
    const cur = G.Settings.get(key);
    return `<div class="chips set-chips">${opts.map(([v, l]) => `<button class="chip ${v === cur ? 'on' : ''}" data-k="${key}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
  }

  function render() {
    document.querySelectorAll('#set-tabs .gen-tab').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    const box = $('set-body');
    box.scrollTop = 0;
    if (tab === 'sound') {
      box.innerHTML = section('Sonido') + '<div id="set-sound" class="sound-inline"></div>';
      G.UI.soundControls($('set-sound'));
    } else if (tab === 'gfx') {
      const auto = ['baja', 'media', 'alta'][G.Settings.autoLevel];
      box.innerHTML = section('Idioma', 'El juego se recarga al cambiarlo.')
        + `<div class="chips set-chips" translate="no">${[['es', 'Español'], ['en', 'English'], ['vi', 'Tiếng Việt']].map(([v, l]) =>
             `<button class="chip ${G.I18n.lang === v ? 'on' : ''}" data-lang="${v}">${l}</button>`).join('')}</div>`
        + section('Calidad', 'Cuántos efectos y partículas se dibujan. <b>Auto</b> la baja sola si el juego va a tirones (ahora: ' + auto + ').')
        + choice('quality', [['auto', 'Auto'], ['high', 'Alta'], ['mid', 'Media'], ['low', 'Baja']])
        + section('Pantalla')
        + toggle('dmgNumbers', 'Números de daño', 'Los números que salen al golpear y al recibir daño.')
        + toggle('calm', 'Menos sacudidas y destellos', 'La cámara tiembla menos y los fogonazos son suaves.')
        + toggle('fps', 'Mostrar FPS', 'Fotogramas por segundo, en la esquina de abajo.')
        + (canFull() ? `<div class="set-row"><div class="grow"><b>Pantalla completa</b><small>Sin barras del navegador.</small></div>
             <button class="btn small" id="set-full">${isFull() ? 'Salir' : 'Activar'}</button></div>`
           : iosTip() ? `<div class="set-row"><div class="grow"><b>Pantalla completa</b><small>${esc(IOS_TIP)}</small></div></div>` : '');
    } else if (tab === 'ctl') {
      box.innerHTML = section('En móvil o tablet')
        + `<p class="sub">Pon el dedo en cualquier parte y arrastra para moverte: el joystick aparece donde tocas. Toca un ataque de abajo para cambiarlo y el botón de arriba a la derecha para pausar. Se juega en horizontal.</p>`
        + `<div class="set-row"><div class="grow"><b>Tamaño del joystick</b><small>Cuánto hay que arrastrar el dedo.</small></div></div>`
        + choice('stick', [[0.8, 'Pequeño'], [1, 'Normal'], [1.25, 'Grande']])
        + `<div class="set-row"><div class="grow"><b>Colocar los botones</b><small>Pon los ataques, la pausa y el joystick (fijo, si quieres) donde quieras de la pantalla.</small></div>
             <button class="btn small" id="set-layout">Colocar</button></div>`
        + section('En PC')
        + `<div class="keys">
             <div><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> o flechas</div><span>moverse</span>
             <div><kbd>1</kbd>–<kbd>4</kbd> o clic en el icono</div><span>elegir ataque</span>
             <div><kbd>Q</kbd> / <kbd>E</kbd></div><span>ataque anterior / siguiente</span>
             <div><kbd>Esc</kbd> o <kbd>P</kbd></div><span>pausa</span>
             <div><kbd>1</kbd>–<kbd>3</kbd></div><span>elegir carta al subir de nivel</span>
           </div>`;
    } else if (tab === 'save') {
      renderSave(box);
    } else {
      box.innerHTML = `<div class="about-logo">PokéSurvivor</div><p class="sub center">Versión ${esc(VERSION)}</p>`
        + `<p class="sub">Juego de fans <b>gratuito y sin ánimo de lucro</b>: sin anuncios ni compras. Pokémon y sus personajes son propiedad de Nintendo, Creatures y GAME FREAK; este proyecto no está afiliado a ellos.</p>`
        + section('Créditos')
        + `<ul class="credits">
             <li><b>Sprites:</b> PMD SpriteCollab y sus artistas (CC BY-NC 4.0).</li>
             <li><b>Datos de los Pokémon:</b> PokéAPI.</li>
             <li><b>Música y sonidos:</b> originales, generados por el propio juego.</li>
             <li><b>Fuente:</b> Pixelify Sans (OFL) y VT323 (OFL) para el vietnamita.</li>
           </ul>`
        + `<div class="row wrap" style="justify-content:center;gap:8px">
             ${window.PS_PAGES ? `<a class="btn small" href="${G.I18n.lang === 'es' ? 'guia/' : G.I18n.lang === 'vi' ? 'vi/guide/' : 'en/guide/'}" target="_blank">Guía y preguntas</a>
             <a class="btn small" href="${G.I18n.lang === 'es' ? 'pokedex/' : G.I18n.lang === 'vi' ? 'vi/pokedex/' : 'en/pokedex/'}" target="_blank">Pokédex</a>` : ''}
             <button class="btn small" data-legal>Aviso legal y privacidad</button>
             <a class="btn small" href="contacto/" target="_blank" rel="noopener">Contacto</a>
             <a class="btn small" href="${REPO}" target="_blank" rel="noopener">Código (GitHub)</a>
           </div>`;
    }
    wire(box);
  }

  function renderSave(box) {
    const s = G.DB.save;
    box.innerHTML = section('Partida', 'Todo se guarda solo en este navegador: nada sale de tu dispositivo.')
      + `<div class="set-row"><div class="grow"><b>Nombre</b><small>El nombre que aparece en tu partida.</small></div>
           <input class="field" id="set-name" maxlength="16" value="${esc(s.name || '')}" style="max-width:160px"></div>`
      + section('Monedas y tickets', 'Añade saldo a tu partida local.')
      + `<form id="set-balances" novalidate>
           ${[['coins', 'Monedas'], ['t1', 'Tickets ×1'], ['t10', 'Tickets ×10']].map(([key, label]) => `
             <div class="set-row">
               <label class="grow" for="set-add-${key}"><b>${label}</b><small>
                 <span>Saldo actual</span> <output id="set-total-${key}"></output>
               </small></label>
               <input class="field" id="set-add-${key}" name="${key}" type="number" inputmode="numeric"
                 min="0" max="999999999" step="1" placeholder="0" style="max-width:145px">
             </div>`).join('')}
           <div class="row wrap"><button class="btn gold" type="submit">Añadir saldo</button></div>
           <p class="note" id="set-balances-msg" role="status" aria-live="polite"></p>
         </form>`
      + section('Canjear códigos')
      + `<form id="set-redeem">
           <div class="row wrap">
             <label for="set-code">Código</label>
             <input class="field" id="set-code" name="code" maxlength="24" autocomplete="off" spellcheck="false" required>
             <button class="btn gold" type="submit">Canjear</button>
           </div>
           <p class="note" id="set-code-msg" role="status" aria-live="polite"></p>
         </form>`
      + section('Copia de seguridad', 'Guarda tu partida en un archivo o recupérala de uno.')
      + `<div class="row wrap" style="gap:8px">
           <button class="btn gold" id="set-export">Exportar partida</button>
           <button class="btn" id="set-import">Importar partida</button>
           <input type="file" id="set-file" accept="application/json,.json" class="hidden">
         </div><p class="note" id="set-msg"></p>`
      + section('Empezar de cero', 'Borra tu partida de este navegador y empieza una nueva. No se puede deshacer.')
      + `<div class="row wrap" style="gap:8px"><button class="btn danger" id="set-reset">Borrar partida y empezar de cero</button></div>`;
  }

  function wire(box) {
    box.querySelectorAll('.switch[data-k]').forEach(b => { b.onclick = () => { G.Settings.set(b.dataset.k, !G.Settings.get(b.dataset.k)); render(); }; });
    box.querySelectorAll('.chip[data-k]').forEach(b => {
      b.onclick = () => { const v = b.dataset.v; G.Settings.set(b.dataset.k, isNaN(+v) ? v : +v); render(); };
    });
    const full = $('set-full'); if (full) full.onclick = toggleFull;
    const lay = $('set-layout'); if (lay) lay.onclick = () => G.LayoutUI.open();
    box.querySelectorAll('[data-lang]').forEach(b => { b.onclick = () => { if (b.dataset.lang !== G.I18n.lang) G.I18n.set(b.dataset.lang); }; });
    const name = $('set-name');
    if (name) name.onchange = () => {
      const v = name.value.trim().slice(0, 16);
      G.DB.setName(v || 'Entrenador');
      G.Audio.sfx('confirm');
      render();
    };
    const balances = $('set-balances');
    if (balances) {
      function showBalances() {
        const { coins, tickets } = G.DB.save;
        for (const [key, total] of Object.entries({ coins, t1: tickets.t1, t10: tickets.t10 })) {
          $('set-total-' + key).textContent = total.toLocaleString(G.I18n.lang);
        }
      }
      showBalances();
      balances.onsubmit = event => {
        event.preventDefault();
        const fields = ['coins', 't1', 't10'].map(key => balances.elements.namedItem(key));
        const values = fields.map(field => field.validity.valid && (field.value === '' || /^[0-9]+$/.test(field.value))
          ? Number(field.value) : NaN);
        const result = G.DB.addBalances(...values);
        const messages = {
          ok: 'Saldo añadido a tu partida.',
          invalid: 'Introduce al menos una cantidad entera entre 1 y 999999999.',
          limit: 'El saldo superaría el máximo permitido.',
          storage: 'No se pudo guardar el saldo.'
        };
        $('set-balances-msg').textContent = G.I18n.t(messages[result]);
        if (result !== 'ok') return;
        balances.reset();
        showBalances();
        G.UI.refreshCoins();
        if (G.UI.isOpen('scr-gacha')) G.GachaUI.refresh();
        if (G.UI.isOpen('scr-upgrades')) G.MenuUI.refreshUpgrades();
      };
    }
    const redeem = $('set-redeem');
    if (redeem) redeem.onsubmit = event => {
      event.preventDefault();
      const result = G.DB.redeemCode($('set-code').value);
      const messages = {
        invalid: 'Código no válido.',
        storage: 'No se pudo guardar la partida.',
        unchanged: 'El código ya está aplicado a tu colección.',
        ok: result.code === 'LEFA' ? 'Pokémon desbloqueados: ' : 'Pokémon mejorados al máximo: '
      };
      $('set-code-msg').textContent = G.I18n.t(messages[result.status]) + (result.count || '');
      if (result.status !== 'ok') return;
      redeem.reset();
      const shinies = Object.keys(G.DB.save.shiny || {}).length;
      $('menu-dex-count').textContent = `${Object.keys(G.DB.save.owned).length} / ${G.DEX.length}`
        + (shinies ? ` · ${shinies} shiny` : '');
      if (G.UI.isOpen('scr-gacha')) G.GachaUI.refresh();
      if (G.UI.isOpen('scr-upgrades')) G.MenuUI.refreshUpgrades();
    };
    const exp = $('set-export');
    if (exp) exp.onclick = () => {
      const blob = new Blob([G.DB.exportData()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'pokesurvivor-partida.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      G.UI.toast('Partida exportada');
    };
    const imp = $('set-import'), file = $('set-file');
    if (imp && file) {
      imp.onclick = () => file.click();
      file.onchange = () => {
        const f = file.files && file.files[0];
        if (!f) return;
        const rd = new FileReader();
        rd.onload = () => {
          const r = G.DB.importData(String(rd.result));
          if (!r.ok) { $('set-msg').textContent = r.error; return; }
          G.UI.toast('Partida importada');
          location.reload();
        };
        rd.readAsText(f);
      };
    }
    const rst = $('set-reset');
    if (rst) {
      let armed = false;
      rst.onclick = () => {
        if (!armed) {
          armed = true;
          rst.textContent = 'Pulsa otra vez para confirmar';
          return;
        }
        G.DB.reset();
        G.Audio.sfx('confirm');
        location.reload();
      };
    }
  }

  return { init, open, close, get isOpen() { return isOpen(); } };
})();
