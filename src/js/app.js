/**
 * Refactor — Studio Shell & Application Controller.
 * Orchestrates Personas (Design, Code, Data & DB, Deploy & Cloud),
 * Left Sidebar (Layers, Elements, Media [Unsplash/Pexels/Magnific], Fonts [Google/Fontesk/1001 Fonts]),
 * Code Explorer, Live Preview <dialog>, JSON I/O, ZIP export, and keyboard shortcuts.
 */

import { store, flattenNodes } from './state.js';
import { ELEMENT_CATALOG, STARTER_TEMPLATES } from './templates.js';
import {
  UNSPLASH_CATALOG,
  PEXELS_CATALOG,
  GOOGLE_FONTS_CATALOG,
  FONTESK_CATALOG,
  FONTS_1001_CATALOG,
  MAGNIFIC_PRESETS,
  FALLBACK_SVG_IMAGE,
  loadGoogleFont,
  importCustomFontFile,
  searchUnsplash,
  searchPexels,
  runMagnificEnhance
} from './resources.js';
import {
  STACK_OPTIONS,
  compileProject,
  escapeHtml,
  highlightCode,
  renderPreviewHtml
} from './codegen.js';
import { downloadZip } from './zip.js';
import { DesignCanvas, VIEWPORT_WIDTHS } from './canvas.js';
import { PropertiesInspector } from './inspector.js';
import { DataStudio } from './dataStudio.js';
import { DeployStudio } from './deploy.js';

class RefactorApp {
  constructor() {
    this.mediaState = {
      unsplashQuery: '',
      unsplashResults: UNSPLASH_CATALOG,
      unsplashStatus: '',
      pexelsQuery: '',
      pexelsResults: PEXELS_CATALOG,
      pexelsStatus: '',
      magnific: {
        scale: 2,
        preset: 'standard',
        creativity: 2,
        hdr: 3,
        resemblance: 4,
        busy: false,
        resultUrl: '',
        note: ''
      }
    };
    this.fontState = {
      googleQuery: '',
      googleCategory: 'All',
      fonteskQuery: '',
      fonts1001Query: ''
    };
    this.previewViewport = 'desktop';
    this._toastTimer = null;

    this._cacheElements();
    this.canvas = new DesignCanvas(this.els.canvasMount);
    this.inspector = new PropertiesInspector(this.els.inspectorMount);
    this.dataStudio = new DataStudio(this.els.dataMount);
    this.deployStudio = new DeployStudio(this.els.deployMount);

    this._bindTopBar();
    this._bindSidebar();
    this._bindCodeView();
    this._bindPreviewDialog();
    this._bindKeyboardShortcuts();

    store.subscribe((scope) => this.render(scope));
    this.render('all');
    requestAnimationFrame(() => this.canvas.fitToViewport());
  }

  _cacheElements() {
    this.els = {
      root: document.documentElement,
      projectTitleInput: document.getElementById('project-name-input'),
      personaButtons: document.querySelectorAll('[data-persona]'),
      designControls: document.getElementById('design-toolbar-controls'),
      btnUndo: document.getElementById('btn-undo'),
      btnRedo: document.getElementById('btn-redo'),
      vpButtons: document.querySelectorAll('[data-viewport]'),
      zoomDisplay: document.getElementById('zoom-display'),
      btnZoomOut: document.getElementById('btn-zoom-out'),
      btnZoomIn: document.getElementById('btn-zoom-in'),
      btnZoomFit: document.getElementById('btn-zoom-fit'),
      btnGridToggle: document.getElementById('btn-grid-toggle'),
      btnThemeToggle: document.getElementById('btn-theme-toggle'),
      btnImportJson: document.getElementById('btn-import-json'),
      inputImportJson: document.getElementById('input-import-json'),
      btnExportJson: document.getElementById('btn-export-json'),
      btnPreview: document.getElementById('btn-preview'),
      btnExportZip: document.getElementById('btn-export-zip'),

      views: {
        design: document.getElementById('view-design'),
        code: document.getElementById('view-code'),
        data: document.getElementById('view-data'),
        deploy: document.getElementById('view-deploy')
      },

      railButtons: document.querySelectorAll('[data-left-tab]'),
      sidebarBody: document.getElementById('left-panel-body'),
      canvasMount: document.getElementById('canvas-mount'),
      inspectorMount: document.getElementById('inspector-mount'),
      codeMount: document.getElementById('code-mount'),
      dataMount: document.getElementById('data-mount'),
      deployMount: document.getElementById('deploy-mount'),

      previewDialog: document.getElementById('preview-dialog'),
      previewFrame: document.getElementById('preview-iframe'),
      previewDims: document.getElementById('preview-dims'),
      toast: document.getElementById('studio-toast')
    };
  }

  _bindTopBar() {
    this.els.projectTitleInput.addEventListener('change', (e) => {
      const next = e.target.value.trim() || 'Untitled Studio';
      store.mutate((p) => {
        p.projectName = next;
      }, 'all');
    });

    this.els.personaButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        store.setUI({ persona: btn.dataset.persona }, 'persona');
      });
    });

    this.els.btnUndo.addEventListener('click', () => store.undo());
    this.els.btnRedo.addEventListener('click', () => store.redo());

    this.els.vpButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        store.setUI({ viewport: btn.dataset.viewport }, 'viewport');
        requestAnimationFrame(() => this.canvas.fitToViewport());
      });
    });

    this.els.btnZoomOut.addEventListener('click', () => {
      const z = Math.max(0.25, Number((store.ui.zoom - 0.1).toFixed(2)));
      store.setUI({ zoom: z }, 'zoom');
    });
    this.els.btnZoomIn.addEventListener('click', () => {
      const z = Math.min(2, Number((store.ui.zoom + 0.1).toFixed(2)));
      store.setUI({ zoom: z }, 'zoom');
    });
    this.els.btnZoomFit.addEventListener('click', () => this.canvas.fitToViewport());

    this.els.btnGridToggle.addEventListener('click', () => {
      store.setUI({ showGrid: !store.ui.showGrid }, 'zoom');
    });

    this.els.btnThemeToggle.addEventListener('click', () => {
      const next = store.ui.theme === 'dark' ? 'light' : 'dark';
      store.setUI({ theme: next }, 'theme');
    });

    this.els.btnExportJson.addEventListener('click', () => {
      const blob = new Blob([store.exportProjectJson()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = (store.project.projectName || 'refactor-project').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      a.href = url;
      a.download = `${slug}.refactor.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      store.notify('Exported project JSON');
    });

    this.els.btnImportJson.addEventListener('click', () => {
      this.els.inputImportJson.click();
    });

    this.els.inputImportJson.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        store.importProjectJson(text);
      } catch (err) {
        store.notify(err.message || 'Failed to parse JSON', 'error');
      } finally {
        e.target.value = '';
      }
    });

    this.els.btnPreview.addEventListener('click', () => this._openPreview());

    this.els.btnExportZip.addEventListener('click', () => {
      const files = compileProject(store.project);
      const slug = (store.project.projectName || 'refactor-site').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      downloadZip(`${slug}.zip`, files);
      store.notify(`Downloaded ${slug}.zip (${files.length} files)`);
    });
  }

  _bindSidebar() {
    this.els.sidebarBody.addEventListener(
      'error',
      (e) => {
        if (e.target?.tagName === 'IMG' && e.target.src !== FALLBACK_SVG_IMAGE) {
          e.target.src = FALLBACK_SVG_IMAGE;
        }
      },
      true
    );

    this.els.railButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        store.setUI({ leftTab: btn.dataset.leftTab }, 'sidebar');
      });
    });

    this.els.sidebarBody.addEventListener('click', async (e) => {
      // Layers actions
      const switchTabBtn = e.target.closest('[data-switch-left-tab]');
      if (switchTabBtn) {
        store.setUI({ leftTab: switchTabBtn.dataset.switchLeftTab }, 'sidebar');
        return;
      }

      const layerRow = e.target.closest('[data-layer-select]');
      if (layerRow && !e.target.closest('button')) {
        store.selectNode(layerRow.dataset.layerSelect);
        return;
      }

      const layerAct = e.target.closest('[data-layer-act]');
      if (layerAct) {
        e.stopPropagation();
        const [act, id] = layerAct.dataset.layerAct.split(':');
        if (act === 'vis') {
          store.updateNode(id, (n) => {
            n.visible = !n.visible;
          });
        } else if (act === 'lock') {
          store.updateNode(id, (n) => {
            n.locked = !n.locked;
          });
        } else if (act === 'up') {
          store.moveNodeStep(id, -1);
        } else if (act === 'down') {
          store.moveNodeStep(id, 1);
        } else if (act === 'dup') {
          store.duplicateNode(id);
        } else if (act === 'del') {
          store.deleteNode(id);
        }
        return;
      }

      // Insert element
      const insertEl = e.target.closest('[data-insert-element]');
      if (insertEl) {
        store.addNode(insertEl.dataset.insertElement);
        return;
      }

      // Load starter template
      const tplBtn = e.target.closest('[data-load-template]');
      if (tplBtn) {
        store.loadTemplate(tplBtn.dataset.loadTemplate);
        return;
      }

      // Media subtabs
      const mediaTab = e.target.closest('[data-media-subtab]');
      if (mediaTab) {
        store.setUI({ mediaSubTab: mediaTab.dataset.mediaSubtab }, 'sidebar');
        return;
      }

      // Fonts subtabs
      const fontTab = e.target.closest('[data-font-subtab]');
      if (fontTab) {
        store.setUI({ fontsSubTab: fontTab.dataset.fontSubtab }, 'sidebar');
        return;
      }

      // Unsplash / Pexels search button
      const searchBtn = e.target.closest('[data-media-search]');
      if (searchBtn) {
        const provider = searchBtn.dataset.mediaSearch;
        await this._runMediaSearch(provider);
        return;
      }

      // Insert or Apply media image
      const useImgBtn = e.target.closest('[data-use-image]');
      if (useImgBtn) {
        const mode = useImgBtn.dataset.useImage; // 'apply' | 'insert'
        const url = useImgBtn.dataset.imgUrl;
        const alt = useImgBtn.dataset.imgAlt || 'Studio photograph';
        this._applyImageToCanvas(url, alt, mode);
        return;
      }

      // Magnific scale button
      const magScale = e.target.closest('[data-mag-scale]');
      if (magScale) {
        this.mediaState.magnific.scale = Number(magScale.dataset.magScale);
        this.renderSidebar();
        return;
      }

      // Magnific run enhance
      if (e.target.closest('[data-mag-run]')) {
        await this._runMagnificWorkflow();
        return;
      }

      // Magnific apply enhanced result to canvas
      if (e.target.closest('[data-mag-apply]')) {
        if (this.mediaState.magnific.resultUrl) {
          this._applyImageToCanvas(this.mediaState.magnific.resultUrl, 'Magnific enhanced photograph', 'apply');
        }
        return;
      }

      // Google Fonts category filter
      const gCat = e.target.closest('[data-gfont-cat]');
      if (gCat) {
        this.fontState.googleCategory = gCat.dataset.gfontCat;
        this.renderSidebar();
        return;
      }

      // Apply font actions
      const applyFont = e.target.closest('[data-apply-font]');
      if (applyFont) {
        const targetMode = applyFont.dataset.applyFont; // 'layer' | 'heading' | 'body' | 'mono'
        const family = applyFont.dataset.fontFamily;
        loadGoogleFont(family);
        if (targetMode === 'layer') {
          const sel = store.getSelectedNode();
          if (!sel) {
            store.mutate((p) => {
              p.tokens.bodyFont = family;
            });
            store.notify(`Applied ${family} to body token`);
          } else {
            store.updateNode(sel.id, (n) => {
              n.style.fontFamily = family;
            });
            store.notify(`Applied ${family} to ${sel.name}`);
          }
        } else if (targetMode === 'heading') {
          store.mutate((p) => {
            p.tokens.headingFont = family;
          });
          store.notify(`Heading font set to ${family}`);
        } else if (targetMode === 'body') {
          store.mutate((p) => {
            p.tokens.bodyFont = family;
          });
          store.notify(`Body font set to ${family}`);
        }
        return;
      }

      // Trigger custom font upload input
      const uploadTrigger = e.target.closest('[data-upload-font]');
      if (uploadTrigger) {
        const inp = this.els.sidebarBody.querySelector(`input[data-font-file-input="${uploadTrigger.dataset.uploadFont}"]`);
        inp?.click();
      }
    });

    this.els.sidebarBody.addEventListener('input', (e) => {
      const t = e.target;
      if (t.dataset.mediaQuery === 'unsplash') {
        this.mediaState.unsplashQuery = t.value;
        if (!store.ui.apiKeys.unsplash) {
          searchUnsplash(t.value, '').then((rows) => {
            this.mediaState.unsplashResults = rows;
            this._patchMediaGrid('unsplash');
          });
        }
      } else if (t.dataset.mediaQuery === 'pexels') {
        this.mediaState.pexelsQuery = t.value;
        if (!store.ui.apiKeys.pexels) {
          searchPexels(t.value, '').then((rows) => {
            this.mediaState.pexelsResults = rows;
            this._patchMediaGrid('pexels');
          });
        }
      } else if (t.dataset.apiKey) {
        store.ui.apiKeys[t.dataset.apiKey] = t.value.trim();
      } else if (t.dataset.magSlider) {
        const key = t.dataset.magSlider;
        this.mediaState.magnific[key] = Number(t.value);
        const valEl = this.els.sidebarBody.querySelector(`[data-mag-val="${key}"]`);
        if (valEl) valEl.textContent = String(t.value);
      } else if (t.dataset.fontSearch) {
        const which = t.dataset.fontSearch;
        this.fontState[which] = t.value;
        this._patchFontList(which);
      }
    });

    this.els.sidebarBody.addEventListener('change', async (e) => {
      const t = e.target;
      if (t.dataset.magPreset !== undefined) {
        this.mediaState.magnific.preset = t.value;
        return;
      }
      if (t.dataset.fontFileInput) {
        const file = t.files?.[0];
        if (!file) return;
        const provider = t.dataset.fontFileInput === 'fontesk' ? 'Fontesk' : '1001 Fonts';
        try {
          const asset = await importCustomFontFile(file, provider);
          store.mutate((p) => {
            p.customFonts = p.customFonts || [];
            p.customFonts.push(asset);
          });
          store.notify(`Imported "${asset.family}" (@font-face ready)`);
        } catch (err) {
          store.notify(err.message || 'Font import failed', 'error');
        } finally {
          t.value = '';
        }
      }
    });

    // Enter triggers live search in media inputs
    this.els.sidebarBody.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.dataset.mediaQuery) {
        e.preventDefault();
        this._runMediaSearch(e.target.dataset.mediaQuery);
      }
    });
  }

  _getSelectedImageSource() {
    const node = store.getSelectedNode();
    if (node) {
      if (node.content?.src) return { url: node.content.src, label: node.name };
      if (node.content?.imageSrc) return { url: node.content.imageSrc, label: node.name };
      if (node.type === 'gallery' && node.content?.items?.[0]?.imageSrc) {
        return { url: node.content.items[0].imageSrc, label: `${node.name} (Plate 1)` };
      }
    }
    // Fall back to first hero/split/image node on page
    for (const n of store.project.nodes || []) {
      if (n.content?.imageSrc) return { url: n.content.imageSrc, label: n.name };
      if (n.content?.src) return { url: n.content.src, label: n.name };
    }
    return { url: UNSPLASH_CATALOG[0].url, label: 'Sample Plate' };
  }

  _applyImageToCanvas(url, alt, mode = 'apply') {
    const sel = store.getSelectedNode();
    if (mode === 'apply' && sel) {
      if (sel.type === 'image') {
        store.updateNode(sel.id, (n) => {
          n.content.src = url;
          n.content.alt = alt;
        });
        store.notify(`Replaced image in ${sel.name}`);
        return;
      }
      if (sel.type === 'hero' || sel.type === 'split') {
        store.updateNode(sel.id, (n) => {
          n.content.imageSrc = url;
          n.content.imageAlt = alt;
        });
        store.notify(`Updated visual in ${sel.name}`);
        return;
      }
      if (sel.type === 'gallery') {
        store.updateNode(sel.id, (n) => {
          n.content.items = n.content.items || [];
          n.content.items.push({ imageSrc: url, caption: alt, meta: '2026' });
        });
        store.notify(`Appended plate to ${sel.name}`);
        return;
      }
    }
    // Insert new Image element
    store.addNode('image', { content: { src: url, alt, caption: alt } });
  }

  async _runMediaSearch(provider) {
    if (provider === 'unsplash') {
      this.mediaState.unsplashStatus = 'Searching Unsplash...';
      this.renderSidebar();
      try {
        const res = await searchUnsplash(this.mediaState.unsplashQuery, store.ui.apiKeys.unsplash);
        this.mediaState.unsplashResults = res;
        this.mediaState.unsplashStatus = store.ui.apiKeys.unsplash
          ? `Live Unsplash API: ${res.length} photos`
          : `Curated catalog: ${res.length} matches`;
      } catch (err) {
        this.mediaState.unsplashStatus = err.message;
      }
      this.renderSidebar();
    } else if (provider === 'pexels') {
      this.mediaState.pexelsStatus = 'Searching Pexels...';
      this.renderSidebar();
      try {
        const res = await searchPexels(this.mediaState.pexelsQuery, store.ui.apiKeys.pexels);
        this.mediaState.pexelsResults = res;
        this.mediaState.pexelsStatus = store.ui.apiKeys.pexels
          ? `Live Pexels API: ${res.length} photos`
          : `Curated catalog: ${res.length} matches`;
      } catch (err) {
        this.mediaState.pexelsStatus = err.message;
      }
      this.renderSidebar();
    }
  }

  async _runMagnificWorkflow() {
    const src = this._getSelectedImageSource();
    this.mediaState.magnific.busy = true;
    this.mediaState.magnific.note = `Enhancing ${src.label} (${this.mediaState.magnific.scale}x)...`;
    this.renderSidebar();

    try {
      const result = await runMagnificEnhance({
        imageUrl: src.url,
        scale: this.mediaState.magnific.scale,
        preset: this.mediaState.magnific.preset,
        creativity: this.mediaState.magnific.creativity,
        hdr: this.mediaState.magnific.hdr,
        resemblance: this.mediaState.magnific.resemblance,
        apiKey: store.ui.apiKeys.magnific
      });
      this.mediaState.magnific.resultUrl = result.dataUrl;
      this.mediaState.magnific.note = result.note;
    } catch (err) {
      this.mediaState.magnific.note = err.message || 'Enhancement failed';
    } finally {
      this.mediaState.magnific.busy = false;
      this.renderSidebar();
    }
  }

  _bindCodeView() {
    this.els.codeMount.addEventListener('change', (e) => {
      const sel = e.target.closest('[data-stack-key]');
      if (!sel) return;
      const key = sel.dataset.stackKey;
      const val = sel.value;
      store.mutate((p) => {
        p.stack[key] = val;
      }, 'code', false);
      store.ui.activeCodeFile = null;
      this.renderCodeStudio();
    });

    this.els.codeMount.addEventListener('click', (e) => {
      const fileBtn = e.target.closest('[data-code-file]');
      if (fileBtn) {
        store.ui.activeCodeFile = fileBtn.dataset.codeFile;
        this.renderCodeStudio();
        return;
      }

      if (e.target.closest('[data-copy-code-file]')) {
        const files = compileProject(store.project);
        const active = files.find((f) => f.path === store.ui.activeCodeFile) || files[0];
        if (active) {
          navigator.clipboard?.writeText(active.content);
          store.notify(`Copied ${active.path}`);
        }
        return;
      }

      if (e.target.closest('[data-download-code-file]')) {
        const files = compileProject(store.project);
        const active = files.find((f) => f.path === store.ui.activeCodeFile) || files[0];
        if (active) {
          const blob = new Blob([active.content], { type: 'text/plain;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = active.path.split('/').pop();
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          store.notify(`Downloaded ${active.path}`);
        }
        return;
      }

      if (e.target.closest('[data-download-code-zip]')) {
        const files = compileProject(store.project);
        const slug = (store.project.projectName || 'refactor-site').toLowerCase().replace(/[^a-z0-9]+/g, '-');
        downloadZip(`${slug}-${store.project.stack.frontend}.zip`, files);
        store.notify(`Exported ZIP (${files.length} files)`);
      }
    });
  }

  _bindPreviewDialog() {
    const dialog = this.els.previewDialog;
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog || e.target.closest('[data-close-preview]')) {
        dialog.close();
        return;
      }
      const vpBtn = e.target.closest('[data-preview-vp]');
      if (vpBtn) {
        this.previewViewport = vpBtn.dataset.previewVp;
        this._syncPreviewViewport();
      }
    });
  }

  _openPreview() {
    this.previewViewport = store.ui.viewport || 'desktop';
    this.els.previewFrame.srcdoc = renderPreviewHtml(store.project);
    this._syncPreviewViewport();
    if (!this.els.previewDialog.open) {
      this.els.previewDialog.showModal();
    }
  }

  _syncPreviewViewport() {
    const w = VIEWPORT_WIDTHS[this.previewViewport] || 1440;
    this.els.previewFrame.style.width = this.previewViewport === 'desktop' ? '100%' : `${w}px`;
    this.els.previewDims.textContent = `${w}px · ${this.previewViewport}`;
    this.els.previewDialog.querySelectorAll('[data-preview-vp]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.previewVp === this.previewViewport);
    });
  }

  _bindKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      const target = e.target;
      const isEditing = target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
      const mod = e.ctrlKey || e.metaKey;

      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (!isEditing) {
          e.preventDefault();
          store.undo();
        }
        return;
      }
      if ((mod && e.key.toLowerCase() === 'y') || (mod && e.shiftKey && e.key.toLowerCase() === 'z')) {
        if (!isEditing) {
          e.preventDefault();
          store.redo();
        }
        return;
      }
      if (isEditing || store.ui.persona !== 'design') return;

      if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        store.duplicateNode();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (store.ui.selectedId) {
          e.preventDefault();
          store.deleteNode();
        }
      } else if (e.key === 'Escape') {
        store.selectNode(null);
      }
    });
  }

  _renderLayersPanel() {
    const flat = flattenNodes(store.project.nodes || []);
    return `
      <div class="panel-header">
        <span>Layers (${flat.length})</span>
        <button type="button" class="link-btn" data-switch-left-tab="elements">+ Add</button>
      </div>
      <div class="layers-list">
        ${flat
          .map(
            ({ node, depth }) => `
            <div class="layer-row ${store.ui.selectedId === node.id ? 'is-selected' : ''} ${!node.visible ? 'is-hidden' : ''}"
                 style="padding-left:${10 + depth * 16}px"
                 data-layer-select="${escapeHtml(node.id)}">
              <span class="layer-type-dot">${escapeHtml(node.type.slice(0, 2).toUpperCase())}</span>
              <span class="layer-name">${escapeHtml(node.name)}</span>
              ${node.binding?.enabled && node.binding?.table ? `<span class="layer-db-pill">${escapeHtml(node.binding.table)}</span>` : ''}
              <div class="layer-actions">
                <button type="button" data-layer-act="up:${escapeHtml(node.id)}" title="Move up">↑</button>
                <button type="button" data-layer-act="down:${escapeHtml(node.id)}" title="Move down">↓</button>
                <button type="button" data-layer-act="vis:${escapeHtml(node.id)}" title="Toggle visibility">${node.visible ? '◉' : '○'}</button>
                <button type="button" data-layer-act="lock:${escapeHtml(node.id)}" title="Toggle lock">${node.locked ? '🔒' : '🔓'}</button>
                <button type="button" data-layer-act="dup:${escapeHtml(node.id)}" title="Duplicate">⧉</button>
                <button type="button" data-layer-act="del:${escapeHtml(node.id)}" title="Delete" class="danger">✕</button>
              </div>
            </div>`
          )
          .join('')}
      </div>
    `;
  }

  _renderElementsPanel() {
    const sections = ELEMENT_CATALOG.filter((e) => e.group === 'Sections');
    const components = ELEMENT_CATALOG.filter((e) => e.group === 'Components');

    return `
      <div class="panel-header"><span>Elements &amp; Templates</span></div>
      <div class="sidebar-scroll">
        <div class="sidebar-group">
          <div class="panel-subheader">Page Sections</div>
          <div class="elements-grid">
            ${sections
              .map(
                (el) => `
                <button type="button" class="element-tile" data-insert-element="${el.type}" title="${escapeHtml(el.hint)}">
                  <span class="element-tile-title">${escapeHtml(el.label)}</span>
                  <span class="element-tile-hint">${escapeHtml(el.hint)}</span>
                </button>`
              )
              .join('')}
          </div>
        </div>

        <div class="sidebar-group">
          <div class="panel-subheader">Components</div>
          <div class="elements-grid compact">
            ${components
              .map(
                (el) => `
                <button type="button" class="element-tile" data-insert-element="${el.type}" title="${escapeHtml(el.hint)}">
                  <span class="element-tile-title">${escapeHtml(el.label)}</span>
                </button>`
              )
              .join('')}
          </div>
        </div>

        <div class="sidebar-group">
          <div class="panel-subheader">Starter Templates (4)</div>
          <div class="templates-stack">
            ${STARTER_TEMPLATES.map(
              (tpl) => `
              <button type="button" class="template-card ${store.project.templateId === tpl.id ? 'is-active' : ''}" data-load-template="${tpl.id}">
                <div class="template-card-head">
                  <strong>${escapeHtml(tpl.name)}</strong>
                  <span>${escapeHtml(tpl.category)}</span>
                </div>
                <p>${escapeHtml(tpl.description)}</p>
              </button>`
            ).join('')}
          </div>
        </div>
      </div>
    `;
  }

  _renderMediaPhotoCards(list) {
    if (!list.length) {
      return `<p class="insp-hint">No matching photos found. Clear the filter or enter an API key for live search.</p>`;
    }
    return list
      .map(
        (img) => `
        <div class="media-card">
          <img src="${escapeHtml(img.thumb || img.url)}" alt="${escapeHtml(img.title)}" loading="lazy" />
          <div class="media-card-meta">
            <span class="media-card-title">${escapeHtml(img.title)}</span>
            <small>${escapeHtml(img.photographer)}</small>
          </div>
          <div class="media-card-actions">
            <button type="button" class="mini-btn accent" data-use-image="apply" data-img-url="${escapeHtml(img.url)}" data-img-alt="${escapeHtml(img.title)}">Apply</button>
            <button type="button" class="mini-btn" data-use-image="insert" data-img-url="${escapeHtml(img.url)}" data-img-alt="${escapeHtml(img.title)}">+ Insert</button>
          </div>
        </div>`
      )
      .join('');
  }

  _patchMediaGrid(provider) {
    const grid = this.els.sidebarBody.querySelector(`[data-media-grid="${provider}"]`);
    if (!grid) return;
    const rows = provider === 'unsplash' ? this.mediaState.unsplashResults : this.mediaState.pexelsResults;
    grid.innerHTML = this._renderMediaPhotoCards(rows);
  }

  _renderMediaPanel() {
    const sub = store.ui.mediaSubTab || 'unsplash';
    let body = '';

    if (sub === 'unsplash') {
      body = `
        <div class="media-search-box">
          <div class="search-row">
            <input type="search" data-media-query="unsplash" value="${escapeHtml(this.mediaState.unsplashQuery)}" placeholder="Search Unsplash (architecture, workspace...)" />
            <button type="button" class="mini-btn accent" data-media-search="unsplash">Go</button>
          </div>
          <input type="password" data-api-key="unsplash" value="${escapeHtml(store.ui.apiKeys.unsplash)}" placeholder="Optional Unsplash Access Key (live API)" />
          ${this.mediaState.unsplashStatus ? `<div class="sidebar-status">${escapeHtml(this.mediaState.unsplashStatus)}</div>` : ''}
        </div>
        <div class="media-grid" data-media-grid="unsplash">
          ${this._renderMediaPhotoCards(this.mediaState.unsplashResults)}
        </div>
      `;
    } else if (sub === 'pexels') {
      body = `
        <div class="media-search-box">
          <div class="search-row">
            <input type="search" data-media-query="pexels" value="${escapeHtml(this.mediaState.pexelsQuery)}" placeholder="Search Pexels (product, concrete, studio...)" />
            <button type="button" class="mini-btn accent" data-media-search="pexels">Go</button>
          </div>
          <input type="password" data-api-key="pexels" value="${escapeHtml(store.ui.apiKeys.pexels)}" placeholder="Optional Pexels API Key (live API)" />
          ${this.mediaState.pexelsStatus ? `<div class="sidebar-status">${escapeHtml(this.mediaState.pexelsStatus)}</div>` : ''}
        </div>
        <div class="media-grid" data-media-grid="pexels">
          ${this._renderMediaPhotoCards(this.mediaState.pexelsResults)}
        </div>
      `;
    } else {
      const m = this.mediaState.magnific;
      const src = this._getSelectedImageSource();
      body = `
        <div class="magnific-panel">
          <div class="panel-subheader">Target Layer: ${escapeHtml(src.label)}</div>
          <div class="magnific-preview-box">
            <img src="${escapeHtml(m.resultUrl || src.url)}" alt="Magnific target preview" />
            <span class="magnific-badge">${m.resultUrl ? `Enhanced ${m.scale}x` : 'Source Frame'}</span>
          </div>

          <div class="insp-field">
            <span>Upscale Factor</span>
            <div class="segmented-3">
              ${[2, 4, 8]
                .map((sc) => `<button type="button" class="${m.scale === sc ? 'is-active' : ''}" data-mag-scale="${sc}">${sc}x</button>`)
                .join('')}
            </div>
          </div>

          <label class="insp-field">
            <span>Optimization Preset</span>
            <select data-mag-preset>
              ${MAGNIFIC_PRESETS.map((p) => `<option value="${p.id}" ${m.preset === p.id ? 'selected' : ''}>${escapeHtml(p.label)}</option>`).join('')}
            </select>
          </label>

          <label class="insp-field">
            <span>Creativity <strong data-mag-val="creativity">${m.creativity}</strong></span>
            <input type="range" min="-10" max="10" step="1" data-mag-slider="creativity" value="${m.creativity}" />
          </label>

          <label class="insp-field">
            <span>HDR / Micro-Detail <strong data-mag-val="hdr">${m.hdr}</strong></span>
            <input type="range" min="-10" max="10" step="1" data-mag-slider="hdr" value="${m.hdr}" />
          </label>

          <label class="insp-field">
            <span>Resemblance <strong data-mag-val="resemblance">${m.resemblance}</strong></span>
            <input type="range" min="-10" max="10" step="1" data-mag-slider="resemblance" value="${m.resemblance}" />
          </label>

          <label class="insp-field">
            <span>Magnific / Freepik API Key (optional)</span>
            <input type="password" data-api-key="magnific" value="${escapeHtml(store.ui.apiKeys.magnific)}" placeholder="Uses local Canvas upscaler if blank" />
          </label>

          <div class="magnific-actions">
            <button type="button" class="mini-btn accent" data-mag-run ${m.busy ? 'disabled' : ''}>${m.busy ? 'Processing...' : `Enhance ${m.scale}x Preview`}</button>
            ${m.resultUrl ? `<button type="button" class="mini-btn" data-mag-apply>Apply to Canvas</button>` : ''}
            <a class="mini-btn" href="https://magnific.ai/" target="_blank" rel="noopener noreferrer">Open Magnific ↗</a>
          </div>
          ${m.note ? `<div class="sidebar-status">${escapeHtml(m.note)}</div>` : ''}
        </div>
      `;
    }

    return `
      <div class="panel-header"><span>Media &amp; Upscale</span></div>
      <div class="subtab-bar">
        <button type="button" class="${sub === 'unsplash' ? 'is-active' : ''}" data-media-subtab="unsplash">Unsplash</button>
        <button type="button" class="${sub === 'pexels' ? 'is-active' : ''}" data-media-subtab="pexels">Pexels</button>
        <button type="button" class="${sub === 'magnific' ? 'is-active' : ''}" data-media-subtab="magnific">Magnific</button>
      </div>
      <div class="sidebar-scroll">${body}</div>
    `;
  }

  _renderFontRows(which) {
    if (which === 'googleQuery') {
      const q = this.fontState.googleQuery.toLowerCase();
      const cat = this.fontState.googleCategory;
      const list = GOOGLE_FONTS_CATALOG.filter(
        (f) => (cat === 'All' || f.category === cat) && (!q || f.family.toLowerCase().includes(q) || f.category.toLowerCase().includes(q))
      );
      return list
        .map(
          (f) => `
          <div class="font-card">
            <div class="font-card-head">
              <strong>${escapeHtml(f.family)}</strong>
              <span>${escapeHtml(f.category)}</span>
            </div>
            <div class="font-specimen" style="font-family:'${escapeHtml(f.family)}', sans-serif">${escapeHtml(f.sample)}</div>
            <div class="font-card-actions">
              <button type="button" class="mini-btn accent" data-apply-font="layer" data-font-family="${escapeHtml(f.family)}">Apply Layer</button>
              <button type="button" class="mini-btn" data-apply-font="heading" data-font-family="${escapeHtml(f.family)}">Heading</button>
              <button type="button" class="mini-btn" data-apply-font="body" data-font-family="${escapeHtml(f.family)}">Body</button>
            </div>
          </div>`
        )
        .join('');
    }
    if (which === 'fonteskQuery') {
      const q = this.fontState.fonteskQuery.toLowerCase();
      const list = FONTESK_CATALOG.filter(
        (f) => !q || f.family.toLowerCase().includes(q) || f.category.toLowerCase().includes(q) || f.foundry.toLowerCase().includes(q)
      );
      return list
        .map(
          (f) => `
          <div class="font-card">
            <div class="font-card-head">
              <strong>${escapeHtml(f.family)}</strong>
              <span>${escapeHtml(f.category)}</span>
            </div>
            <div class="font-specimen" style="font-family:'${escapeHtml(f.previewFont)}', sans-serif">${escapeHtml(f.sample)}</div>
            <div class="font-meta">${escapeHtml(f.foundry)} · ${escapeHtml(f.license)}</div>
            <div class="font-card-actions">
              <button type="button" class="mini-btn accent" data-apply-font="heading" data-font-family="${escapeHtml(f.previewFont)}">Use Pair</button>
              <a class="mini-btn" href="${escapeHtml(f.url)}" target="_blank" rel="noopener noreferrer">Fontesk ↗</a>
            </div>
          </div>`
        )
        .join('');
    }
    const q = this.fontState.fonts1001Query.toLowerCase();
    const list = FONTS_1001_CATALOG.filter(
      (f) => !q || f.family.toLowerCase().includes(q) || f.category.toLowerCase().includes(q)
    );
    return list
      .map(
        (f) => `
        <div class="font-card">
          <div class="font-card-head">
            <strong>${escapeHtml(f.family)}</strong>
            <span>${escapeHtml(f.category)}</span>
          </div>
          <div class="font-specimen" style="font-family:'${escapeHtml(f.previewFont)}', serif">${escapeHtml(f.sample)}</div>
          <div class="font-meta">${escapeHtml(f.author)} · ${escapeHtml(f.license)}</div>
          <div class="font-card-actions">
            <button type="button" class="mini-btn accent" data-apply-font="heading" data-font-family="${escapeHtml(f.previewFont)}">Use Pair</button>
            <a class="mini-btn" href="${escapeHtml(f.url)}" target="_blank" rel="noopener noreferrer">1001 Fonts ↗</a>
          </div>
        </div>`
      )
      .join('');
  }

  _patchFontList(which) {
    const container = this.els.sidebarBody.querySelector(`[data-font-list="${which}"]`);
    if (container) container.innerHTML = this._renderFontRows(which);
  }

  _renderFontsPanel() {
    const sub = store.ui.fontsSubTab || 'google';
    const customFonts = store.project.customFonts || [];
    let body = '';

    if (sub === 'google') {
      body = `
        <div class="media-search-box">
          <input type="search" data-font-search="googleQuery" value="${escapeHtml(this.fontState.googleQuery)}" placeholder="Search 39 Google Fonts..." />
          <div class="format-pills">
            ${['All', 'Sans', 'Serif', 'Display', 'Slab', 'Mono']
              .map((cat) => `<button type="button" class="pill-btn ${this.fontState.googleCategory === cat ? 'is-active' : ''}" data-gfont-cat="${cat}">${cat}</button>`)
              .join('')}
          </div>
        </div>
        <div class="font-list" data-font-list="googleQuery">${this._renderFontRows('googleQuery')}</div>
      `;
    } else if (sub === 'fontesk') {
      body = `
        <div class="media-search-box">
          <input type="search" data-font-search="fonteskQuery" value="${escapeHtml(this.fontState.fonteskQuery)}" placeholder="Search Fontesk open-license faces..." />
          <div class="upload-font-box">
            <input type="file" accept=".woff2,.woff,.ttf,.otf" data-font-file-input="fontesk" hidden />
            <button type="button" class="mini-btn accent" data-upload-font="fontesk">Upload .woff2 / .ttf → @font-face</button>
            <a class="mini-btn" href="https://fontesk.com/license/free-for-commercial-use/" target="_blank" rel="noopener noreferrer">Browse Fontesk ↗</a>
          </div>
        </div>
        ${this._renderCustomFontCards(customFonts)}
        <div class="font-list" data-font-list="fonteskQuery">${this._renderFontRows('fonteskQuery')}</div>
      `;
    } else {
      body = `
        <div class="media-search-box">
          <input type="search" data-font-search="fonts1001Query" value="${escapeHtml(this.fontState.fonts1001Query)}" placeholder="Search 1001 Fonts display & retro..." />
          <div class="upload-font-box">
            <input type="file" accept=".woff2,.woff,.ttf,.otf" data-font-file-input="1001fonts" hidden />
            <button type="button" class="mini-btn accent" data-upload-font="1001fonts">Import .ttf / .woff2 → @font-face</button>
            <a class="mini-btn" href="https://www.1001fonts.com/free-for-commercial-use-fonts.html" target="_blank" rel="noopener noreferrer">Browse 1001 Fonts ↗</a>
          </div>
        </div>
        ${this._renderCustomFontCards(customFonts)}
        <div class="font-list" data-font-list="fonts1001Query">${this._renderFontRows('fonts1001Query')}</div>
      `;
    }

    return `
      <div class="panel-header"><span>Typography</span></div>
      <div class="subtab-bar">
        <button type="button" class="${sub === 'google' ? 'is-active' : ''}" data-font-subtab="google">Google Fonts</button>
        <button type="button" class="${sub === 'fontesk' ? 'is-active' : ''}" data-font-subtab="fontesk">Fontesk</button>
        <button type="button" class="${sub === '1001fonts' ? 'is-active' : ''}" data-font-subtab="1001fonts">1001 Fonts</button>
      </div>
      <div class="sidebar-scroll">${body}</div>
    `;
  }

  _renderCustomFontCards(customFonts) {
    if (!customFonts.length) return '';
    return `
      <div class="custom-fonts-section">
        <div class="panel-subheader">Imported @font-face (${customFonts.length})</div>
        ${customFonts
          .map(
            (f) => `
            <div class="font-card is-custom">
              <div class="font-card-head">
                <strong>${escapeHtml(f.family)}</strong>
                <span>${escapeHtml(f.format)}</span>
              </div>
              <div class="font-specimen" style="font-family:'${escapeHtml(f.family)}', sans-serif">Aa Bb Cc 0123456789</div>
              <div class="font-card-actions">
                <button type="button" class="mini-btn accent" data-apply-font="layer" data-font-family="${escapeHtml(f.family)}">Layer</button>
                <button type="button" class="mini-btn" data-apply-font="heading" data-font-family="${escapeHtml(f.family)}">Heading</button>
                <button type="button" class="mini-btn" data-apply-font="body" data-font-family="${escapeHtml(f.family)}">Body</button>
              </div>
            </div>`
          )
          .join('')}
      </div>
    `;
  }

  renderSidebar() {
    const tab = store.ui.leftTab || 'layers';
    this.els.railButtons.forEach((b) => {
      const active = b.dataset.leftTab === tab;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });

    if (tab === 'layers') {
      this.els.sidebarBody.innerHTML = this._renderLayersPanel();
    } else if (tab === 'elements') {
      this.els.sidebarBody.innerHTML = this._renderElementsPanel();
    } else if (tab === 'media') {
      this.els.sidebarBody.innerHTML = this._renderMediaPanel();
    } else {
      this.els.sidebarBody.innerHTML = this._renderFontsPanel();
    }
  }

  renderCodeStudio() {
    const stack = store.project.stack;
    const files = compileProject(store.project);
    let activeFile = files.find((f) => f.path === store.ui.activeCodeFile) || files[0];
    if (activeFile) store.ui.activeCodeFile = activeFile.path;

    const categories = ['Frontend', 'Backend', 'Database', 'Deploy', 'Config'];
    const linesCount = activeFile ? activeFile.content.split('\n').length : 0;
    const byteCount = activeFile ? new TextEncoder().encode(activeFile.content).length : 0;
    const lineNumbers = Array.from({ length: linesCount }, (_, i) => i + 1).join('\n');

    const selectControl = (label, key, opts) => `
      <label class="stack-select">
        <span>${label}</span>
        <select data-stack-key="${key}">
          ${opts.map((o) => `<option value="${o.id}" ${stack[key] === o.id ? 'selected' : ''}>${escapeHtml(o.label)}</option>`).join('')}
        </select>
      </label>`;

    this.els.codeMount.innerHTML = `
      <div class="code-topbar">
        <div class="stack-selectors">
          ${selectControl('Frontend', 'frontend', STACK_OPTIONS.frontend)}
          ${selectControl('CSS Framework', 'css', STACK_OPTIONS.css)}
          ${selectControl('Backend', 'backend', STACK_OPTIONS.backend)}
          ${selectControl('Database', 'database', STACK_OPTIONS.database)}
        </div>
        <div class="code-topbar-actions">
          <button type="button" class="mini-btn" data-copy-code-file>Copy File</button>
          <button type="button" class="mini-btn" data-download-code-file>Download File</button>
          <button type="button" class="mini-btn accent" data-download-code-zip>Download Project ZIP (${files.length} files)</button>
        </div>
      </div>

      <div class="code-workspace">
        <aside class="code-explorer">
          <div class="panel-header"><span>Generated Files (${files.length})</span></div>
          <div class="code-file-tree">
            ${categories
              .map((cat) => {
                const group = files.filter((f) => f.category === cat);
                if (!group.length) return '';
                return `
                  <div class="file-group">
                    <div class="file-group-title">${cat}</div>
                    ${group
                      .map(
                        (f) => `
                        <button type="button" class="file-tree-item ${activeFile?.path === f.path ? 'is-active' : ''}" data-code-file="${escapeHtml(f.path)}">
                          <span class="file-ext-badge">${escapeHtml(f.lang.toUpperCase())}</span>
                          <span class="file-path-label">${escapeHtml(f.path)}</span>
                        </button>`
                      )
                      .join('')}
                  </div>`;
              })
              .join('')}
          </div>
        </aside>

        <section class="code-editor-pane">
          ${activeFile ? `
          <div class="code-file-bar">
            <span class="code-active-path">${escapeHtml(activeFile.path)}</span>
            <span class="code-file-meta">${linesCount} lines · ${(byteCount / 1024).toFixed(1)} KB · ${escapeHtml(activeFile.lang.toUpperCase())}</span>
          </div>
          <div class="code-editor-scroll">
            <pre class="code-gutter" aria-hidden="true">${lineNumbers}</pre>
            <pre class="code-content"><code>${highlightCode(activeFile.content, activeFile.lang)}</code></pre>
          </div>` : ''}
        </section>
      </div>
    `;
  }

  renderChrome() {
    // Theme
    this.els.root.dataset.theme = store.ui.theme;
    this.els.btnThemeToggle.textContent = store.ui.theme === 'dark' ? 'Light UI' : 'Dark UI';

    // Project name
    if (document.activeElement !== this.els.projectTitleInput) {
      this.els.projectTitleInput.value = store.project.projectName;
    }

    // Persona switcher & view visibility
    const persona = store.ui.persona;
    this.els.personaButtons.forEach((btn) => {
      const active = btn.dataset.persona === persona;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    Object.entries(this.els.views).forEach(([key, el]) => {
      el.hidden = key !== persona;
    });

    this.els.designControls.hidden = persona !== 'design';
    this.els.btnUndo.disabled = !store.canUndo();
    this.els.btnRedo.disabled = !store.canRedo();

    this.els.vpButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.viewport === store.ui.viewport);
    });
    this.els.zoomDisplay.textContent = `${Math.round(store.ui.zoom * 100)}%`;
    this.els.btnGridToggle.classList.toggle('is-active', Boolean(store.ui.showGrid));
  }

  renderToast() {
    const t = store.ui.toast;
    if (!t) return;
    this.els.toast.textContent = t.message;
    this.els.toast.dataset.tone = t.tone || 'info';
    this.els.toast.classList.add('is-visible');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this.els.toast.classList.remove('is-visible');
    }, 2400);
  }

  render(scope = 'all') {
    if (scope === 'toast') {
      this.renderToast();
      return;
    }

    this.renderChrome();

    if (scope === 'zoom') {
      this.canvas.applyTransform();
      this.canvas.drawRulers();
      return;
    }

    if (scope === 'theme') {
      this.canvas.drawRulers();
      return;
    }

    if (scope === 'sidebar') {
      this.renderSidebar();
      return;
    }

    if (scope === 'inspector') {
      this.inspector.render();
      return;
    }

    const persona = store.ui.persona;
    if (persona === 'design') {
      this.renderSidebar();
      this.canvas.render();
      this.inspector.render();
    } else if (persona === 'code') {
      this.renderCodeStudio();
    } else if (persona === 'data') {
      this.dataStudio.render();
    } else if (persona === 'deploy') {
      this.deployStudio.render();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.__refactorApp = new RefactorApp();
});
