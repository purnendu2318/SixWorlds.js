# SixWorlds.js

A vanilla JavaScript theme switcher with six presets, custom CSS palettes and optional local storage. Use it without a build step or dependencies.

[**Open Theme Studio**](https://purnendu2318.github.io/SixWorlds.js/) · [Portfolio example](https://purnendu2318.github.io/Beyond-Portfolio-Template/) · [MIT](LICENSE) · [Contribute](CONTRIBUTING.md)

[![Theme preview cycling through three built-in palettes](docs/preview.svg)](https://purnendu2318.github.io/SixWorlds.js/)

Choose **Ivory**, change Accent and check the contrast readout. Download the CSS before switching presets. The studio remembers one draft when browser storage is available.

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
| mount(root, picker, options) | Appends a button for each preset and custom ID to an empty container. Pass a root containing the picker. |
| extra | Optional array of unique lowercase IDs, such as `['citrus']`. Load matching CSS separately. |
| key | Storage key, default sixworlds:v1. Pass null to disable storage. Use distinct keys on shared origins. |
| initial | Fallback when storage is empty, invalid or blocked. Defaults to obsidian. An unknown initial ID throws. |
| onChange | Called on initialization and each actual change with the active ID. |
| api.current | Read the active ID. |
| api.select('tokyo') | Returns true on change, false for unknown, unchanged or destroyed selections. |
| api.destroy() | Removes buttons and listeners. Leaves the current theme and saved preference in place. |

For custom styles, target `[data-world=blueprint]` and override the variables after themes.css. The demo contrast calculation expects six-digit hex values. This source is distributed directly through GitHub.

## Develop

Run `python -m http.server 8000` and open http://localhost:8000. Run `npm test` with Node 22 or newer. No npm install required.

## Studio and npm installation

Edit any preset in the playground. Reload to restore the current draft when storage is available. Switching presets replaces that draft. Download custom.css before switching. Load it after themes.css and add `extra: ['custom']` to the mount options in Quick start. To generate a different palette in JavaScript, call `themeCSS('citrus', {bg:'#141414',ink:'#ffffff',accent:'#fec060'})` and load the returned CSS. Register citrus in extra. Custom palettes inherit the root font and colour scheme.

Install the tested 2.0.0 source from GitHub with npm.

```sh
npm install github:purnendu2318/SixWorlds.js#6b181d6907e4c06c4b8eb85a1392cf58ca3c01ed
```

 For bundlers that support CSS imports, use the same HTML and styles as Quick start with these imports and initialization.

```js
import 'sixworlds/themes.css';
import { mount } from 'sixworlds';
const picker = mount(document.documentElement, document.querySelector('.sixworlds'));
document.querySelector('#night')?.addEventListener('click', () => picker.select('obsidian'));
```

For a local install, run npm pack in the checkout and install the resulting tarball in your application. No public npm registry release is required.

## Browser checks

Run `npm test` with Node 22 or newer. GitHub Actions runs the browser checks in Chrome at 320 and 1200 pixels. These checks skip locally if the google-chrome command is missing. See the [contribution guide](CONTRIBUTING.md) for manual checks and [release notes](CHANGELOG.md) for changes.
