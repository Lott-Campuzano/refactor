/**
 * Design Canvas Engine for Refactor.
 * Features:
 * - Infinite zoomable & pannable pasteboard (wheel/ctrl+wheel zoom, Space+drag / middle-drag pan)
 * - Crisp HiDPI horizontal & vertical pixel rulers synced to pan + zoom
 * - Toggleable 12-column responsive layout grid overlay
 * - Live Figma-style #0d99ff selection bounding box with real pixel dimensions & action bar
 * - Drag-to-reorder nodes with visual insertion guide
 * - Double-click inline text editing directly on the artboard
 */

import { store } from './state.js';
import { escapeHtml } from './codegen.js';
import { FALLBACK_SVG_IMAGE } from './resources.js';

export const VIEWPORT_WIDTHS = {
  desktop: 1440,
  tablet: 768,
  mobile: 390
};

export class DesignCanvas {
  constructor(mountEl) {
    this.mountEl = mountEl;
    this.spaceDown = false;
    this.isPanning = false;
    this.panStart = { x: 0, y: 0, originX: 0, originY: 0 };
    this.dragNodeId = null;
    this.resizeObserver = null;

    this._buildDom();
    this._bindEvents();
  }

  _buildDom() {
    this.mountEl.innerHTML = `
      <div class="canvas-rulers-corner" aria-hidden="true">px</div>
      <canvas class="canvas-ruler-h" aria-hidden="true"></canvas>
      <canvas class="canvas-ruler-v" aria-hidden="true"></canvas>
      <div class="canvas-viewport" tabindex="0" aria-label="Design Canvas Workspace">
        <div class="canvas-stage">
          <div class="artboard-label-bar">
            <span class="artboard-label-name"></span>
            <span class="artboard-label-dims"></span>
          </div>
          <div class="artboard-frame" data-artboard>
            <div class="artboard-grid-overlay" aria-hidden="true">
              ${Array.from({ length: 12 }, () => '<div class="artboard-grid-col"></div>').join('')}
            </div>
            <div class="artboard-content"></div>
            <div class="selection-overlay" hidden>
              <div class="selection-badge">
                <span class="selection-name"></span>
                <span class="selection-dims"></span>
                <span class="selection-bind-tag" hidden></span>
              </div>
              <div class="selection-actions" role="toolbar" aria-label="Selected layer actions">
                <button type="button" data-act="up" title="Move Up">↑</button>
                <button type="button" data-act="down" title="Move Down">↓</button>
                <button type="button" data-act="duplicate" title="Duplicate (Ctrl+D)">⧉</button>
                <button type="button" data-act="lock" title="Toggle Lock">🔒</button>
                <button type="button" data-act="delete" title="Delete (Del)" class="danger">✕</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.rulerH = this.mountEl.querySelector('.canvas-ruler-h');
    this.rulerV = this.mountEl.querySelector('.canvas-ruler-v');
    this.viewportEl = this.mountEl.querySelector('.canvas-viewport');
    this.stageEl = this.mountEl.querySelector('.canvas-stage');
    this.artboardEl = this.mountEl.querySelector('.artboard-frame');
    this.artboardNameEl = this.mountEl.querySelector('.artboard-label-name');
    this.artboardDimsEl = this.mountEl.querySelector('.artboard-label-dims');
    this.gridEl = this.mountEl.querySelector('.artboard-grid-overlay');
    this.contentEl = this.mountEl.querySelector('.artboard-content');
    this.selectionOverlay = this.mountEl.querySelector('.selection-overlay');
    this.selNameEl = this.mountEl.querySelector('.selection-name');
    this.selDimsEl = this.mountEl.querySelector('.selection-dims');
    this.selBindEl = this.mountEl.querySelector('.selection-bind-tag');

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.drawRulers();
        this.updateSelectionBox();
      });
      this.resizeObserver.observe(this.viewportEl);
    }
  }

  _bindEvents() {
    // Selection & Pasteboard click
    this.viewportEl.addEventListener('mousedown', (e) => {
      if (e.button === 1 || (e.button === 0 && this.spaceDown)) {
        e.preventDefault();
        this.isPanning = true;
        this.viewportEl.classList.add('is-panning');
        this.panStart = {
          x: e.clientX,
          y: e.clientY,
          originX: store.ui.panX,
          originY: store.ui.panY
        };
        return;
      }

      if (e.target.closest('.selection-actions')) return;
      const nodeEl = e.target.closest('[data-node-id]');
      if (nodeEl) {
        const id = nodeEl.dataset.nodeId;
        if (store.ui.selectedId !== id) {
          store.selectNode(id);
        }
      } else if (!e.target.closest('.artboard-frame')) {
        store.selectNode(null);
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isPanning) return;
      const dx = e.clientX - this.panStart.x;
      const dy = e.clientY - this.panStart.y;
      store.ui.panX = Math.round(this.panStart.originX + dx);
      store.ui.panY = Math.round(this.panStart.originY + dy);
      this.applyTransform();
      this.drawRulers();
    });

    window.addEventListener('mouseup', () => {
      if (this.isPanning) {
        this.isPanning = false;
        this.viewportEl.classList.remove('is-panning');
      }
    });

    // Wheel zoom (Ctrl/Cmd + Wheel) & scroll pan
    this.viewportEl.addEventListener(
      'wheel',
      (e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          const factor = e.deltaY < 0 ? 1.08 : 0.92;
          const nextZoom = Math.min(2, Math.max(0.25, Number((store.ui.zoom * factor).toFixed(2))));
          store.setUI({ zoom: nextZoom }, 'zoom');
        } else {
          e.preventDefault();
          store.ui.panX = Math.round(store.ui.panX - e.deltaX);
          store.ui.panY = Math.round(store.ui.panY - e.deltaY);
          this.applyTransform();
          this.drawRulers();
        }
      },
      { passive: false }
    );

    // Spacebar pan modifier
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && !this._isEditableTarget(e.target) && store.ui.persona === 'design') {
        this.spaceDown = true;
        this.viewportEl.classList.add('space-pan');
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') {
        this.spaceDown = false;
        this.viewportEl.classList.remove('space-pan');
      }
    });

    // Selection overlay quick action bar
    this.selectionOverlay.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn || !store.ui.selectedId) return;
      e.stopPropagation();
      const act = btn.dataset.act;
      if (act === 'up') store.moveNodeStep(store.ui.selectedId, -1);
      if (act === 'down') store.moveNodeStep(store.ui.selectedId, 1);
      if (act === 'duplicate') store.duplicateNode(store.ui.selectedId);
      if (act === 'lock') {
        store.updateNode(store.ui.selectedId, (n) => {
          n.locked = !n.locked;
        });
      }
      if (act === 'delete') store.deleteNode(store.ui.selectedId);
    });

    // Double-click inline text editing on artboard
    this.contentEl.addEventListener('dblclick', (e) => {
      const editEl = e.target.closest('[data-edit-path]');
      const nodeEl = e.target.closest('[data-node-id]');
      if (!editEl || !nodeEl) return;
      const nodeId = nodeEl.dataset.nodeId;
      const node = store.getSelectedNode();
      if (!node || node.id !== nodeId || node.locked) return;

      e.stopPropagation();
      editEl.contentEditable = 'true';
      editEl.classList.add('is-inline-editing');
      editEl.focus();

      const range = document.createRange();
      range.selectNodeContents(editEl);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);

      const commit = () => {
        editEl.contentEditable = 'false';
        editEl.classList.remove('is-inline-editing');
        const nextText = editEl.textContent.trim();
        const path = editEl.dataset.editPath;
        store.updateNode(nodeId, (target) => {
          this._setByPath(target.content, path, nextText);
        });
      };

      const onKey = (ev) => {
        if (ev.key === 'Escape') {
          ev.preventDefault();
          editEl.removeEventListener('blur', commit);
          editEl.contentEditable = 'false';
          editEl.classList.remove('is-inline-editing');
          this.render();
        } else if (ev.key === 'Enter' && !ev.shiftKey) {
          ev.preventDefault();
          editEl.blur();
        }
      };

      editEl.addEventListener('keydown', onKey, { once: false });
      editEl.addEventListener(
        'blur',
        () => {
          editEl.removeEventListener('keydown', onKey);
          commit();
        },
        { once: true }
      );
    });

    // Drag-to-reorder nodes directly on artboard
    this.contentEl.addEventListener('dragstart', (e) => {
      const nodeEl = e.target.closest('[data-node-id]');
      if (!nodeEl || e.target.isContentEditable) {
        e.preventDefault();
        return;
      }
      this.dragNodeId = nodeEl.dataset.nodeId;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', this.dragNodeId);
      nodeEl.classList.add('is-dragging');
    });

    this.contentEl.addEventListener('dragover', (e) => {
      if (!this.dragNodeId) return;
      const targetEl = e.target.closest('[data-node-id]');
      if (!targetEl || targetEl.dataset.nodeId === this.dragNodeId) return;
      e.preventDefault();
      this._clearDropIndicators();
      const rect = targetEl.getBoundingClientRect();
      const after = e.clientY > rect.top + rect.height / 2;
      targetEl.classList.add(after ? 'drop-after' : 'drop-before');
    });

    this.contentEl.addEventListener('drop', (e) => {
      if (!this.dragNodeId) return;
      const targetEl = e.target.closest('[data-node-id]');
      if (!targetEl) return;
      e.preventDefault();
      const targetId = targetEl.dataset.nodeId;
      const pos = targetEl.classList.contains('drop-after') ? 'after' : 'before';
      const dragged = this.dragNodeId;
      this.dragNodeId = null;
      this._clearDropIndicators();
      store.reorderNodes(dragged, targetId, pos);
    });

    this.contentEl.addEventListener('dragend', () => {
      this.dragNodeId = null;
      this._clearDropIndicators();
      this.contentEl.querySelectorAll('.is-dragging').forEach((el) => el.classList.remove('is-dragging'));
    });
  }

  _clearDropIndicators() {
    this.contentEl.querySelectorAll('.drop-before, .drop-after').forEach((el) => {
      el.classList.remove('drop-before', 'drop-after');
    });
  }

  _isEditableTarget(el) {
    if (!el) return false;
    return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName);
  }

  _setByPath(obj, path, value) {
    const parts = path.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = /^\d+$/.test(parts[i]) ? Number(parts[i]) : parts[i];
      if (cur[k] === undefined) return;
      cur = cur[k];
    }
    const last = /^\d+$/.test(parts[parts.length - 1]) ? Number(parts[parts.length - 1]) : parts[parts.length - 1];
    cur[last] = value;
  }

  fitToViewport() {
    const vw = this.viewportEl.clientWidth || 960;
    const width = VIEWPORT_WIDTHS[store.ui.viewport] || 1440;
    const ideal = Math.min(1, Math.max(0.35, Number(((vw - 96) / width).toFixed(2))));
    store.ui.zoom = ideal;
    store.ui.panX = 0;
    store.ui.panY = 0;
    this.applyTransform();
    this.drawRulers();
    store.emit('zoom');
  }

  applyTransform() {
    const width = VIEWPORT_WIDTHS[store.ui.viewport] || 1440;
    const zoom = store.ui.zoom;
    const vw = this.viewportEl.clientWidth || 900;
    const centeredX = Math.max(32, Math.round((vw - width * zoom) / 2));
    const tx = centeredX + store.ui.panX;
    const ty = 44 + store.ui.panY;

    this.artboardEl.style.width = `${width}px`;
    this.stageEl.style.transform = `translate(${tx}px, ${ty}px) scale(${zoom})`;
    this.stageEl.style.transformOrigin = '0 0';

    const vpLabel = store.ui.viewport.charAt(0).toUpperCase() + store.ui.viewport.slice(1);
    this.artboardNameEl.textContent = `${store.project.projectName} — ${vpLabel}`;
    const h = Math.round(this.artboardEl.offsetHeight || 900);
    this.artboardDimsEl.textContent = `${width} × ${h}px`;
    this.gridEl.classList.toggle('is-visible', Boolean(store.ui.showGrid));
  }

  drawRulers() {
    const dpr = window.devicePixelRatio || 1;
    const zoom = store.ui.zoom;
    const width = VIEWPORT_WIDTHS[store.ui.viewport] || 1440;
    const vw = this.viewportEl.clientWidth || 900;
    const vh = this.viewportEl.clientHeight || 600;
    const originX = Math.max(32, Math.round((vw - width * zoom) / 2)) + store.ui.panX;
    const originY = 44 + store.ui.panY;

    const styles = getComputedStyle(document.documentElement);
    const bg = styles.getPropertyValue('--studio-ruler-bg').trim() || '#242424';
    const tick = styles.getPropertyValue('--studio-ruler-tick').trim() || '#555555';
    const text = styles.getPropertyValue('--studio-ruler-text').trim() || '#8a8a8a';

    // Choose readable step based on zoom
    const majorStep = zoom < 0.5 ? 200 : zoom < 0.9 ? 100 : 50;
    const minorStep = majorStep / 5;

    // Horizontal ruler
    this.rulerH.width = Math.max(1, Math.floor(vw * dpr));
    this.rulerH.height = Math.floor(24 * dpr);
    const ctxH = this.rulerH.getContext('2d');
    ctxH.scale(dpr, dpr);
    ctxH.fillStyle = bg;
    ctxH.fillRect(0, 0, vw, 24);
    ctxH.strokeStyle = tick;
    ctxH.fillStyle = text;
    ctxH.font = '10px "JetBrains Mono", monospace';
    ctxH.textBaseline = 'top';

    const startPxH = Math.floor(-originX / zoom / minorStep) * minorStep;
    const endPxH = Math.ceil((vw - originX) / zoom / minorStep) * minorStep;
    ctxH.beginPath();
    for (let px = startPxH; px <= endPxH; px += minorStep) {
      const x = Math.round(originX + px * zoom) + 0.5;
      const isMajor = px % majorStep === 0;
      ctxH.moveTo(x, isMajor ? 8 : 16);
      ctxH.lineTo(x, 24);
      if (isMajor) {
        ctxH.fillText(String(px), x + 3, 2);
      }
    }
    ctxH.stroke();

    // Vertical ruler
    this.rulerV.width = Math.floor(24 * dpr);
    this.rulerV.height = Math.max(1, Math.floor(vh * dpr));
    const ctxV = this.rulerV.getContext('2d');
    ctxV.scale(dpr, dpr);
    ctxV.fillStyle = bg;
    ctxV.fillRect(0, 0, 24, vh);
    ctxV.strokeStyle = tick;
    ctxV.fillStyle = text;
    ctxV.font = '10px "JetBrains Mono", monospace';

    const startPxV = Math.floor(-originY / zoom / minorStep) * minorStep;
    const endPxV = Math.ceil((vh - originY) / zoom / minorStep) * minorStep;
    ctxV.beginPath();
    for (let px = startPxV; px <= endPxV; px += minorStep) {
      const y = Math.round(originY + px * zoom) + 0.5;
      const isMajor = px % majorStep === 0;
      ctxV.moveTo(isMajor ? 8 : 16, y);
      ctxV.lineTo(24, y);
      if (isMajor) {
        ctxV.save();
        ctxV.translate(3, y + 3);
        ctxV.rotate(Math.PI / 2);
        ctxV.fillText(String(px), 0, -9);
        ctxV.restore();
      }
    }
    ctxV.stroke();
  }

  _nodeStyleCss(node) {
    const s = node.style || {};
    const rules = [
      `padding:${s.paddingTop ?? 48}px ${s.paddingRight ?? 40}px ${s.paddingBottom ?? 48}px ${s.paddingLeft ?? 40}px`,
      `background-color:${s.backgroundColor || 'transparent'}`,
      `color:${s.color || 'inherit'}`,
      `opacity:${s.opacity ?? 1}`,
      `text-align:${s.textAlign || 'left'}`
    ];
    if (s.fontFamily) rules.push(`font-family:'${s.fontFamily}', var(--art-body-font)`);
    if (s.borderWidth > 0) rules.push(`border:${s.borderWidth}px solid ${s.borderColor || '#e5e5e5'}`);
    if (s.borderRadius > 0) rules.push(`border-radius:${s.borderRadius}px`);
    if (s.boxShadow && s.boxShadow !== 'none') rules.push(`box-shadow:${s.boxShadow}`);
    return rules.join(';');
  }

  _renderNode(node) {
    if (!node.visible) return '';
    const c = node.content || {};
    const s = node.style || {};
    const isSelected = store.ui.selectedId === node.id;
    const isMobile = store.ui.viewport === 'mobile';
    const isTablet = store.ui.viewport === 'tablet';
    const gridCols3 = isMobile ? '1fr' : isTablet ? 'repeat(2, minmax(0, 1fr))' : (s.gridTemplateColumns || 'repeat(3, minmax(0, 1fr))');
    const gridCols2 = isMobile ? '1fr' : (s.gridTemplateColumns || 'repeat(2, minmax(0, 1fr))');
    const styleStr = this._nodeStyleCss(node);

    const childrenMarkup = (node.children || []).map((ch) => this._renderNode(ch)).join('');
    const childrenWrap = childrenMarkup ? `<div class="art-children">${childrenMarkup}</div>` : '';

    let inner = '';
    switch (node.type) {
      case 'navbar':
        inner = `
          <div class="art-container art-nav-inner">
            <span class="art-brand" data-edit-path="brand">${escapeHtml(c.brand || 'Brand')}</span>
            <div class="art-nav-links">
              ${(c.links || []).map((l, idx) => `<span data-edit-path="links.${idx}">${escapeHtml(l)}</span>`).join('')}
            </div>
            <span class="art-btn art-btn-primary" data-edit-path="ctaLabel">${escapeHtml(c.ctaLabel || 'Start')}</span>
          </div>`;
        break;

      case 'hero':
        inner = `
          <div class="art-container">
            ${c.eyebrow ? `<div class="art-eyebrow" data-edit-path="eyebrow">${escapeHtml(c.eyebrow)}</div>` : ''}
            <h1 class="art-h1" style="font-size:${isMobile ? Math.min(34, s.fontSize || 48) : (s.fontSize || 48)}px;line-height:${s.lineHeight || 1.08};letter-spacing:${s.letterSpacing || -0.025}em" data-edit-path="title">${escapeHtml(c.title || '')}</h1>
            <p class="art-lead" data-edit-path="subtitle">${escapeHtml(c.subtitle || '')}</p>
            <div class="art-actions">
              ${c.primaryCta ? `<span class="art-btn art-btn-primary" data-edit-path="primaryCta">${escapeHtml(c.primaryCta)}</span>` : ''}
              ${c.secondaryCta ? `<span class="art-btn art-btn-secondary" data-edit-path="secondaryCta">${escapeHtml(c.secondaryCta)}</span>` : ''}
            </div>
            ${c.imageSrc ? `<div class="art-hero-media"><img src="${escapeHtml(c.imageSrc)}" alt="${escapeHtml(c.imageAlt || '')}" style="object-fit:${s.objectFit || 'cover'};aspect-ratio:${s.aspectRatio || '16 / 9'}" /></div>` : ''}
            ${childrenWrap}
          </div>`;
        break;

      case 'features':
        inner = `
          <div class="art-container">
            ${c.eyebrow ? `<div class="art-eyebrow" data-edit-path="eyebrow">${escapeHtml(c.eyebrow)}</div>` : ''}
            <h2 class="art-h2" data-edit-path="title">${escapeHtml(c.title || '')}</h2>
            ${c.subtitle ? `<p class="art-lead" data-edit-path="subtitle">${escapeHtml(c.subtitle)}</p>` : ''}
            <div class="art-grid" style="grid-template-columns:${gridCols3};gap:${s.gap ?? 24}px">
              ${(c.items || [])
                .map(
                  (item, idx) => `
                  <article class="art-card">
                    <span class="art-eyebrow" data-edit-path="items.${idx}.tag">${escapeHtml(item.tag || '')}</span>
                    <h3 class="art-h3" data-edit-path="items.${idx}.title">${escapeHtml(item.title || '')}</h3>
                    <p class="art-muted" data-edit-path="items.${idx}.description">${escapeHtml(item.description || '')}</p>
                  </article>`
                )
                .join('')}
            </div>
            ${childrenWrap}
          </div>`;
        break;

      case 'split': {
        const textBlock = `
          <div>
            ${c.eyebrow ? `<div class="art-eyebrow" data-edit-path="eyebrow">${escapeHtml(c.eyebrow)}</div>` : ''}
            <h2 class="art-h2" data-edit-path="title">${escapeHtml(c.title || '')}</h2>
            <p class="art-lead" data-edit-path="body">${escapeHtml(c.body || '')}</p>
            ${c.ctaLabel ? `<span class="art-btn art-btn-primary" data-edit-path="ctaLabel">${escapeHtml(c.ctaLabel)}</span>` : ''}
          </div>`;
        const mediaBlock = `
          <div class="art-media-box">
            <img src="${escapeHtml(c.imageSrc || '')}" alt="${escapeHtml(c.imageAlt || '')}" style="object-fit:${s.objectFit || 'cover'};aspect-ratio:${s.aspectRatio || '4 / 3'}" />
          </div>`;
        inner = `
          <div class="art-container">
            <div class="art-grid" style="grid-template-columns:${gridCols2};gap:${s.gap ?? 44}px;align-items:center">
              ${c.imagePosition === 'left' ? mediaBlock + textBlock : textBlock + mediaBlock}
            </div>
            ${childrenWrap}
          </div>`;
        break;
      }

      case 'pricing':
        inner = `
          <div class="art-container">
            ${c.eyebrow ? `<div class="art-eyebrow" data-edit-path="eyebrow">${escapeHtml(c.eyebrow)}</div>` : ''}
            <h2 class="art-h2" data-edit-path="title">${escapeHtml(c.title || '')}</h2>
            ${c.subtitle ? `<p class="art-lead" data-edit-path="subtitle">${escapeHtml(c.subtitle)}</p>` : ''}
            <div class="art-grid" style="grid-template-columns:${gridCols3};gap:${s.gap ?? 24}px">
              ${(c.plans || [])
                .map(
                  (plan, idx) => `
                  <article class="art-card ${plan.featured ? 'art-card-featured' : ''}">
                    <h3 class="art-h3" data-edit-path="plans.${idx}.name">${escapeHtml(plan.name)}</h3>
                    <div class="art-price"><strong data-edit-path="plans.${idx}.price">${escapeHtml(plan.price)}</strong><span>${escapeHtml(plan.period || '')}</span></div>
                    <p class="art-muted" data-edit-path="plans.${idx}.description">${escapeHtml(plan.description || '')}</p>
                    <ul class="art-list">${(plan.features || []).map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
                    <span class="art-btn ${plan.featured ? 'art-btn-secondary' : 'art-btn-primary'}" data-edit-path="plans.${idx}.ctaLabel">${escapeHtml(plan.ctaLabel || 'Select')}</span>
                  </article>`
                )
                .join('')}
            </div>
            ${childrenWrap}
          </div>`;
        break;

      case 'gallery':
        inner = `
          <div class="art-container">
            ${c.eyebrow ? `<div class="art-eyebrow" data-edit-path="eyebrow">${escapeHtml(c.eyebrow)}</div>` : ''}
            <h2 class="art-h2" data-edit-path="title">${escapeHtml(c.title || '')}</h2>
            ${c.subtitle ? `<p class="art-lead" data-edit-path="subtitle">${escapeHtml(c.subtitle)}</p>` : ''}
            <div class="art-grid" style="grid-template-columns:${gridCols3};gap:${s.gap ?? 20}px">
              ${(c.items || [])
                .map(
                  (item, idx) => `
                  <figure class="art-gallery-tile">
                    <img src="${escapeHtml(item.imageSrc)}" alt="${escapeHtml(item.caption || '')}" style="object-fit:${s.objectFit || 'cover'};aspect-ratio:4/3" />
                    <figcaption><span data-edit-path="items.${idx}.caption">${escapeHtml(item.caption || '')}</span><small data-edit-path="items.${idx}.meta">${escapeHtml(item.meta || '')}</small></figcaption>
                  </figure>`
                )
                .join('')}
            </div>
            ${childrenWrap}
          </div>`;
        break;

      case 'contact':
        inner = `
          <div class="art-container">
            <div class="art-grid" style="grid-template-columns:${isMobile ? '1fr' : '1fr 1.15fr'};gap:${s.gap ?? 44}px;align-items:start">
              <div>
                ${c.eyebrow ? `<div class="art-eyebrow" data-edit-path="eyebrow">${escapeHtml(c.eyebrow)}</div>` : ''}
                <h2 class="art-h2" data-edit-path="title">${escapeHtml(c.title || '')}</h2>
                <p class="art-lead" data-edit-path="subtitle">${escapeHtml(c.subtitle || '')}</p>
              </div>
              <div class="art-form-mock">
                ${(c.fields || [])
                  .map(
                    (f) => `
                    <div class="art-field">
                      <label>${escapeHtml(f.label)}</label>
                      ${f.type === 'textarea' ? `<div class="art-input-mock art-textarea-mock">${escapeHtml(f.placeholder || '')}</div>` : `<div class="art-input-mock">${escapeHtml(f.placeholder || '')}</div>`}
                    </div>`
                  )
                  .join('')}
                <span class="art-btn art-btn-primary" data-edit-path="submitLabel">${escapeHtml(c.submitLabel || 'Send')}</span>
              </div>
            </div>
            ${childrenWrap}
          </div>`;
        break;

      case 'footer':
        inner = `
          <div class="art-container">
            <div class="art-footer-grid" style="grid-template-columns:${isMobile ? '1fr' : '1.5fr repeat(3, 1fr)'}">
              <div>
                <strong data-edit-path="brand">${escapeHtml(c.brand || '')}</strong>
                <p class="art-footer-tag" data-edit-path="tagline">${escapeHtml(c.tagline || '')}</p>
              </div>
              ${(c.columns || [])
                .map(
                  (col) => `
                  <div>
                    <div class="art-footer-head">${escapeHtml(col.heading)}</div>
                    <ul class="art-footer-links">${(col.links || []).map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>
                  </div>`
                )
                .join('')}
            </div>
            <div class="art-footer-copy" data-edit-path="copyright">${escapeHtml(c.copyright || '')}</div>
          </div>`;
        break;

      case 'heading':
        inner = `<div class="art-container"><h2 class="art-h2" style="font-size:${s.fontSize || 32}px;font-weight:${s.fontWeight || 600};line-height:${s.lineHeight || 1.18}" data-edit-path="text">${escapeHtml(c.text || '')}</h2></div>`;
        break;

      case 'text':
        inner = `<div class="art-container"><p style="margin:0;font-size:${s.fontSize || 16}px;font-weight:${s.fontWeight || 400};line-height:${s.lineHeight || 1.65}" data-edit-path="text">${escapeHtml(c.text || '')}</p></div>`;
        break;

      case 'button':
        inner = `<div class="art-container"><span class="art-btn ${c.variant === 'outline' ? 'art-btn-secondary' : 'art-btn-primary'}" style="border-radius:${s.borderRadius ?? 6}px;font-size:${s.fontSize || 14}px" data-edit-path="label">${escapeHtml(c.label || 'Action')}</span></div>`;
        break;

      case 'image':
        inner = `
          <div class="art-container">
            <figure class="art-image-node">
              <img src="${escapeHtml(c.src || '')}" alt="${escapeHtml(c.alt || '')}" style="object-fit:${s.objectFit || 'cover'};aspect-ratio:${s.aspectRatio || '16 / 10'};border-radius:${s.borderRadius ?? 6}px" />
              ${c.caption ? `<figcaption data-edit-path="caption">${escapeHtml(c.caption)}</figcaption>` : ''}
            </figure>
          </div>`;
        break;

      case 'card':
        inner = `
          <div class="art-container">
            <article class="art-card" style="background:${s.backgroundColor || '#fff'};border-radius:${s.borderRadius ?? 8}px">
              ${c.eyebrow ? `<span class="art-eyebrow" data-edit-path="eyebrow">${escapeHtml(c.eyebrow)}</span>` : ''}
              <h3 class="art-h3" data-edit-path="title">${escapeHtml(c.title || '')}</h3>
              <p class="art-muted" data-edit-path="body">${escapeHtml(c.body || '')}</p>
              ${c.ctaLabel ? `<span class="art-btn art-btn-secondary" data-edit-path="ctaLabel">${escapeHtml(c.ctaLabel)}</span>` : ''}
            </article>
          </div>`;
        break;

      case 'badge':
        inner = `<div class="art-container"><span class="art-badge" data-edit-path="text">${escapeHtml(c.text || '')}</span></div>`;
        break;

      case 'divider':
        inner = `<div class="art-container"><hr class="art-divider" style="border-top-color:${s.borderColor || '#e5e5e5'}" /></div>`;
        break;

      default:
        inner = '';
    }

    return `<div class="art-node ${isSelected ? 'is-selected' : ''} ${node.locked ? 'is-locked' : ''}" data-node-id="${escapeHtml(node.id)}" draggable="${!node.locked}" style="${escapeHtml(styleStr)}">${inner}</div>`;
  }

  updateSelectionBox() {
    const selectedId = store.ui.selectedId;
    if (!selectedId) {
      this.selectionOverlay.hidden = true;
      return;
    }
    const target = this.contentEl.querySelector(`[data-node-id="${CSS.escape(selectedId)}"]`);
    const node = store.getSelectedNode();
    if (!target || !node) {
      this.selectionOverlay.hidden = true;
      return;
    }

    // Measure coordinates relative to artboard in unscaled local coordinates
    let top = 0;
    let left = 0;
    let el = target;
    while (el && el !== this.artboardEl) {
      top += el.offsetTop;
      left += el.offsetLeft;
      el = el.offsetParent;
    }
    const width = target.offsetWidth;
    const height = target.offsetHeight;

    this.selectionOverlay.hidden = false;
    this.selectionOverlay.style.top = `${top}px`;
    this.selectionOverlay.style.left = `${left}px`;
    this.selectionOverlay.style.width = `${width}px`;
    this.selectionOverlay.style.height = `${height}px`;

    this.selNameEl.textContent = node.name + (node.locked ? ' (Locked)' : '');
    this.selDimsEl.textContent = `${Math.round(width)} × ${Math.round(height)}`;

    if (node.binding?.enabled && node.binding?.table) {
      this.selBindEl.hidden = false;
      this.selBindEl.textContent = `DB:${node.binding.table}`;
    } else {
      this.selBindEl.hidden = true;
    }

    const lockBtn = this.selectionOverlay.querySelector('button[data-act="lock"]');
    if (lockBtn) lockBtn.textContent = node.locked ? '🔓' : '🔒';
  }

  render() {
    const t = store.project.tokens || {};
    this.artboardEl.style.setProperty('--art-bg', t.canvasBg || '#ffffff');
    this.artboardEl.style.setProperty('--art-ink', t.textColor || '#141414');
    this.artboardEl.style.setProperty('--art-muted', t.mutedColor || '#5c5c58');
    this.artboardEl.style.setProperty('--art-accent', t.accentColor || '#141414');
    this.artboardEl.style.setProperty('--art-accent-contrast', t.accentContrast || '#ffffff');
    this.artboardEl.style.setProperty('--art-heading-font', `'${t.headingFont || 'Inter'}', system-ui, sans-serif`);
    this.artboardEl.style.setProperty('--art-body-font', `'${t.bodyFont || 'Inter'}', system-ui, sans-serif`);
    this.artboardEl.style.setProperty('--art-mono-font', `'${t.monoFont || 'JetBrains Mono'}', monospace`);
    this.artboardEl.style.setProperty('--art-radius', `${t.radius ?? 4}px`);
    this.artboardEl.style.setProperty('--art-container', `${t.containerWidth || 1180}px`);

    const nodes = store.project.nodes || [];
    if (!nodes.length) {
      this.contentEl.innerHTML = `<div class="art-empty">Canvas is empty. Insert a section or starter template from the left Elements panel.</div>`;
    } else {
      this.contentEl.innerHTML = nodes.map((n) => this._renderNode(n)).join('');
    }

    // Attach crisp offline SVG fallback to all artboard images
    this.contentEl.querySelectorAll('img').forEach((img) => {
      img.addEventListener(
        'error',
        () => {
          if (img.src !== FALLBACK_SVG_IMAGE) img.src = FALLBACK_SVG_IMAGE;
        },
        { once: true }
      );
    });

    this.applyTransform();
    requestAnimationFrame(() => {
      this.updateSelectionBox();
      this.drawRulers();
    });
  }
}
