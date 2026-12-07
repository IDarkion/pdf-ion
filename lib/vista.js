// Tab with the PDF in a <webview plugins>: Chromium's built-in viewer (search, zoom, outline, rotate, print)
const path = require('path');
const { pathToFileURL } = require('url');
const { shell } = require('electron');
const { Emitter, CompositeDisposable, File } = require('atom');

class Vista {
  constructor(ruta) {
    this.ruta = ruta;
    this.emitter = new Emitter();
    this.subs = new CompositeDisposable();

    this.element = document.createElement('div');
    this.element.className = 'pdfion';
    this.element.tabIndex = -1;

    const barra = document.createElement('div');
    barra.className = 'pdfion-barra';
    this.info = document.createElement('span');
    this.info.className = 'pdfion-info';
    this.info.textContent = 'Loading…';
    barra.appendChild(this.info);
    const esp = document.createElement('span');
    esp.className = 'pdfion-esp';
    barra.appendChild(esp);
    if (atom.packages.isPackageActive('pdfcraft-vivo')) {
      barra.appendChild(this.boton('icon-pencil', 'Open in PdfCraft', () => atom.workspace.open('pdfcraft://' + this.ruta)));
    }
    barra.appendChild(this.boton('icon-link-external', 'Open with Default App', async () => {
      const err = await shell.openPath(this.ruta);
      if (err) atom.notifications.addError(`Couldn't open ${path.basename(this.ruta)}`, { description: err });
    }));
    barra.appendChild(this.boton('icon-file-directory', 'Show in Folder', () => shell.showItemInFolder(this.ruta)));
    barra.appendChild(this.boton('icon-sync', 'Reload', () => this.recargar()));
    this.element.appendChild(barra);

    // "plugins" turns on Chromium's PDF viewer for this webview only (the Pulsar window doesn't have it).
    // No "partition": with its own session the viewer can't load its resources.
    this.web = document.createElement('webview');
    this.web.className = 'pdfion-web';
    this.web.setAttribute('plugins', '');
    this.url = pathToFileURL(ruta).href;
    this.t0 = Date.now();
    this.web.addEventListener('did-finish-load', () => { this.info.textContent = `PDF · ${((Date.now() - this.t0) / 1000).toFixed(1)} s`; });
    this.web.addEventListener('did-fail-load', (e) => { if (e.errorCode !== -3) this.info.textContent = `Couldn't open: ${e.errorDescription || e.errorCode}`; });
    this.web.src = this.url;
    this.element.appendChild(this.web);

    // reload when the file changes on disk
    this.file = new File(ruta);
    this.subs.add(this.file.onDidChange(() => { clearTimeout(this._t); this._t = setTimeout(() => this.recargar(), 400); }));
  }

  boton(icono, texto, accion) {
    const b = document.createElement('button');
    b.className = `btn btn-sm icon ${icono}`;
    b.textContent = texto;
    b.addEventListener('click', accion);
    return b;
  }

  recargar() { this.t0 = Date.now(); this.info.textContent = 'Loading…'; this.web.src = this.url + '#t=' + Date.now(); }

  // Pulsar pane item API ----------------------------------
  getTitle() { return path.basename(this.ruta); }
  getLongTitle() { return `${path.basename(this.ruta)} — ${path.dirname(this.ruta)}`; }
  getPath() { return this.ruta; }
  getURI() { return 'pdfion://' + this.ruta; }
  getIconName() { return 'file-pdf'; }
  onDidChangeTitle(cb) { return this.emitter.on('did-change-title', cb); }
  onDidDestroy(cb) { return this.emitter.on('did-destroy', cb); }
  getAllowedLocations() { return ['center']; }
  serialize() { return { deserializer: 'PdfionView', ruta: this.ruta }; }

  destroy() {
    clearTimeout(this._t);
    this.subs.dispose();
    this.element.remove();
    this.emitter.emit('did-destroy');
    this.emitter.dispose();
  }
}

module.exports = Vista;
