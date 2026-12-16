# Contributing to SixWorlds.js

Fork the project and create a branch from main. Use Node 22 or newer. No package installation is needed.

```sh
npm test
python -m http.server 8000
```

Open http://localhost:8000/ and repeat the following checks with a keyboard at narrow and wide widths.

1. Select a preset, reload and confirm the choice persists when storage is enabled.
2. Change a colour and verify the contrast and downloaded CSS.
3. Reset and compare with the original preset.

Keep the default experience dependency-free. Add a regression test for a bug fix and describe the expected behaviour. Use fictional data in screenshots. Include the browser and viewport for visual changes. Open a pull request against main and list the checks you ran.
