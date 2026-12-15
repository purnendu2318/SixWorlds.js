export const themes = Object.freeze(['obsidian','ivory','titanium','blueprint','tokyo','aurora']);

/** Render native toggle buttons in a dedicated empty picker. */
export function mount(root, picker, {key='sixworlds:v1', initial='obsidian', onChange}={}) {
  if (!themes.includes(initial)) throw new RangeError('Unknown initial theme');
  if (picker.children.length) throw new Error('Use an empty theme picker');
  const buttons = new Map();
  let current, disposed = false;
  function select(id) {
    if (disposed || !themes.includes(id) || current === id) return false;
    current = id;
    root.dataset.world = id;
    buttons.forEach((button, name) => button.setAttribute('aria-pressed', String(id === name)));
    if (key) {
      try { localStorage.setItem(key, id); } catch { /* storage is optional */ }
    }
    onChange?.(id);
    return true;
  }
  function choose(event) { select(event.currentTarget.dataset.theme); }
  for (const id of themes) {
    const button = picker.ownerDocument.createElement('button');
    button.type = 'button';
    button.dataset.theme = id;
    button.textContent = id[0].toUpperCase() + id.slice(1);
    button.addEventListener('click', choose);
    buttons.set(id, button);
    picker.append(button);
  }
  let saved;
  if (key) {
    try { saved = localStorage.getItem(key); } catch { /* use initial */ }
  }
  select(themes.includes(saved) ? saved : initial);
  return {
    select,
    get current() { return current; },
    destroy() {
      disposed = true;
      buttons.forEach(button => {
        button.removeEventListener('click', choose);
        button.remove();
      });
      buttons.clear();
    }
  };
}
