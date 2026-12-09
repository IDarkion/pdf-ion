# Changelog

## 0.1.3

- **Find in PDF works with `Ctrl+F` in Pulsar 1.133.x.** In Pulsar 1.133.1 and the rolling builds, the PDF takes the keyboard focus as soon as it loads. `Ctrl+F` then went to the menu's *Find in Buffer* (the text editor's find bar) instead of pdf-ion's box, and even when the box was opened, Pulsar moved the focus back to the tab, so typing didn't reach it. Now `Ctrl+F` (`Cmd+F` on macOS) opens and focuses the Find in PDF box whether the focus is on the tab or inside the PDF. *Find in Buffer* in text editors is unchanged.
- In Ion Code (Electron 45 and 46) the menu shortcut doesn't fire while the focus is inside the PDF, so pdf-ion also listens for `Ctrl+F` on the viewer itself. Both paths open the same box.
- Tested on Pulsar 1.133.1 (Electron 32), Pulsar rolling 1.133.2026120803 (Electron 37), Ion Code and Ion Code Lite 0.1.4 (Electron 45) and Ion Code Nightly 0.1.4 (Electron 46): all checks pass on all five. See *Compatibility* in the README.

## 0.1.2

- README fixes: the display name is now the package name (pdf-ion, html-ion), and the Related section says only Ion Code Nightly bundles these viewers.

## 0.1.1

- Package renamed from `pdfion` to `pdf-ion` (the Ion family names: pdf-ion, html-ion). If you installed `pdfion`, uninstall it and install `pdf-ion`.
- Commands are now `pdf-ion:find`, `pdf-ion:open-in-viewer` and `pdf-ion:open-with-default-app`.

## 0.1.0

- First release: opens `.pdf` files in a tab with Chromium's built-in viewer (zoom, outline, rotate, print).
- Find in PDF box with match count, next/previous and `Ctrl+F`.
- Bar with Open with Default App, Show in Folder and Reload; reloads when the file changes on disk.
- Tree view context menu: Open in PDF Viewer, Open with Default App.
