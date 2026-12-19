# Sunny Tools for mobile

Open [Sunny Tools](https://wazards123.github.io/Sunnycord/tools.html) in a recent Android Chrome or iPhone Safari (target Safari 16.4+). Use Add to Home Screen for quick access. Wait for “Ready for offline use” in the instructions before going offline. Test with sample data before sharing results.

This companion runs the 98 text utilities locally. It does not modify Discord, read messages, route audio or require an account. Only starred tool names are saved in local storage. Input is cleared when you leave a tool. Copy or share results manually.

From the repository root with dependencies installed, run `node mobile/build.cjs` and `node mobile/test.cjs` with `SUNNYCORD_AUDIO_BROWSER` set to a Chromium executable. Publish only the contents of `mobile/dist` to the root of the gh-pages branch.

## Studio and tool chaining

The home page (`index.html`, the Studio) lets you explore the desktop catalog and preview Theme Studio looks. Copy a code into Theme Studio → Share on desktop. The preview approximates Discord colors and corner styles. Use **Send to tool** to transfer a result to another tool in memory. Only the tool name appears in the URL.
