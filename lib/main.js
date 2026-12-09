// pdf-ion: opens PDF files in a tab with Chromium's built-in PDF viewer (PDFium), inside a <webview plugins>
const path = require('path');
const { CompositeDisposable } = require('atom');

const ESQUEMA = /^pdfion:\/\/(.+)$/i;
// If the optional PdfCraft integration is active and set to open PDFs, pdf-ion steps aside (its context menu stays)
const pdfcraftManda = () => atom.packages.isPackageActive('pdfcraft-ion') && atom.config.get('pdfcraft-ion.abrirPorDefecto') !== false;

module.exports = {
  activate() {
    this.subs = new CompositeDisposable();
    this.subs.add(atom.workspace.addOpener((uri) => {
      if (!uri) return;
      const m = ESQUEMA.exec(uri);
      if (m) return this.crear(path.resolve(decodeURIComponent(m[1])));
      if (/^[a-z][a-z0-9+.-]+:\/\//i.test(uri) || path.extname(uri).toLowerCase() !== '.pdf' || pdfcraftManda()) return;
      return this.crear(path.resolve(uri));
    }));
    const rutaArbol = (e) => {
      const el = e.target.closest('[data-path]') || document.querySelector('.tree-view .selected [data-path]');
      return el && el.dataset.path;
    };
    this.subs.add(atom.commands.add('.tree-view', {
      'pdf-ion:open-in-viewer': (e) => { const r = rutaArbol(e); if (r) atom.workspace.open('pdfion://' + r); },
      'pdf-ion:open-with-default-app': async (e) => {
        const r = rutaArbol(e);
        if (!r) return;
        const err = await require('electron').shell.openPath(r);
        if (err) atom.notifications.addError(`Couldn't open ${path.basename(r)}`, { description: err });
      },
    }));
    this.subs.add(atom.commands.add('.pdfion', {
      'pdf-ion:find': (e) => e.currentTarget.vista?.enfocarBuscar(),
      // With focus inside the PDF (where Electron 32/37 leaves it on load) Ctrl+F is the menu's Find in Buffer, sent to
      // the focused element: inside this tab it opens the PDF's own Find box instead of the text editor's.
      'find-and-replace:show': (e) => { e.stopPropagation(); e.currentTarget.vista?.enfocarBuscar(); },
    }));
    this.subs.add(atom.contextMenu.add({
      '.tree-view .file .name[data-name$=".pdf" i]': [
        { label: 'Open in PDF Viewer', command: 'pdf-ion:open-in-viewer' },
        { label: 'Open with Default App', command: 'pdf-ion:open-with-default-app' },
        { type: 'separator' },
      ],
    }));
  },

  crear(ruta) {
    if (path.extname(ruta).toLowerCase() !== '.pdf') return;
    return new (require('./vista'))(ruta);
  },

  deactivate() { this.subs?.dispose(); },

  deserializarVista(estado) {
    if (estado && estado.ruta) return this.crear(estado.ruta);
  },
};
