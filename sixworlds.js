export const themes = Object.freeze(['obsidian','ivory','titanium','blueprint','tokyo','aurora']);

/** Render native toggle buttons in a dedicated empty picker. */
export function mount(root, picker, {key='sixworlds:v1', initial='obsidian', onChange, extra=[]}={}) {
  const choices = [...themes,...extra];
  if (new Set(choices).size !== choices.length || extra.some(id=>typeof id !== 'string' || !/^[a-z][a-z0-9-]{0,39}$/.test(id))) throw new RangeError('Invalid or duplicate theme');
  if (!choices.includes(initial)) throw new RangeError('Unknown initial theme');
  if (picker.children.length) throw new Error('Use an empty theme picker');
  const buttons = new Map();
  let current, disposed = false;
  function select(id) {
    if (disposed || !choices.includes(id) || current === id) return false;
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
  for (const id of choices) {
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
  select(choices.includes(saved) ? saved : initial);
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

/** Produce a scoped stylesheet without injecting arbitrary selectors or values. */
export function themeCSS(id, colors) {
  if (!/^[a-z][a-z0-9-]{0,39}$/.test(id) || typeof id !== 'string') throw new RangeError('Use a lowercase theme ID');
  const rules = ['bg','ink','accent'].map(key => {
    const value = colors[key];
    if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) throw new RangeError('Invalid '+key);
    return '  --'+key+': '+value+';';
  });
  return '[data-world="'+id+'"] {\n'+rules.join('\n')+'\n}\n';
}
