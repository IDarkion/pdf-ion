# PDFion

A lightweight PDF viewer for [Pulsar](https://pulsar-edit.dev). It opens `.pdf` files in a tab with the viewer that already ships inside Chromium (the same one Chrome uses), so there is nothing extra to download.

![PDFion showing a PDF in Pulsar](https://raw.githubusercontent.com/IDarkion/pdfion/main/docs/screenshot.png)

Part of the Ion family, and it also works in [Ion Code](https://github.com/IDarkion/ion-code).

## Features

- Open any `.pdf` from the tree view, the fuzzy finder or **File → Open**: it opens in a tab, not in another app.
- Chromium's viewer toolbar: page thumbnails and outline, search (`Ctrl+F`), zoom, fit to page, rotate, download and print.
- Reloads by itself when the PDF changes on disk (handy when a script or LaTeX rebuilds it).
- PDFion's own bar: **Open with Default App**, **Show in Folder** and **Reload**.
- Right-click a `.pdf` in the tree view: **Open in PDF Viewer** or **Open with Default App**.
- No dependencies and no bundled PDF engine: the package is a few kilobytes.

## Install

In Pulsar: **Settings → Install**, search for `pdfion`. Or from a terminal:

```
ppm install pdfion
```

## How it works

Pulsar's window doesn't enable Chromium's PDF plugin, but it does allow `<webview>` tags. PDFion opens the file in a `<webview plugins>`, which turns on Chromium's built-in PDF viewer (PDFium) for that tab only, without patching Pulsar.

## Commands

| Command | Where |
|---|---|
| `pdfion:open-in-viewer` | Tree view (right-click on a `.pdf`) |
| `pdfion:open-with-default-app` | Tree view (right-click on a `.pdf`) |

## Related

- [HTMLion](https://github.com/IDarkion/htmlion): live viewer for self-contained HTML pages.
- [Ion Code](https://github.com/IDarkion/ion-code): a portable editor based on Pulsar that bundles these viewers.

## License

MIT. See [LICENSE](LICENSE).
