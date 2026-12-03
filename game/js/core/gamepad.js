/* Standard controller support for the offline edition. */
(() => {
  if (typeof navigator.getGamepads !== 'function') return;

  const directions = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  const physicalKeys = new Set();
  const movement = new Set();
  const menuSelectors = [
    '#tap-start', '#pull-fx', '#sound-panel', '#scr-settings',
    'section.scr:not(#scr-menu)', '#scr-menu'
  ];
  const controls = 'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), .card, .cell:not(.locked)';
  let previousButtons = [];
  let previousDirection = -1;
  let nextMenuRepeat = 0;
  let selected = null;
  let controllerIndex = null;

  function key(type, code, value = code) {
    window.dispatchEvent(new KeyboardEvent(type, {code, key: value, bubbles: true, cancelable: true}));
  }

  function tap(code, value = code) {
    key('keydown', code, value);
    key('keyup', code, value);
  }

  function setMovement(states) {
    directions.forEach((code, index) => {
      if (states[index] && !movement.has(code)) {
        movement.add(code);
        if (!physicalKeys.has(code)) key('keydown', code);
      } else if (!states[index] && movement.delete(code) && !physicalKeys.has(code)) {
        key('keyup', code);
      }
    });
  }

  function trackKeyboard(event) {
    if (!event.isTrusted || !directions.includes(event.code)) return;
    if (event.type === 'keydown') physicalKeys.add(event.code);
    else {
      physicalKeys.delete(event.code);
      // The game's keyup listener releases this key. Restore it on the next poll if held.
      movement.delete(event.code);
    }
  }

  function visible(element) {
    return element.getClientRects().length > 0 && getComputedStyle(element).visibility === 'visible';
  }

  function highlight(element) {
    if (selected === element) return;
    selected?.classList.remove('gamepad-focus');
    selected = element;
    selected?.classList.add('gamepad-focus');
    selected?.scrollIntoView({block: 'nearest', inline: 'nearest'});
  }

  function activeMenu() {
    for (const selector of menuSelectors) {
      const match = Array.from(document.querySelectorAll(selector)).find(visible);
      if (match) return match;
    }
    return null;
  }

  function navigate(menu, direction, justPressed, now) {
    const choices = Array.from(menu.querySelectorAll(controls)).filter(visible);
    if (!choices.includes(selected)) highlight(null);
    if (choices.length && direction !== -1 && (direction !== previousDirection || now >= nextMenuRepeat)) {
      const index = choices.indexOf(selected);
      const delta = direction === 0 || direction === 2 ? -1 : 1;
      const next = index === -1 ? (delta > 0 ? 0 : choices.length - 1) : (index + delta + choices.length) % choices.length;
      highlight(choices[next] ?? null);
      nextMenuRepeat = now + (direction === previousDirection ? 120 : 330);
    }
    if (justPressed(0)) {
      if (menu.id === 'tap-start') menu.click();
      else (selected ?? choices[0])?.click();
    }
    if (justPressed(1)) {
      const back = menu.querySelector('[data-back], [data-close], #set-close, #starter-back, #btn-resume, #btn-again, #pull-close, #bond-back');
      if (back && visible(back)) back.click();
      else if (menu.id !== 'scr-menu') tap('Escape');
    }
    previousDirection = direction;
  }

  function reset() {
    setMovement([]);
    previousButtons = [];
    previousDirection = -1;
    controllerIndex = null;
    highlight(null);
  }

  window.addEventListener('keydown', trackKeyboard);
  window.addEventListener('keyup', trackKeyboard);
  window.addEventListener('blur', () => { physicalKeys.clear(); reset(); });
  window.addEventListener('pointerdown', () => highlight(null));

  function poll(now) {
    requestAnimationFrame(poll);
    if (document.hidden || !document.hasFocus()) return;
    let pad;
    try {
      pad = Array.from(navigator.getGamepads()).find(p => p?.connected && p.mapping === 'standard');
    } catch {
      reset();
      return;
    }
    if (!pad) {
      if (controllerIndex !== null) reset();
      return;
    }
    if (controllerIndex !== pad.index) reset();
    controllerIndex = pad.index;

    const buttons = Array.from(pad.buttons, button => button.pressed);
    const justPressed = index => buttons[index] && !previousButtons[index];
    const [x = 0, y = 0] = pad.axes;
    const move = [buttons[12] || y < -0.32, buttons[13] || y > 0.32, buttons[14] || x < -0.32, buttons[15] || x > 0.32];
    const menu = activeMenu();
    setMovement(menu ? [] : move);
    if (menu) navigate(menu, move.indexOf(true), justPressed, now);
    else {
      highlight(null);
      previousDirection = -1;
      if (justPressed(4)) tap('KeyQ', 'q');
      if (justPressed(5)) tap('KeyE', 'e');
      if (justPressed(0)) tap('Enter');
    }
    if (justPressed(9) && (!menu || menu.id === 'scr-pause')) tap('Escape');
    previousButtons = buttons;
  }

  requestAnimationFrame(poll);
})();
