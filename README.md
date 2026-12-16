# SixWorlds.js

![SixWorlds.js · JavaScript  /  CSS custom properties](docs/cover.svg)

[Try the playground](https://purnendu2318.github.io/SixWorlds.js/) · [See a portfolio example](https://purnendu2318.github.io/Beyond-Portfolio-Template/) · [MIT](LICENSE)

Add six persistent themes to a static page with two files. No build step, dependencies or account. Try the live contrast readout, then reload to check the saved selection.

## Quick start

Copy [sixworlds.js](sixworlds.js) and [themes.css](themes.css) alongside your HTML. Serve the folder over HTTP.

```html
<link rel="stylesheet" href="themes.css">
<style>
  body { background: var(--bg); color: var(--ink); }
  h1 { color: var(--accent); font-family: var(--display); }
</style>
<h1>Choose your theme</h1>
<div class="sixworlds" role="group" aria-label="Theme"></div>
<script type="module">
  import { mount } from './sixworlds.js';
  const picker = document.querySelector('.sixworlds');
  const api = mount(document.documentElement, picker, {
    key: 'my-site:theme', initial: 'ivory',
    onChange: id => console.log(id)
  });
</script>
```

Use the Tab key and Space or Enter to activate a native button. The selected button is underlined and exposes its pressed state.

## API

| Name | Behaviour |
| --- | --- |
| themes | Frozen list of IDs — obsidian, ivory, titanium, blueprint, tokyo, aurora |
| mount(root, picker, options) | Appends six buttons to an empty container. Pass a root containing the picker. |
| key | Storage key, default sixworlds:v1. Pass null to disable storage. Use distinct keys on shared origins. |
| initial | Fallback when storage is empty, invalid or blocked. Defaults to obsidian. An unknown initial ID throws. |
| onChange | Called on initialization and each actual change with the active ID. |
| api.current | Read the active ID. |
| api.select('tokyo') | Returns true on change, false for unknown, unchanged or destroyed selections. |
| api.destroy() | Removes buttons and listeners. Leaves the current theme and saved preference in place. |

For custom styles, target `[data-world=blueprint]` and override the variables after themes.css. The demo contrast calculation expects six-digit hex values. This source is distributed directly through GitHub.

## Develop

Run `python -m http.server 8000` and open http://localhost:8000. Run `npm test` with Node 22 or newer. No npm install required.

A useful first contribution is a regression test for repeated selections and callback counts. Include a failing test for a bug and the browser version for visual issues. See [MIT](LICENSE) for reuse terms.

## Studio and npm installation

Edit any preset in the playground. Reload to restore the current draft when storage is available. Switching presets replaces that draft. Download custom.css before switching. Load it after themes.css and add `extra: ['custom']` to the mount options in Quick start. To generate a different palette in JavaScript, call `themeCSS('citrus', {bg:'#141414',ink:'#ffffff',accent:'#fec060'})` and load the returned CSS. Register citrus in extra. Custom palettes inherit the root font and colour scheme.

Install directly from this feature branch with `npm install github:purnendu2318/SixWorlds.js#phase1-studio`. After merging, use the default branch instead. For bundlers that support CSS imports, use the same HTML and styles as Quick start with these imports and initialization.

```js
import 'sixworlds/themes.css';
import { mount } from 'sixworlds';
const picker = mount(document.documentElement, document.querySelector('.sixworlds'));
document.querySelector('#night')?.addEventListener('click', () => picker.select('obsidian'));
```

For a local install, run npm pack in the checkout and install the resulting tarball in your application. No public npm registry release is required.
