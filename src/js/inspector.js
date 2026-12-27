/**
 * Right Studio Properties Inspector (Figma / Affinity style).
 * Contextual tabs: Design | Content | Bindings.
 * Falls back cleanly to Page & Design Tokens when no layer is selected.
 */

import { store } from './state.js';
import { escapeHtml } from './codegen.js';
import { GOOGLE_FONTS_CATALOG, loadGoogleFont } from './resources.js';

export class PropertiesInspector {
  constructor(mountEl) {
    this.mountEl = mountEl;
    this._bindDelegatedEvents();
  }

  _allFontChoices() {
    const custom = (store.project.customFonts || []).map((f) => ({
      family: f.family,
      label: `${f.family} (${f.source})`
    }));
    const google = GOOGLE_FONTS_CATALOG.map((f) => ({
      family: f.family,
      label: f.family
    }));
    return [{ family: '', label: 'Inherit Token Font' }, ...custom, ...google];
  }

  _bindDelegatedEvents() {
    this.mountEl.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-inspector-tab]');
      if (tabBtn) {
        store.setUI({ inspectorTab: tabBtn.dataset.inspectorTab }, 'inspector');
        return;
      }

      const jumpBtn = e.target.closest('[data-jump-media]');
      if (jumpBtn) {
        store.setUI(
          { leftTab: 'media', mediaSubTab: jumpBtn.dataset.jumpMedia },
          'sidebar'
        );
        return;
      }

      const jumpFonts = e.target.closest('[data-jump-fonts]');
      if (jumpFonts) {
        store.setUI({ leftTab: 'fonts', fontsSubTab: 'google' }, 'sidebar');
        return;
      }

      const jumpData = e.target.closest('[data-jump-data]');
      if (jumpData) {
        store.setUI({ persona: 'data' }, 'persona');
        return;
      }

      const addItemBtn = e.target.closest('[data-add-array]');
      if (addItemBtn) {
        const node = store.getSelectedNode();
        if (!node) return;
        const arrKey = addItemBtn.dataset.addArray;
        store.updateNode(node.id, (n) => {
          n.content[arrKey] = n.content[arrKey] || [];
          if (arrKey === 'items' && n.type === 'features') {
            n.content.items.push({
              tag: String(n.content.items.length + 1).padStart(2, '0'),
              title: 'New Feature',
              description: 'Concise capability summary.'
            });
          } else if (arrKey === 'items' && n.type === 'gallery') {
            n.content.items.push({
              imageSrc: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80',
              caption: 'New Plate',
              meta: '2026'
            });
          } else if (arrKey === 'fields') {
            n.content.fields.push({
              name: `field_${n.content.fields.length + 1}`,
              label: 'New Field',
              type: 'text',
              placeholder: 'Enter value...',
              required: false
            });
          }
        });
        return;
      }

      const removeItemBtn = e.target.closest('[data-remove-array]');
      if (removeItemBtn) {
        const node = store.getSelectedNode();
        if (!node) return;
        const [arrKey, idxStr] = removeItemBtn.dataset.removeArray.split(':');
        const idx = Number(idxStr);
        store.updateNode(node.id, (n) => {
          if (Array.isArray(n.content[arrKey]) && n.content[arrKey].length > 1) {
            n.content[arrKey].splice(idx, 1);
          }
        });
      }
    });

    const handleFieldChange = (e, recordHistory) => {
      const target = e.target;
      const node = store.getSelectedNode();

      // Page Design Tokens updates (when no node is selected)
      if (target.dataset.tokenKey) {
        const key = target.dataset.tokenKey;
        let val = target.type === 'number' || target.type === 'range' ? Number(target.value) : target.value;
        if (['headingFont', 'bodyFont', 'monoFont'].includes(key)) {
          loadGoogleFont(val);
        }
        store.mutate((p) => {
          p.tokens[key] = val;
        }, 'all', recordHistory);
        return;
      }

      if (target.dataset.projectName !== undefined) {
        store.mutate((p) => {
          p.projectName = target.value;
        }, 'all', recordHistory);
        return;
      }

      if (!node) return;

      // Node rename
      if (target.dataset.nodeName !== undefined) {
        store.updateNode(node.id, (n) => {
          n.name = target.value || n.type;
        }, recordHistory);
        return;
      }

      // Style property update
      if (target.dataset.styleKey) {
        const key = target.dataset.styleKey;
        const isNum = target.dataset.type === 'number';
        const val = isNum ? Number(target.value) : target.value;
        if (key === 'fontFamily' && val) loadGoogleFont(val);
        store.updateNode(node.id, (n) => {
          n.style[key] = val;
        }, recordHistory);
        return;
      }

      // Content property update
      if (target.dataset.contentKey) {
        const key = target.dataset.contentKey;
        let val = target.value;
        if (target.dataset.csv === 'true') {
          val = val.split(',').map((s) => s.trim()).filter(Boolean);
        }
        store.updateNode(node.id, (n) => {
          n.content[key] = val;
        }, recordHistory);
        return;
      }

      // Nested array item update (e.g. items.0.title)
      if (target.dataset.nestedPath) {
        const parts = target.dataset.nestedPath.split('.');
        const val = target.type === 'checkbox' ? target.checked : target.value;
        store.updateNode(node.id, (n) => {
          let cur = n.content;
          for (let i = 0; i < parts.length - 1; i++) {
            const k = /^\d+$/.test(parts[i]) ? Number(parts[i]) : parts[i];
            if (cur[k] === undefined) return;
            cur = cur[k];
          }
          cur[parts[parts.length - 1]] = val;
        }, recordHistory);
        return;
      }

      // Data binding updates
      if (target.dataset.bindKey) {
        const key = target.dataset.bindKey;
        const val = target.type === 'checkbox' ? target.checked : target.type === 'number' ? Number(target.value) : target.value;
        store.updateNode(node.id, (n) => {
          n.binding = n.binding || { enabled: false, table: '', mode: 'list', limit: 6, orderBy: 'created_at', fieldMap: {} };
          n.binding[key] = val;
          if (key === 'table' && val && !n.binding.enabled) {
            n.binding.enabled = true;
          }
        }, recordHistory);
        return;
      }

      if (target.dataset.bindMapKey) {
        const fieldKey = target.dataset.bindMapKey;
        const colName = target.value;
        store.updateNode(node.id, (n) => {
          n.binding.fieldMap = n.binding.fieldMap || {};
          n.binding.fieldMap[fieldKey] = colName;
        }, recordHistory);
      }
    };

    // Live updates on input without spamming undo history; commit snapshot on change
    this.mountEl.addEventListener('input', (e) => {
      if (e.target.type === 'color' || e.target.type === 'range') {
        handleFieldChange(e, false);
      }
    });
    this.mountEl.addEventListener('change', (e) => handleFieldChange(e, true));
  }

  _renderPageTokens() {
    const t = store.project.tokens || {};
    const fonts = this._allFontChoices().filter((f) => f.family);

    const fontOptions = (current) =>
      fonts
        .map((f) => `<option value="${escapeHtml(f.family)}" ${f.family === current ? 'selected' : ''}>${escapeHtml(f.label)}</option>`)
        .join('');

    return `
      <div class="insp-header">
        <span class="insp-title">Page &amp; Design Tokens</span>
        <span class="insp-tag">ROOT</span>
      </div>
      <div class="insp-scroll">
        <div class="insp-section">
          <div class="insp-section-title">Document</div>
          <label class="insp-field">
            <span>Project Name</span>
            <input type="text" data-project-name value="${escapeHtml(store.project.projectName)}" />
          </label>
          <label class="insp-field">
            <span>Page Title (&lt;title&gt;)</span>
            <input type="text" data-token-key="pageTitle" value="${escapeHtml(t.pageTitle || '')}" />
          </label>
          <label class="insp-field">
            <span>Meta Description</span>
            <textarea rows="2" data-token-key="metaDescription">${escapeHtml(t.metaDescription || '')}</textarea>
          </label>
        </div>

        <div class="insp-section">
          <div class="insp-section-title">Color Tokens</div>
          <div class="insp-grid-2">
            <label class="insp-field">
              <span>Canvas</span>
              <div class="color-row">
                <input type="color" data-token-key="canvasBg" value="${escapeHtml(t.canvasBg || '#ffffff')}" />
                <input type="text" data-token-key="canvasBg" value="${escapeHtml(t.canvasBg || '#ffffff')}" />
              </div>
            </label>
            <label class="insp-field">
              <span>Primary Ink</span>
              <div class="color-row">
                <input type="color" data-token-key="textColor" value="${escapeHtml(t.textColor || '#141414')}" />
                <input type="text" data-token-key="textColor" value="${escapeHtml(t.textColor || '#141414')}" />
              </div>
            </label>
            <label class="insp-field">
              <span>Muted Ink</span>
              <div class="color-row">
                <input type="color" data-token-key="mutedColor" value="${escapeHtml(t.mutedColor || '#5c5c58')}" />
                <input type="text" data-token-key="mutedColor" value="${escapeHtml(t.mutedColor || '#5c5c58')}" />
              </div>
            </label>
            <label class="insp-field">
              <span>Accent</span>
              <div class="color-row">
                <input type="color" data-token-key="accentColor" value="${escapeHtml(t.accentColor || '#141414')}" />
                <input type="text" data-token-key="accentColor" value="${escapeHtml(t.accentColor || '#141414')}" />
              </div>
            </label>
          </div>
        </div>

        <div class="insp-section">
          <div class="insp-section-title">
            <span>Typography Tokens</span>
            <button type="button" class="link-btn" data-jump-fonts>Browse Fonts</button>
          </div>
          <label class="insp-field">
            <span>Heading Font</span>
            <select data-token-key="headingFont">${fontOptions(t.headingFont || 'Inter')}</select>
          </label>
          <label class="insp-field">
            <span>Body Font</span>
            <select data-token-key="bodyFont">${fontOptions(t.bodyFont || 'Inter')}</select>
          </label>
          <label class="insp-field">
            <span>Monospace Font</span>
            <select data-token-key="monoFont">${fontOptions(t.monoFont || 'JetBrains Mono')}</select>
          </label>
        </div>

        <div class="insp-section">
          <div class="insp-section-title">Geometry</div>
          <div class="insp-grid-2">
            <label class="insp-field">
              <span>Container (px)</span>
              <input type="number" min="760" max="1440" step="20" data-token-key="containerWidth" value="${t.containerWidth || 1180}" />
            </label>
            <label class="insp-field">
              <span>Base Radius (px)</span>
              <input type="number" min="0" max="32" step="1" data-token-key="radius" value="${t.radius ?? 4}" />
            </label>
          </div>
        </div>
      </div>
    `;
  }

  _renderDesignTab(node) {
    const s = node.style || {};
    const fonts = this._allFontChoices();
    const bgHex = /^#[0-9a-f]{6}$/i.test(s.backgroundColor || '') ? s.backgroundColor : '#ffffff';
    const colorHex = /^#[0-9a-f]{6}$/i.test(s.color || '') ? s.color : '#141414';
    const borderHex = /^#[0-9a-f]{6}$/i.test(s.borderColor || '') ? s.borderColor : '#e5e5e5';

    return `
      <div class="insp-section">
        <div class="insp-section-title">Layer</div>
        <label class="insp-field">
          <span>Name</span>
          <input type="text" data-node-name value="${escapeHtml(node.name)}" />
        </label>
      </div>

      <div class="insp-section">
        <div class="insp-section-title">Layout &amp; Spacing</div>
        <div class="insp-grid-2">
          <label class="insp-field">
            <span>Display</span>
            <select data-style-key="display">
              ${['block', 'flex', 'grid'].map((d) => `<option value="${d}" ${s.display === d ? 'selected' : ''}>${d}</option>`).join('')}
            </select>
          </label>
          <label class="insp-field">
            <span>Gap (px)</span>
            <input type="number" min="0" max="120" data-style-key="gap" data-type="number" value="${s.gap ?? 20}" />
          </label>
          <label class="insp-field">
            <span>Direction</span>
            <select data-style-key="flexDirection">
              ${['column', 'row'].map((d) => `<option value="${d}" ${s.flexDirection === d ? 'selected' : ''}>${d}</option>`).join('')}
            </select>
          </label>
          <label class="insp-field">
            <span>Align</span>
            <select data-style-key="alignItems">
              ${['stretch', 'flex-start', 'center', 'flex-end'].map((a) => `<option value="${a}" ${s.alignItems === a ? 'selected' : ''}>${a}</option>`).join('')}
            </select>
          </label>
        </div>
        ${s.display === 'grid' ? `
        <label class="insp-field" style="margin-top:8px">
          <span>Grid Columns</span>
          <input type="text" data-style-key="gridTemplateColumns" value="${escapeHtml(s.gridTemplateColumns || 'repeat(3, minmax(0, 1fr))')}" />
        </label>` : ''}
        <div class="insp-grid-4" style="margin-top:8px">
          <label class="insp-field"><span>Pad T</span><input type="number" min="0" max="200" data-style-key="paddingTop" data-type="number" value="${s.paddingTop ?? 48}" /></label>
          <label class="insp-field"><span>Pad R</span><input type="number" min="0" max="200" data-style-key="paddingRight" data-type="number" value="${s.paddingRight ?? 48}" /></label>
          <label class="insp-field"><span>Pad B</span><input type="number" min="0" max="200" data-style-key="paddingBottom" data-type="number" value="${s.paddingBottom ?? 48}" /></label>
          <label class="insp-field"><span>Pad L</span><input type="number" min="0" max="200" data-style-key="paddingLeft" data-type="number" value="${s.paddingLeft ?? 48}" /></label>
        </div>
      </div>

      <div class="insp-section">
        <div class="insp-section-title">
          <span>Typography</span>
          <button type="button" class="link-btn" data-jump-fonts>Fonts</button>
        </div>
        <label class="insp-field">
          <span>Font Family</span>
          <select data-style-key="fontFamily">
            ${fonts.map((f) => `<option value="${escapeHtml(f.family)}" ${(s.fontFamily || '') === f.family ? 'selected' : ''}>${escapeHtml(f.label)}</option>`).join('')}
          </select>
        </label>
        <div class="insp-grid-3" style="margin-top:8px">
          <label class="insp-field">
            <span>Size</span>
            <input type="number" min="10" max="96" data-style-key="fontSize" data-type="number" value="${s.fontSize ?? 16}" />
          </label>
          <label class="insp-field">
            <span>Weight</span>
            <select data-style-key="fontWeight">
              ${['300', '400', '500', '600', '700'].map((w) => `<option value="${w}" ${String(s.fontWeight || '400') === w ? 'selected' : ''}>${w}</option>`).join('')}
            </select>
          </label>
          <label class="insp-field">
            <span>Line H.</span>
            <input type="number" min="0.9" max="2.4" step="0.05" data-style-key="lineHeight" data-type="number" value="${s.lineHeight ?? 1.5}" />
          </label>
        </div>
        <div class="insp-grid-2" style="margin-top:8px">
          <label class="insp-field">
            <span>Tracking (em)</span>
            <input type="number" min="-0.08" max="0.25" step="0.005" data-style-key="letterSpacing" data-type="number" value="${s.letterSpacing ?? 0}" />
          </label>
          <label class="insp-field">
            <span>Align</span>
            <select data-style-key="textAlign">
              ${['left', 'center', 'right'].map((a) => `<option value="${a}" ${(s.textAlign || 'left') === a ? 'selected' : ''}>${a}</option>`).join('')}
            </select>
          </label>
        </div>
        <label class="insp-field" style="margin-top:8px">
          <span>Text Color</span>
          <div class="color-row">
            <input type="color" data-style-key="color" value="${colorHex}" />
            <input type="text" data-style-key="color" value="${escapeHtml(s.color || '#141414')}" />
          </div>
        </label>
      </div>

      <div class="insp-section">
        <div class="insp-section-title">Fill &amp; Stroke</div>
        <label class="insp-field">
          <span>Background</span>
          <div class="color-row">
            <input type="color" data-style-key="backgroundColor" value="${bgHex}" />
            <input type="text" data-style-key="backgroundColor" value="${escapeHtml(s.backgroundColor || 'transparent')}" />
          </div>
        </label>
        <div class="insp-grid-3" style="margin-top:8px">
          <label class="insp-field">
            <span>Border (px)</span>
            <input type="number" min="0" max="12" data-style-key="borderWidth" data-type="number" value="${s.borderWidth ?? 0}" />
          </label>
          <label class="insp-field">
            <span>Radius (px)</span>
            <input type="number" min="0" max="64" data-style-key="borderRadius" data-type="number" value="${s.borderRadius ?? 0}" />
          </label>
          <label class="insp-field">
            <span>Opacity</span>
            <input type="number" min="0.1" max="1" step="0.05" data-style-key="opacity" data-type="number" value="${s.opacity ?? 1}" />
          </label>
        </div>
        <label class="insp-field" style="margin-top:8px">
          <span>Stroke Color</span>
          <div class="color-row">
            <input type="color" data-style-key="borderColor" value="${borderHex}" />
            <input type="text" data-style-key="borderColor" value="${escapeHtml(s.borderColor || '#e5e5e5')}" />
          </div>
        </label>
        <label class="insp-field" style="margin-top:8px">
          <span>Elevation / Shadow</span>
          <select data-style-key="boxShadow">
            <option value="none" ${s.boxShadow === 'none' ? 'selected' : ''}>None</option>
            <option value="0 1px 2px rgba(0,0,0,0.06)" ${s.boxShadow === '0 1px 2px rgba(0,0,0,0.06)' ? 'selected' : ''}>Subtle Hairline</option>
            <option value="0 8px 24px rgba(0,0,0,0.08)" ${s.boxShadow === '0 8px 24px rgba(0,0,0,0.08)' ? 'selected' : ''}>Soft Studio Card</option>
            <option value="0 18px 40px rgba(0,0,0,0.12)" ${s.boxShadow === '0 18px 40px rgba(0,0,0,0.12)' ? 'selected' : ''}>Floating Sheet</option>
          </select>
        </label>
      </div>
    `;
  }

  _renderContentTab(node) {
    const c = node.content || {};
    const s = node.style || {};
    const parts = [];

    const textInput = (label, key, multiline = false) => `
      <label class="insp-field">
        <span>${label}</span>
        ${multiline
          ? `<textarea rows="3" data-content-key="${key}">${escapeHtml(c[key] || '')}</textarea>`
          : `<input type="text" data-content-key="${key}" value="${escapeHtml(c[key] || '')}" />`}
      </label>`;

    const mediaTools = (srcKey, altKey) => `
      <div class="insp-section">
        <div class="insp-section-title">Image Media</div>
        ${textInput('Image URL', srcKey)}
        ${textInput('Alt Text', altKey)}
        <div class="insp-grid-2" style="margin-top:8px">
          <label class="insp-field">
            <span>Object Fit</span>
            <select data-style-key="objectFit">
              ${['cover', 'contain', 'fill'].map((v) => `<option value="${v}" ${(s.objectFit || 'cover') === v ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </label>
          <label class="insp-field">
            <span>Aspect Ratio</span>
            <select data-style-key="aspectRatio">
              ${['16 / 9', '16 / 10', '4 / 3', '1 / 1', '3 / 4'].map((v) => `<option value="${v}" ${(s.aspectRatio || '16 / 10') === v ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </label>
        </div>
        <div class="insp-media-jumps">
          <button type="button" class="mini-btn" data-jump-media="unsplash">Unsplash</button>
          <button type="button" class="mini-btn" data-jump-media="pexels">Pexels</button>
          <button type="button" class="mini-btn accent" data-jump-media="magnific">Magnific Upscale</button>
        </div>
      </div>`;

    if (node.type === 'navbar') {
      parts.push(`<div class="insp-section"><div class="insp-section-title">Navigation</div>
        ${textInput('Brand Title', 'brand')}
        <label class="insp-field"><span>Links (comma separated)</span><input type="text" data-content-key="links" data-csv="true" value="${escapeHtml((c.links || []).join(', '))}" /></label>
        ${textInput('CTA Label', 'ctaLabel')}
        ${textInput('CTA Href', 'ctaHref')}
      </div>`);
    } else if (node.type === 'hero') {
      parts.push(`<div class="insp-section"><div class="insp-section-title">Hero Copy</div>
        ${textInput('Eyebrow', 'eyebrow')}
        ${textInput('Headline', 'title', true)}
        ${textInput('Subtitle', 'subtitle', true)}
        ${textInput('Primary CTA', 'primaryCta')}
        ${textInput('Secondary CTA', 'secondaryCta')}
      </div>`);
      parts.push(mediaTools('imageSrc', 'imageAlt'));
    } else if (node.type === 'split') {
      parts.push(`<div class="insp-section"><div class="insp-section-title">Split Content</div>
        ${textInput('Eyebrow', 'eyebrow')}
        ${textInput('Heading', 'title', true)}
        ${textInput('Body Copy', 'body', true)}
        ${textInput('CTA Label', 'ctaLabel')}
        <label class="insp-field">
          <span>Media Side</span>
          <select data-content-key="imagePosition">
            <option value="right" ${c.imagePosition !== 'left' ? 'selected' : ''}>Right</option>
            <option value="left" ${c.imagePosition === 'left' ? 'selected' : ''}>Left</option>
          </select>
        </label>
      </div>`);
      parts.push(mediaTools('imageSrc', 'imageAlt'));
    } else if (node.type === 'features') {
      parts.push(`<div class="insp-section"><div class="insp-section-title">Header</div>
        ${textInput('Eyebrow', 'eyebrow')}
        ${textInput('Title', 'title')}
        ${textInput('Subtitle', 'subtitle', true)}
      </div>`);
      parts.push(`<div class="insp-section">
        <div class="insp-section-title"><span>Feature Items (${(c.items || []).length})</span><button type="button" class="link-btn" data-add-array="items">+ Add</button></div>
        ${(c.items || [])
          .map(
            (item, idx) => `
            <div class="insp-subcard">
              <div class="insp-subcard-head"><span>Item ${idx + 1}</span><button type="button" class="icon-mini" data-remove-array="items:${idx}" title="Remove">✕</button></div>
              <input type="text" data-nested-path="items.${idx}.tag" value="${escapeHtml(item.tag || '')}" placeholder="Tag" />
              <input type="text" data-nested-path="items.${idx}.title" value="${escapeHtml(item.title || '')}" placeholder="Title" />
              <textarea rows="2" data-nested-path="items.${idx}.description">${escapeHtml(item.description || '')}</textarea>
            </div>`
          )
          .join('')}
      </div>`);
    } else if (node.type === 'gallery') {
      parts.push(`<div class="insp-section"><div class="insp-section-title">Gallery Header</div>
        ${textInput('Eyebrow', 'eyebrow')}
        ${textInput('Title', 'title')}
        ${textInput('Subtitle', 'subtitle', true)}
      </div>`);
      parts.push(`<div class="insp-section">
        <div class="insp-section-title"><span>Plates (${(c.items || []).length})</span><button type="button" class="link-btn" data-add-array="items">+ Add</button></div>
        ${(c.items || [])
          .map(
            (item, idx) => `
            <div class="insp-subcard">
              <div class="insp-subcard-head"><span>Plate ${idx + 1}</span><button type="button" class="icon-mini" data-remove-array="items:${idx}" title="Remove">✕</button></div>
              <input type="text" data-nested-path="items.${idx}.imageSrc" value="${escapeHtml(item.imageSrc || '')}" placeholder="Image URL" />
              <input type="text" data-nested-path="items.${idx}.caption" value="${escapeHtml(item.caption || '')}" placeholder="Caption" />
              <input type="text" data-nested-path="items.${idx}.meta" value="${escapeHtml(item.meta || '')}" placeholder="Year / Meta" />
            </div>`
          )
          .join('')}
      </div>`);
    } else if (node.type === 'pricing') {
      parts.push(`<div class="insp-section"><div class="insp-section-title">Pricing Header</div>
        ${textInput('Eyebrow', 'eyebrow')}
        ${textInput('Title', 'title')}
        ${textInput('Subtitle', 'subtitle', true)}
      </div>`);
      parts.push(`<div class="insp-section"><div class="insp-section-title">Plans</div>
        ${(c.plans || [])
          .map(
            (plan, idx) => `
            <div class="insp-subcard">
              <div class="insp-subcard-head"><span>${escapeHtml(plan.name)}</span>
                <label class="inline-check"><input type="checkbox" data-nested-path="plans.${idx}.featured" ${plan.featured ? 'checked' : ''} /> Featured</label>
              </div>
              <input type="text" data-nested-path="plans.${idx}.name" value="${escapeHtml(plan.name || '')}" placeholder="Plan Name" />
              <div class="insp-grid-2">
                <input type="text" data-nested-path="plans.${idx}.price" value="${escapeHtml(plan.price || '')}" placeholder="$29" />
                <input type="text" data-nested-path="plans.${idx}.period" value="${escapeHtml(plan.period || '')}" placeholder="/mo" />
              </div>
              <input type="text" data-nested-path="plans.${idx}.ctaLabel" value="${escapeHtml(plan.ctaLabel || '')}" placeholder="CTA Label" />
            </div>`
          )
          .join('')}
      </div>`);
    } else if (node.type === 'contact') {
      parts.push(`<div class="insp-section"><div class="insp-section-title">Contact Section</div>
        ${textInput('Eyebrow', 'eyebrow')}
        ${textInput('Title', 'title')}
        ${textInput('Subtitle', 'subtitle', true)}
        ${textInput('Submit Button', 'submitLabel')}
      </div>`);
      parts.push(`<div class="insp-section">
        <div class="insp-section-title"><span>Form Fields (${(c.fields || []).length})</span><button type="button" class="link-btn" data-add-array="fields">+ Field</button></div>
        ${(c.fields || [])
          .map(
            (f, idx) => `
            <div class="insp-subcard">
              <div class="insp-subcard-head"><span>${escapeHtml(f.name)}</span><button type="button" class="icon-mini" data-remove-array="fields:${idx}" title="Remove">✕</button></div>
              <div class="insp-grid-2">
                <input type="text" data-nested-path="fields.${idx}.name" value="${escapeHtml(f.name || '')}" placeholder="column_name" />
                <select data-nested-path="fields.${idx}.type">
                  ${['text', 'email', 'textarea', 'number'].map((tp) => `<option value="${tp}" ${f.type === tp ? 'selected' : ''}>${tp}</option>`).join('')}
                </select>
              </div>
              <input type="text" data-nested-path="fields.${idx}.label" value="${escapeHtml(f.label || '')}" placeholder="Label" />
            </div>`
          )
          .join('')}
      </div>`);
    } else if (node.type === 'footer') {
      parts.push(`<div class="insp-section"><div class="insp-section-title">Footer</div>
        ${textInput('Brand', 'brand')}
        ${textInput('Tagline', 'tagline', true)}
        ${textInput('Copyright', 'copyright')}
      </div>`);
    } else if (node.type === 'image') {
      parts.push(mediaTools('src', 'alt'));
      parts.push(`<div class="insp-section">${textInput('Caption', 'caption')}</div>`);
    } else if (node.type === 'heading') {
      parts.push(`<div class="insp-section"><div class="insp-section-title">Heading</div>
        ${textInput('Text', 'text', true)}
        <label class="insp-field"><span>HTML Tag</span>
          <select data-content-key="level">
            ${['h1', 'h2', 'h3', 'h4'].map((h) => `<option value="${h}" ${c.level === h ? 'selected' : ''}>${h.toUpperCase()}</option>`).join('')}
          </select>
        </label>
      </div>`);
    } else if (node.type === 'text' || node.type === 'badge') {
      parts.push(`<div class="insp-section"><div class="insp-section-title">Text Copy</div>${textInput('Text', 'text', node.type === 'text')}</div>`);
    } else if (node.type === 'button') {
      parts.push(`<div class="insp-section"><div class="insp-section-title">Button</div>
        ${textInput('Label', 'label')}
        ${textInput('Href', 'href')}
        <label class="insp-field"><span>Style</span>
          <select data-content-key="variant">
            <option value="solid" ${c.variant !== 'outline' ? 'selected' : ''}>Solid Primary</option>
            <option value="outline" ${c.variant === 'outline' ? 'selected' : ''}>Outline Secondary</option>
          </select>
        </label>
      </div>`);
    } else if (node.type === 'card') {
      parts.push(`<div class="insp-section"><div class="insp-section-title">Card</div>
        ${textInput('Eyebrow', 'eyebrow')}
        ${textInput('Title', 'title')}
        ${textInput('Body', 'body', true)}
        ${textInput('CTA Label', 'ctaLabel')}
        ${textInput('CTA Href', 'ctaHref')}
      </div>`);
    } else {
      parts.push(`<div class="insp-section"><p class="insp-hint">Horizontal divider rule. Adjust border color and padding in the Design tab.</p></div>`);
    }

    return parts.join('');
  }

  _renderBindingsTab(node) {
    const tables = store.project.schema || [];
    const b = node.binding || { enabled: false, table: '', mode: 'list', limit: 6, orderBy: 'created_at', fieldMap: {} };
    const activeTable = tables.find((t) => t.name === b.table);
    const cols = activeTable ? activeTable.columns : [];
    const slots = node.type === 'contact'
      ? (node.content.fields || []).map((f) => f.name)
      : node.type === 'gallery'
      ? ['caption', 'imageSrc', 'meta']
      : node.type === 'pricing'
      ? ['name', 'price', 'description']
      : ['title', 'description'];

    return `
      <div class="insp-section">
        <div class="insp-section-title">
          <span>Database Binding</span>
          <button type="button" class="link-btn" data-jump-data>Edit Schema →</button>
        </div>
        <label class="insp-toggle-row">
          <input type="checkbox" data-bind-key="enabled" ${b.enabled ? 'checked' : ''} />
          <span>Bind this element to a schema table</span>
        </label>
        <label class="insp-field" style="margin-top:10px">
          <span>Target Table</span>
          <select data-bind-key="table">
            <option value="">— Select table —</option>
            ${tables.map((t) => `<option value="${escapeHtml(t.name)}" ${b.table === t.name ? 'selected' : ''}>${escapeHtml(t.name)} (${t.columns.length} cols)</option>`).join('')}
          </select>
        </label>
        <div class="insp-grid-2" style="margin-top:8px">
          <label class="insp-field">
            <span>Operation Mode</span>
            <select data-bind-key="mode">
              <option value="list" ${b.mode === 'list' ? 'selected' : ''}>Read List (GET)</option>
              <option value="single" ${b.mode === 'single' ? 'selected' : ''}>Single Record</option>
              <option value="create" ${b.mode === 'create' ? 'selected' : ''}>Create Form (POST)</option>
              <option value="auth" ${b.mode === 'auth' ? 'selected' : ''}>Auth / Profile</option>
            </select>
          </label>
          <label class="insp-field">
            <span>Row Limit</span>
            <input type="number" min="1" max="100" data-bind-key="limit" value="${b.limit || 6}" />
          </label>
        </div>
      </div>

      ${activeTable ? `
      <div class="insp-section">
        <div class="insp-section-title">Column Mapping (${escapeHtml(activeTable.name)})</div>
        ${slots
          .map(
            (slot) => `
            <label class="insp-field">
              <span>${escapeHtml(slot)}</span>
              <select data-bind-map-key="${escapeHtml(slot)}">
                <option value="">— Unmapped —</option>
                ${cols.map((col) => `<option value="${escapeHtml(col.name)}" ${(b.fieldMap || {})[slot] === col.name ? 'selected' : ''}>${escapeHtml(col.name)} (${escapeHtml(col.type)})</option>`).join('')}
              </select>
            </label>`
          )
          .join('')}
      </div>` : ''}

      <div class="insp-section">
        <div class="insp-section-title">Generated Integration</div>
        <p class="insp-hint">
          Active stack: <strong>${escapeHtml(store.project.stack.backend)}</strong> backend +
          <strong>${escapeHtml(store.project.stack.database)}</strong> database.
          ${b.enabled && b.table
            ? `Codegen emits live <code>${b.mode === 'create' ? 'POST' : 'GET'} /api/${escapeHtml(b.table)}</code> &amp; SDK bindings for this node.`
            : 'Enable binding and pick a table to wire generated CRUD &amp; SDK queries automatically.'}
        </p>
      </div>
    `;
  }

  render() {
    const node = store.getSelectedNode();
    if (!node) {
      this.mountEl.innerHTML = this._renderPageTokens();
      return;
    }

    const tab = store.ui.inspectorTab || 'design';
    const bodyHtml =
      tab === 'content'
        ? this._renderContentTab(node)
        : tab === 'bindings'
        ? this._renderBindingsTab(node)
        : this._renderDesignTab(node);

    this.mountEl.innerHTML = `
      <div class="insp-header">
        <span class="insp-title">${escapeHtml(node.name)}</span>
        <span class="insp-tag">${escapeHtml(node.type.toUpperCase())}</span>
      </div>
      <div class="insp-tabs" role="tablist">
        <button type="button" role="tab" aria-selected="${tab === 'design'}" class="${tab === 'design' ? 'is-active' : ''}" data-inspector-tab="design">Design</button>
        <button type="button" role="tab" aria-selected="${tab === 'content'}" class="${tab === 'content' ? 'is-active' : ''}" data-inspector-tab="content">Content</button>
        <button type="button" role="tab" aria-selected="${tab === 'bindings'}" class="${tab === 'bindings' ? 'is-active' : ''}" data-inspector-tab="bindings">Bindings</button>
      </div>
      <div class="insp-scroll">${bodyHtml}</div>
    `;
  }
}
