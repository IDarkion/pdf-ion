# pdf-ion

A lightweight PDF viewer for [Pulsar](https://pulsar-edit.dev). It opens `.pdf` files in a tab with the viewer that already ships inside Chromium (the same one Chrome uses), so there is nothing extra to download.

Unlike viewers based on PDF.js, pdf-ion bundles no PDF engine: the package is a few kilobytes and PDFs render with the same engine as Chrome.

![pdf-ion showing a PDF in Pulsar](https://raw.githubusercontent.com/IDarkion/pdf-ion/main/docs/screenshot.png)

Part of the Ion family, and it also works in [Ion Code](https://github.com/IDarkion/ion-code).

## Features

- Open any `.pdf` from the tree view, the fuzzy finder or **File → Open**: it opens in a tab, not in another app.
- Chromium's viewer toolbar: page thumbnails and outline, zoom, fit to page, rotate, download and print.
- **Find in PDF** box in pdf-ion's bar: type a word, `Enter` for the next match, `Shift+Enter` for the previous one, `Esc` to clear. `Ctrl+F` (`Cmd+F` on macOS) jumps to it, also while you are scrolling inside the PDF.
- Reloads by itself when the PDF changes on disk (handy when a script or LaTeX rebuilds it).
- pdf-ion's own bar: **Open with Default App**, **Show in Folder** and **Reload**.
- Right-click a `.pdf` in the tree view: **Open in PDF Viewer** or **Open with Default App**.
- No dependencies and no bundled PDF engine: the package is a few kilobytes.

## Install

In Pulsar: **Settings → Install**, search for `pdf-ion`. Or from a terminal:

```
ppm install pdf-ion
```

## How it works

Pulsar's window doesn't enable Chromium's PDF plugin, but it does allow `<webview>` tags. pdf-ion opens the file in a `<webview plugins>`, which turns on Chromium's built-in PDF viewer (PDFium) for that tab only, without patching Pulsar.

## Commands

| Command | Where |
|---|---|
| `pdf-ion:find` | PDF tab (`Ctrl+F` / `Cmd+F`) |
| `pdf-ion:open-in-viewer` | Tree view (right-click on a `.pdf`) |
| `pdf-ion:open-with-default-app` | Tree view (right-click on a `.pdf`) |

## Compatibility

Every release is tested, hidden and with only pdf-ion installed, on these five builds before it is published:

- **Pulsar 1.133.1** (the current stable release, Electron 32)
- **Pulsar rolling 1.133.2026120803** (Electron 37)
- **Ion Code 0.1.4** (Pulsar 1.133.1 on Electron 45)
- **Ion Code Lite 0.1.4** (Pulsar 1.133.1 on Electron 45)
- **Ion Code Nightly 0.1.4** (Pulsar rolling on Electron 46)

The checks: the package activates, a PDF opens from a path and from a `pdfion://` link, it renders, the Find in PDF box opens with `Ctrl+F` (also with the focus inside the PDF) and finds text, the tree view commands are there, and there are no warnings or console errors. Version 0.1.3 passes all of them on all five.

## Related

- [html-ion](https://github.com/IDarkion/html-ion): live viewer for self-contained HTML pages.
- [Ion Code](https://github.com/IDarkion/ion-code): a portable editor based on Pulsar; its Nightly edition bundles these viewers.

## License

MIT. See [LICENSE](LICENSE).
