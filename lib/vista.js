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
    this.element.vista = this;

    const barra = document.createElement('div');
    barra.className = 'pdfion-barra';
    this.info = document.createElement('span');
    this.info.className = 'pdfion-info';
    this.info.textContent = 'Loading…';
    barra.appendChild(this.info);
    barra.appendChild(this.cajaBuscar());
    const esp = document.createElement('span');
    esp.className = 'pdfion-esp';
    barra.appendChild(esp);
    if (atom.packages.isPackageActive('pdfcraft-ion')) {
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
    this.web.addEventListener('found-in-page', (e) => {
      if (!e.result.finalUpdate) return;
      this.cuenta.textContent = e.result.matches ? `${e.result.activeMatchOrdinal}/${e.result.matches}` : 'No results';
    });
    this.web.src = this.url;
    this.element.appendChild(this.web);

    // Ctrl+F with focus inside the PDF: Electron 32/37 send it as the menu's Find in Buffer (handled in main.js);
    // Electron 45+ (Ion Code) don't, so it is also read from the guest's keys (before-input-event). Both open the box.
    this.web.addEventListener('dom-ready', () => this.escucharTeclas(), { once: true });
    // Focusing the box while the webview has focus brings the window back to Pulsar, and Pulsar then moves focus
    // to the pane's item (this element): send it back to the box if that happens right after asking for it.
    this.element.addEventListener('focus', () => { if (Date.now() - (this._pideBuscar || 0) < 600) this.entrada.focus(); });

    // reload when the file changes on disk
    this.file = new File(ruta);
    this.subs.add(this.file.onDidChange(() => { clearTimeout(this._t); this._t = setTimeout(() => this.recargar(), 400); }));
  }

  boton(icono, texto, accion, titulo) {
    const b = document.createElement('button');
    b.className = `btn btn-sm icon ${icono}`;
    b.textContent = texto;
    if (titulo) b.title = titulo;
    b.addEventListener('click', accion);
    return b;
  }

  // Find box: Chromium's own find bar isn't available inside Pulsar, so the webview's findInPage is used
  cajaBuscar() {
    const caja = document.createElement('span');
    caja.className = 'pdfion-buscar';
    this.entrada = document.createElement('input');
    this.entrada.type = 'search';
    this.entrada.className = 'input-search native-key-bindings';
    this.entrada.placeholder = 'Find in PDF';
    this.entrada.addEventListener('input', () => { clearTimeout(this._b); this._b = setTimeout(() => this.buscar(true, true), 200); });
    this.entrada.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); this.buscar(!e.shiftKey, false); }
      else if (e.key === 'Escape') { this.entrada.value = ''; this.buscar(true, true); }
    });
    this.cuenta = document.createElement('span');
    this.cuenta.className = 'pdfion-cuenta';
    caja.append(this.entrada, this.cuenta,
      this.boton('icon-chevron-up', '', () => this.buscar(false, false), 'Previous match (Shift+Enter)'),
      this.boton('icon-chevron-down', '', () => this.buscar(true, false), 'Next match (Enter)'));
    return caja;
  }

  buscar(adelante, nueva) {
    const q = this.entrada.value;
    if (!q) { this.cuenta.textContent = ''; try { this.web.stopFindInPage('clearSelection'); } catch {} return; }
    try { this.web.findInPage(q, { forward: adelante, findNext: nueva }); } catch {}
  }

  enfocarBuscar() { this._pideBuscar = Date.now(); this.entrada.focus(); this.entrada.select(); }

  escucharTeclas() {
    let wc;
    try {
      const remote = require('electron').remote || require('@electron/remote');
      wc = remote.webContents.fromId(this.web.getWebContentsId());
    } catch (e) { return; }
    if (!wc) return;
    const mac = process.platform === 'darwin';
    const alTeclear = (ev, input) => {
      if (input.type === 'keyDown' && (input.key || '').toLowerCase() === 'f' && (mac ? input.meta : input.control) && !input.alt && !input.shift) {
        setTimeout(() => this.enfocarBuscar(), 0);
      }
    };
    wc.on('before-input-event', alTeclear);
    this.subs.add({ dispose: () => { try { wc.removeListener('before-input-event', alTeclear); } catch (e) {} } });
  }

  recargar() { this.t0 = Date.now(); this.info.textContent = 'Loading…'; this.cuenta.textContent = ''; this.web.src = this.url + '#t=' + Date.now(); }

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
    clearTimeout(this._t); clearTimeout(this._b);
    this.subs.dispose();
    this.element.remove();
    this.emitter.emit('did-destroy');
    this.emitter.dispose();
  }
}

module.exports = Vista;
