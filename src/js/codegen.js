/**
 * Multi-stack real-time code compiler for Refactor.
 * Compiles the canvas node tree, design tokens, custom fonts, Data & DB schema,
 * and deployment target into clean multi-file source archives.
 *
 * Supported Frontends:  html | astro | react | vue | svelte | angular
 * Supported CSS:        vanilla | tailwind | bootstrap | materialize
 * Supported Backends:   none | express | laravel | php
 * Supported Databases:  none | postgresql | mysql | mariadb | supabase | pocketbase | firebase
 * Supported Providers:  supabase | vercel | netlify | amplify | cubepath | pocketbase | firebase | railway
 */

import { buildGoogleFontsHref, FALLBACK_SVG_IMAGE } from './resources.js';

export const STACK_OPTIONS = {
  frontend: [
    { id: 'html', label: 'HTML + CSS' },
    { id: 'astro', label: 'Astro' },
    { id: 'react', label: 'React' },
    { id: 'vue', label: 'Vue' },
    { id: 'svelte', label: 'Svelte' },
    { id: 'angular', label: 'Angular' }
  ],
  css: [
    { id: 'vanilla', label: 'Vanilla CSS' },
    { id: 'tailwind', label: 'TailwindCSS' },
    { id: 'bootstrap', label: 'Bootstrap' },
    { id: 'materialize', label: 'Materialize' }
  ],
  backend: [
    { id: 'none', label: 'None (Static)' },
    { id: 'express', label: 'Express' },
    { id: 'laravel', label: 'Laravel' },
    { id: 'php', label: 'PHP' }
  ],
  database: [
    { id: 'none', label: 'None' },
    { id: 'postgresql', label: 'PostgreSQL' },
    { id: 'mysql', label: 'MySQL' },
    { id: 'mariadb', label: 'MariaDB' },
    { id: 'supabase', label: 'Supabase' },
    { id: 'pocketbase', label: 'PocketBase' },
    { id: 'firebase', label: 'Firebase' }
  ]
};

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugify(str) {
  return String(str || 'refactor-site')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'refactor-site';
}

function safeIdent(str) {
  return String(str || 'items')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/^(\d)/, '_$1') || 'items';
}

function toPascal(str) {
  return safeIdent(str)
    .split('_')
    .filter(Boolean)
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join('') || 'Item';
}

function collectUsedFonts(project) {
  const fams = [];
  const t = project.tokens || {};
  if (t.headingFont) fams.push(t.headingFont);
  if (t.bodyFont) fams.push(t.bodyFont);
  if (t.monoFont) fams.push(t.monoFont);
  const walk = (nodes) => {
    for (const n of nodes || []) {
      if (n.style?.fontFamily) fams.push(n.style.fontFamily);
      if (n.children?.length) walk(n.children);
    }
  };
  walk(project.nodes);
  return fams;
}

function buildCustomFontCss(customFonts = []) {
  if (!customFonts.length) return '';
  return customFonts
    .map((f) => {
      const safeFam = String(f.family || 'CustomFont').replace(/["'\\]/g, '');
      const src = f.dataUrl ? f.dataUrl : `./fonts/${f.fileName || `${slugify(safeFam)}.woff2`}`;
      return `@font-face {\n  font-family: "${safeFam}";\n  src: url("${src}") format("${f.format || 'woff2'}");\n  font-weight: 100 900;\n  font-display: swap;\n}`;
    })
    .join('\n\n') + '\n\n';
}

function buildInlineStyleAttr(node, omitLayout = false) {
  const s = node.style || {};
  const rules = [];
  if (s.backgroundColor && s.backgroundColor !== 'transparent') {
    rules.push(`background-color:${s.backgroundColor}`);
  }
  if (s.color) rules.push(`color:${s.color}`);
  if (s.fontFamily) rules.push(`font-family:'${s.fontFamily}', var(--font-body)`);
  if (s.fontSize && ['heading', 'text', 'button', 'badge'].includes(node.type)) {
    rules.push(`font-size:${s.fontSize}px`);
  }
  if (s.fontWeight && s.fontWeight !== '400') rules.push(`font-weight:${s.fontWeight}`);
  if (s.lineHeight) rules.push(`line-height:${s.lineHeight}`);
  if (s.letterSpacing) rules.push(`letter-spacing:${s.letterSpacing}em`);
  if (s.textAlign && s.textAlign !== 'left') rules.push(`text-align:${s.textAlign}`);
  if (s.borderWidth > 0) rules.push(`border:${s.borderWidth}px solid ${s.borderColor || '#e5e5e5'}`);
  if (s.borderRadius > 0) rules.push(`border-radius:${s.borderRadius}px`);
  if (s.opacity !== undefined && Number(s.opacity) < 1) rules.push(`opacity:${s.opacity}`);
  if (s.boxShadow && s.boxShadow !== 'none') rules.push(`box-shadow:${s.boxShadow}`);
  if (!omitLayout) {
    if (s.paddingTop !== undefined) {
      rules.push(`padding:${s.paddingTop}px ${s.paddingRight ?? 48}px ${s.paddingBottom ?? 56}px ${s.paddingLeft ?? 48}px`);
    }
  }
  return rules.length ? rules.join(';') : '';
}

/**
 * Class mapper that translates semantic UI roles into Vanilla CSS, TailwindCSS,
 * Bootstrap 5, or Materialize CSS utility classes.
 */
function getClassMap(cssFramework) {
  if (cssFramework === 'tailwind') {
    return {
      container: 'max-w-6xl mx-auto w-full',
      section: 'w-full',
      navBar: 'w-full border-b border-neutral-200',
      navInner: 'max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4',
      navBrand: 'text-base font-semibold tracking-tight',
      navLinks: 'flex flex-wrap items-center gap-6 text-sm text-neutral-600',
      btnPrimary: 'inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium bg-neutral-900 text-white rounded hover:bg-neutral-800 transition-colors',
      btnSecondary: 'inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium border border-neutral-300 text-neutral-900 rounded hover:bg-neutral-50 transition-colors',
      eyebrow: 'text-xs font-mono uppercase tracking-widest text-neutral-500 mb-3 block',
      h1: 'text-4xl md:text-5xl font-semibold tracking-tight leading-tight mb-4',
      h2: 'text-2xl md:text-3xl font-semibold tracking-tight mb-3',
      lead: 'text-base md:text-lg text-neutral-600 max-w-2xl leading-relaxed',
      grid3: 'grid grid-cols-1 md:grid-cols-3 gap-6 mt-8',
      grid2: 'grid grid-cols-1 md:grid-cols-2 gap-10 items-center',
      card: 'p-6 bg-white border border-neutral-200 rounded-md flex flex-col gap-3',
      cardFeatured: 'p-6 bg-neutral-900 text-white border border-neutral-900 rounded-md flex flex-col gap-3',
      img: 'w-full rounded object-cover',
      input: 'w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded bg-white focus:outline-none focus:border-neutral-900',
      label: 'block text-xs font-medium uppercase tracking-wider text-neutral-600 mb-1.5',
      badge: 'inline-block px-2.5 py-1 text-xs font-mono uppercase tracking-wider bg-neutral-100 text-neutral-800 border border-neutral-200 rounded',
      divider: 'w-full border-t border-neutral-200 my-4',
      footerGrid: 'max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-neutral-800'
    };
  }
  if (cssFramework === 'bootstrap') {
    return {
      container: 'container',
      section: 'w-100',
      navBar: 'navbar navbar-expand-lg border-bottom',
      navInner: 'container d-flex align-items-center justify-content-between',
      navBrand: 'navbar-brand fw-semibold mb-0',
      navLinks: 'd-flex flex-wrap gap-4 list-unstyled mb-0',
      btnPrimary: 'btn btn-dark btn-sm px-4 py-2',
      btnSecondary: 'btn btn-outline-dark btn-sm px-4 py-2',
      eyebrow: 'text-uppercase small font-monospace text-secondary d-block mb-2',
      h1: 'display-5 fw-semibold mb-3',
      h2: 'h2 fw-semibold mb-2',
      lead: 'lead text-secondary mb-4',
      grid3: 'row g-4 mt-3',
      grid2: 'row g-5 align-items-center',
      card: 'card h-100 border rounded-2 p-4',
      cardFeatured: 'card h-100 text-bg-dark border-dark rounded-2 p-4',
      img: 'img-fluid rounded w-100',
      input: 'form-control',
      label: 'form-label small fw-semibold',
      badge: 'badge text-bg-light border text-dark font-monospace',
      divider: 'border-top my-3',
      footerGrid: 'container row g-4 pb-4 border-bottom border-secondary'
    };
  }
  if (cssFramework === 'materialize') {
    return {
      container: 'container',
      section: 'section',
      navBar: 'white z-depth-0',
      navInner: 'nav-wrapper container',
      navBrand: 'brand-logo black-text',
      navLinks: 'right hide-on-med-and-down',
      btnPrimary: 'btn black white-text waves-effect',
      btnSecondary: 'btn-flat waves-effect',
      eyebrow: 'grey-text text-darken-1 uppercase-label',
      h1: 'rf-hero-title',
      h2: 'rf-section-title',
      lead: 'flow-text grey-text text-darken-2',
      grid3: 'row',
      grid2: 'row valign-wrapper',
      card: 'card-panel z-depth-0 rf-card-outline',
      cardFeatured: 'card-panel grey darken-4 white-text z-depth-1',
      img: 'responsive-img',
      input: 'browser-default rf-input',
      label: 'grey-text text-darken-2',
      badge: 'chip',
      divider: 'divider',
      footerGrid: 'container row'
    };
  }
  // Vanilla semantic CSS classes
  return {
    container: 'rf-container',
    section: 'rf-section',
    navBar: 'rf-navbar',
    navInner: 'rf-container rf-navbar-inner',
    navBrand: 'rf-brand',
    navLinks: 'rf-nav-links',
    btnPrimary: 'rf-btn rf-btn-primary',
    btnSecondary: 'rf-btn rf-btn-secondary',
    eyebrow: 'rf-eyebrow',
    h1: 'rf-h1',
    h2: 'rf-h2',
    lead: 'rf-lead',
    grid3: 'rf-grid-3',
    grid2: 'rf-grid-2',
    card: 'rf-card',
    cardFeatured: 'rf-card rf-card-featured',
    img: 'rf-img',
    input: 'rf-input',
    label: 'rf-label',
    badge: 'rf-badge',
    divider: 'rf-divider',
    footerGrid: 'rf-container rf-footer-grid'
  };
}

const SECTION_ANCHOR_BY_TYPE = {
  hero: 'hero',
  features: 'features',
  split: 'overview',
  pricing: 'pricing',
  gallery: 'gallery',
  contact: 'contact',
  footer: 'footer'
};

function collectSectionIds(nodes = []) {
  const ids = new Set(['top']);
  for (const node of nodes || []) {
    if (!node || !node.visible) continue;
    const anchor = SECTION_ANCHOR_BY_TYPE[node.type];
    if (anchor) ids.add(anchor);
  }
  return ids;
}

function resolveSemanticAnchor(label, availableIds = new Set(['top'])) {
  const raw = String(label || '').trim().toLowerCase();
  const pick = (...candidates) => {
    for (const id of candidates) {
      if (availableIds.has(id)) return `#${id}`;
    }
    return '#top';
  };

  if (!raw || /^(top|home|index|inicio|field-01)$/.test(raw)) {
    return '#top';
  }
  if (/(project|work|gallery|archive|civic|residential|furniture|edition|photo|catalog)/.test(raw)) {
    return pick('gallery', 'features', 'overview', 'top');
  }
  if (/(capabilit|feature|spec|doc|practice|material|millwork|joinery|cache|cli|getting started|benchmark|acoustic)/.test(raw)) {
    return pick('features', 'overview', 'gallery', 'top');
  }
  if (/(overview|about|studio|workshop|biography|profile|factory|munich|story|site visit)/.test(raw)) {
    return pick('overview', 'features', 'gallery', 'top');
  }
  if (/(pric|plan|fee|tier|core|license|reserve|print list)/.test(raw)) {
    return pick('pricing', 'contact', 'features', 'top');
  }
  if (/(contact|inquir|commission|appointment|schedule|support|warranty|copenhagen|tokyo|changelog)/.test(raw)) {
    return pick('contact', 'footer', 'top');
  }
  if (/(privacy|terms|legal|colophon|footer)/.test(raw)) {
    return pick('footer', 'contact', 'top');
  }
  const slug = slugify(raw);
  if (availableIds.has(slug)) return `#${slug}`;
  return pick('features', 'gallery', 'contact', 'top');
}

function sanitizeHref(href, fallback = '#contact') {
  const clean = String(href || '').trim();
  if (!clean || clean === '#') return fallback;
  return clean;
}

function renderNodeHtml(node, cssFramework, indent = '  ', availableIds = new Set(['top'])) {
  if (!node.visible) return '';
  const c = node.content || {};
  const cls = getClassMap(cssFramework);
  const inline = buildInlineStyleAttr(node);
  const styleAttr = inline ? ` style="${escapeHtml(inline)}"` : '';
  const bindComment = node.binding?.enabled && node.binding?.table
    ? `${indent}<!-- Data Binding: ${escapeHtml(node.binding.mode.toUpperCase())} table "${escapeHtml(node.binding.table)}" -->\n`
    : '';
  const childrenHtml = (node.children || [])
    .map((child) => renderNodeHtml(child, cssFramework, indent + '    ', availableIds))
    .filter(Boolean)
    .join('\n');
  const childBlock = childrenHtml ? `\n${indent}  <div class="rf-children">\n${childrenHtml}\n${indent}  </div>` : '';

  const wrapCol3 = (inner) => {
    if (cssFramework === 'bootstrap') return `<div class="col-md-4">${inner}</div>`;
    if (cssFramework === 'materialize') return `<div class="col s12 m4">${inner}</div>`;
    return inner;
  };
  const wrapCol2 = (inner) => {
    if (cssFramework === 'bootstrap') return `<div class="col-md-6">${inner}</div>`;
    if (cssFramework === 'materialize') return `<div class="col s12 m6">${inner}</div>`;
    return inner;
  };

  switch (node.type) {
    case 'navbar': {
      const links = (c.links || [])
        .map((l) => `<a href="${escapeHtml(resolveSemanticAnchor(l, availableIds))}">${escapeHtml(l)}</a>`)
        .join('\n          ');
      return `${bindComment}${indent}<header class="${cls.navBar}"${styleAttr}>
${indent}  <div class="${cls.navInner}">
${indent}    <a class="${cls.navBrand}" href="#top">${escapeHtml(c.brand || 'Brand')}</a>
${indent}    <nav class="${cls.navLinks}" aria-label="Primary navigation">
${indent}      ${links}
${indent}    </nav>
${indent}    <a class="${cls.btnPrimary}" href="${escapeHtml(sanitizeHref(c.ctaHref, '#contact'))}">${escapeHtml(c.ctaLabel || 'Get Started')}</a>
${indent}  </div>
${indent}</header>`;
    }

    case 'hero': {
      const heroImg = c.imageSrc
        ? `\n${indent}    <figure class="rf-hero-media"><img class="${cls.img}" src="${escapeHtml(c.imageSrc)}" alt="${escapeHtml(c.imageAlt || '')}" loading="eager" /></figure>`
        : '';
      return `${bindComment}${indent}<section id="hero" class="${cls.section} rf-hero"${styleAttr}>
${indent}  <div class="${cls.container}">
${indent}    <div class="rf-hero-copy">
${c.eyebrow ? `${indent}      <span class="${cls.eyebrow}">${escapeHtml(c.eyebrow)}</span>\n` : ''}${indent}      <h1 class="${cls.h1}">${escapeHtml(c.title || '')}</h1>
${indent}      <p class="${cls.lead}">${escapeHtml(c.subtitle || '')}</p>
${indent}      <div class="rf-actions">
${c.primaryCta ? `${indent}        <a class="${cls.btnPrimary}" href="${escapeHtml(sanitizeHref(c.primaryHref, '#gallery'))}">${escapeHtml(c.primaryCta)}</a>\n` : ''}${c.secondaryCta ? `${indent}        <a class="${cls.btnSecondary}" href="${escapeHtml(sanitizeHref(c.secondaryHref, '#features'))}">${escapeHtml(c.secondaryCta)}</a>\n` : ''}${indent}      </div>
${indent}    </div>${heroImg}${childBlock}
${indent}  </div>
${indent}</section>`;
    }

    case 'features': {
      const cards = (c.items || [])
        .map((item) =>
          wrapCol3(
            `<article class="${cls.card}">
            <span class="${cls.eyebrow}">${escapeHtml(item.tag || '')}</span>
            <h3 class="rf-h3">${escapeHtml(item.title || '')}</h3>
            <p class="rf-muted">${escapeHtml(item.description || '')}</p>
          </article>`
          )
        )
        .join('\n        ');
      return `${bindComment}${indent}<section id="features" class="${cls.section}"${styleAttr}>
${indent}  <div class="${cls.container}">
${c.eyebrow ? `${indent}    <span class="${cls.eyebrow}">${escapeHtml(c.eyebrow)}</span>\n` : ''}${indent}    <h2 class="${cls.h2}">${escapeHtml(c.title || '')}</h2>
${c.subtitle ? `${indent}    <p class="${cls.lead}">${escapeHtml(c.subtitle)}</p>\n` : ''}${indent}    <div class="${cls.grid3}"${node.binding?.enabled ? ` data-bind-table="${escapeHtml(node.binding.table)}"` : ''}>
${indent}      ${cards}
${indent}    </div>${childBlock}
${indent}  </div>
${indent}</section>`;
    }

    case 'split': {
      const textCol = wrapCol2(
        `<div class="rf-split-copy">
          ${c.eyebrow ? `<span class="${cls.eyebrow}">${escapeHtml(c.eyebrow)}</span>` : ''}
          <h2 class="${cls.h2}">${escapeHtml(c.title || '')}</h2>
          <p class="${cls.lead}">${escapeHtml(c.body || '')}</p>
          ${c.ctaLabel ? `<a class="${cls.btnPrimary}" href="${escapeHtml(sanitizeHref(c.ctaHref, '#contact'))}">${escapeHtml(c.ctaLabel)}</a>` : ''}
        </div>`
      );
      const mediaCol = wrapCol2(
        `<div class="rf-split-media">
          <img class="${cls.img}" src="${escapeHtml(c.imageSrc || '')}" alt="${escapeHtml(c.imageAlt || '')}" loading="lazy" />
        </div>`
      );
      const cols = c.imagePosition === 'left' ? `${mediaCol}\n      ${textCol}` : `${textCol}\n      ${mediaCol}`;
      return `${bindComment}${indent}<section id="overview" class="${cls.section}"${styleAttr}>
${indent}  <div class="${cls.container}">
${indent}    <div class="${cls.grid2}">
${indent}      ${cols}
${indent}    </div>${childBlock}
${indent}  </div>
${indent}</section>`;
    }

    case 'pricing': {
      const plans = (c.plans || [])
        .map((plan) => {
          const feats = (plan.features || []).map((f) => `<li>${escapeHtml(f)}</li>`).join('');
          return wrapCol3(
            `<article class="${plan.featured ? cls.cardFeatured : cls.card}">
            <h3 class="rf-h3">${escapeHtml(plan.name)}</h3>
            <div class="rf-price"><strong>${escapeHtml(plan.price)}</strong><span>${escapeHtml(plan.period || '')}</span></div>
            <p class="rf-muted">${escapeHtml(plan.description || '')}</p>
            <ul class="rf-list">${feats}</ul>
            <a class="${plan.featured ? cls.btnSecondary : cls.btnPrimary}" href="#contact">${escapeHtml(plan.ctaLabel || 'Choose')}</a>
          </article>`
          );
        })
        .join('\n        ');
      return `${bindComment}${indent}<section id="pricing" class="${cls.section}"${styleAttr}>
${indent}  <div class="${cls.container}">
${c.eyebrow ? `${indent}    <span class="${cls.eyebrow}">${escapeHtml(c.eyebrow)}</span>\n` : ''}${indent}    <h2 class="${cls.h2}">${escapeHtml(c.title || '')}</h2>
${c.subtitle ? `${indent}    <p class="${cls.lead}">${escapeHtml(c.subtitle)}</p>\n` : ''}${indent}    <div class="${cls.grid3}"${node.binding?.enabled ? ` data-bind-table="${escapeHtml(node.binding.table)}"` : ''}>
${indent}      ${plans}
${indent}    </div>${childBlock}
${indent}  </div>
${indent}</section>`;
    }

    case 'gallery': {
      const items = (c.items || [])
        .map((item) =>
          wrapCol3(
            `<figure class="rf-gallery-item">
            <img class="${cls.img}" src="${escapeHtml(item.imageSrc)}" alt="${escapeHtml(item.caption || '')}" loading="lazy" />
            <figcaption class="rf-gallery-caption"><span>${escapeHtml(item.caption || '')}</span><small>${escapeHtml(item.meta || '')}</small></figcaption>
          </figure>`
          )
        )
        .join('\n        ');
      return `${bindComment}${indent}<section id="gallery" class="${cls.section}"${styleAttr}>
${indent}  <div class="${cls.container}">
${c.eyebrow ? `${indent}    <span class="${cls.eyebrow}">${escapeHtml(c.eyebrow)}</span>\n` : ''}${indent}    <h2 class="${cls.h2}">${escapeHtml(c.title || '')}</h2>
${c.subtitle ? `${indent}    <p class="${cls.lead}">${escapeHtml(c.subtitle)}</p>\n` : ''}${indent}    <div class="${cls.grid3}"${node.binding?.enabled ? ` data-bind-table="${escapeHtml(node.binding.table)}"` : ''}>
${indent}      ${items}
${indent}    </div>${childBlock}
${indent}  </div>
${indent}</section>`;
    }

    case 'contact': {
      const fields = (c.fields || [])
        .map((f) => {
          const req = f.required ? ' required' : '';
          const ctrl =
            f.type === 'textarea'
              ? `<textarea class="${cls.input}" id="f_${escapeHtml(f.name)}" name="${escapeHtml(f.name)}" rows="4" placeholder="${escapeHtml(f.placeholder || '')}"${req}></textarea>`
              : `<input class="${cls.input}" id="f_${escapeHtml(f.name)}" name="${escapeHtml(f.name)}" type="${escapeHtml(f.type || 'text')}" placeholder="${escapeHtml(f.placeholder || '')}"${req} />`;
          return `<div class="rf-field">
            <label class="${cls.label}" for="f_${escapeHtml(f.name)}">${escapeHtml(f.label)}</label>
            ${ctrl}
          </div>`;
        })
        .join('\n          ');
      const tableAttr = node.binding?.enabled && node.binding?.table
        ? ` data-bind-table="${escapeHtml(node.binding.table)}" action="/api/${safeIdent(node.binding.table)}" method="POST"`
        : ' action="/api/inquiries" method="POST"';
      return `${bindComment}${indent}<section id="contact" class="${cls.section}"${styleAttr}>
${indent}  <div class="${cls.container}">
${indent}    <div class="${cls.grid2}">
${indent}      ${wrapCol2(`<div>
        ${c.eyebrow ? `<span class="${cls.eyebrow}">${escapeHtml(c.eyebrow)}</span>` : ''}
        <h2 class="${cls.h2}">${escapeHtml(c.title || '')}</h2>
        <p class="${cls.lead}">${escapeHtml(c.subtitle || '')}</p>
      </div>`)}
${indent}      ${wrapCol2(`<form class="rf-form"${tableAttr}>
          ${fields}
          <button type="submit" class="${cls.btnPrimary}">${escapeHtml(c.submitLabel || 'Submit')}</button>
        </form>`)}
${indent}    </div>${childBlock}
${indent}  </div>
${indent}</section>`;
    }

    case 'footer': {
      const cols = (c.columns || [])
        .map(
          (col) => `<div class="rf-footer-col">
          <h4>${escapeHtml(col.heading)}</h4>
          <ul>${(col.links || []).map((l) => `<li><a href="${escapeHtml(resolveSemanticAnchor(l, availableIds))}">${escapeHtml(l)}</a></li>`).join('')}</ul>
        </div>`
        )
        .join('\n        ');
      return `${bindComment}${indent}<footer id="footer" class="${cls.section} rf-footer"${styleAttr}>
${indent}  <div class="${cls.footerGrid}">
${indent}    <div class="rf-footer-brand">
${indent}      <strong>${escapeHtml(c.brand || '')}</strong>
${indent}      <p>${escapeHtml(c.tagline || '')}</p>
${indent}    </div>
${indent}    ${cols}
${indent}  </div>
${indent}  <div class="${cls.container} rf-footer-bottom">
${indent}    <small>${escapeHtml(c.copyright || '')}</small>
${indent}  </div>
${indent}</footer>`;
    }

    case 'heading': {
      const tag = ['h1', 'h2', 'h3', 'h4'].includes(c.level) ? c.level : 'h2';
      return `${bindComment}${indent}<div class="${cls.container}"${styleAttr}><${tag} class="${cls.h2}">${escapeHtml(c.text || '')}</${tag}></div>`;
    }

    case 'text':
      return `${bindComment}${indent}<div class="${cls.container}"${styleAttr}><p class="rf-body-text">${escapeHtml(c.text || '')}</p></div>`;

    case 'button':
      return `${bindComment}${indent}<div class="${cls.container}"${styleAttr}><a class="${c.variant === 'outline' ? cls.btnSecondary : cls.btnPrimary}" href="${escapeHtml(sanitizeHref(c.href, '#contact'))}">${escapeHtml(c.label || 'Action')}</a></div>`;

    case 'image':
      return `${bindComment}${indent}<figure class="${cls.container}"${styleAttr}>
${indent}  <img class="${cls.img}" src="${escapeHtml(c.src || '')}" alt="${escapeHtml(c.alt || '')}" style="object-fit:${escapeHtml(node.style?.objectFit || 'cover')};aspect-ratio:${escapeHtml(node.style?.aspectRatio || '16 / 10')}" loading="lazy" />
${c.caption ? `${indent}  <figcaption class="rf-muted">${escapeHtml(c.caption)}</figcaption>\n` : ''}${indent}</figure>`;

    case 'card':
      return `${bindComment}${indent}<div class="${cls.container}">
${indent}  <article class="${cls.card}"${styleAttr}>
${c.eyebrow ? `${indent}    <span class="${cls.eyebrow}">${escapeHtml(c.eyebrow)}</span>\n` : ''}${indent}    <h3 class="rf-h3">${escapeHtml(c.title || '')}</h3>
${indent}    <p class="rf-muted">${escapeHtml(c.body || '')}</p>
${c.ctaLabel ? `${indent}    <a class="${cls.btnSecondary}" href="${escapeHtml(sanitizeHref(c.ctaHref, '#features'))}">${escapeHtml(c.ctaLabel)}</a>\n` : ''}${indent}  </article>
${indent}</div>`;

    case 'badge':
      return `${bindComment}${indent}<div class="${cls.container}"${styleAttr}><span class="${cls.badge}">${escapeHtml(c.text || '')}</span></div>`;

    case 'divider':
      return `${bindComment}${indent}<div class="${cls.container}"${styleAttr}><hr class="${cls.divider}" /></div>`;

    default:
      return '';
  }
}

export function generateBaseCss(project, cssFramework = 'vanilla') {
  const t = project.tokens || {};
  const customFontsCss = buildCustomFontCss(project.customFonts || []);

  if (cssFramework === 'tailwind') {
    return `${customFontsCss}@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --font-heading: '${t.headingFont || 'Inter'}', system-ui, sans-serif;
  --font-body: '${t.bodyFont || 'Inter'}', system-ui, sans-serif;
  --font-mono: '${t.monoFont || 'JetBrains Mono'}', monospace;
  --accent: ${t.accentColor || '#141414'};
}

body {
  font-family: var(--font-body);
  background: ${t.canvasBg || '#ffffff'};
  color: ${t.textColor || '#141414'};
}

h1, h2, h3, h4 { font-family: var(--font-heading); }
.rf-hero-media { margin-top: 2rem; }
.rf-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.5rem; }
.rf-form { display: flex; flex-direction: column; gap: 1rem; }
.rf-gallery-caption { display: flex; justify-content: space-between; font-size: 0.85rem; margin-top: 0.5rem; color: ${t.mutedColor || '#5c5c58'}; }
.rf-price { display: flex; align-items: baseline; gap: 0.25rem; font-size: 2rem; }
.rf-list { list-style: none; padding: 0; margin: 0.5rem 0 1rem; display: flex; flex-direction: column; gap: 0.4rem; font-size: 0.9rem; }
.rf-footer-col ul { list-style: none; padding: 0; margin: 0.5rem 0 0; display: flex; flex-direction: column; gap: 0.4rem; font-size: 0.9rem; }
.rf-footer-bottom { padding-top: 1.5rem; font-size: 0.8rem; opacity: 0.7; }
`;
  }

  return `${customFontsCss}:root {
  --bg: ${t.canvasBg || '#ffffff'};
  --ink: ${t.textColor || '#141414'};
  --muted: ${t.mutedColor || '#5c5c58'};
  --accent: ${t.accentColor || '#141414'};
  --accent-contrast: ${t.accentContrast || '#ffffff'};
  --border: #e5e5e3;
  --radius: ${t.radius ?? 4}px;
  --container: ${t.containerWidth || 1180}px;
  --font-heading: '${t.headingFont || 'Inter'}', system-ui, -apple-system, sans-serif;
  --font-body: '${t.bodyFont || 'Inter'}', system-ui, -apple-system, sans-serif;
  --font-mono: '${t.monoFont || 'JetBrains Mono'}', ui-monospace, monospace;
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: var(--font-body);
  background: var(--bg);
  color: var(--ink);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
img { max-width: 100%; display: block; }
a { color: inherit; text-decoration: none; }

.rf-container {
  width: 100%;
  max-width: var(--container);
  margin: 0 auto;
}
.rf-section { width: 100%; }
.rf-navbar-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.rf-brand {
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: 1.1rem;
  letter-spacing: -0.02em;
}
.rf-nav-links {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  font-size: 0.9rem;
  color: var(--muted);
}
.rf-nav-links a:hover { color: var(--ink); }

.rf-eyebrow {
  display: block;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 12px;
}
.rf-h1 {
  font-family: var(--font-heading);
  font-size: clamp(2.1rem, 4.4vw, 3.5rem);
  line-height: 1.08;
  letter-spacing: -0.025em;
  font-weight: 500;
  margin: 0 0 18px;
  max-width: 18ch;
}
.rf-h2 {
  font-family: var(--font-heading);
  font-size: clamp(1.6rem, 2.8vw, 2.35rem);
  line-height: 1.15;
  letter-spacing: -0.02em;
  font-weight: 500;
  margin: 0 0 12px;
}
.rf-h3 {
  font-family: var(--font-heading);
  font-size: 1.15rem;
  font-weight: 600;
  margin: 0 0 8px;
}
.rf-lead {
  font-size: 1.05rem;
  color: var(--muted);
  max-width: 60ch;
  margin: 0 0 24px;
}
.rf-muted { color: var(--muted); margin: 0; font-size: 0.94rem; }
.rf-body-text { margin: 0; color: inherit; }

.rf-actions { display: flex; flex-wrap: wrap; gap: 12px; }
.rf-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 20px;
  font-size: 0.88rem;
  font-weight: 500;
  border-radius: var(--radius);
  border: 1px solid transparent;
  cursor: pointer;
  transition: opacity 0.15s ease, background-color 0.15s ease;
}
.rf-btn-primary {
  background: var(--accent);
  color: var(--accent-contrast);
}
.rf-btn-primary:hover { opacity: 0.88; }
.rf-btn-secondary {
  background: transparent;
  color: var(--ink);
  border-color: var(--border);
}
.rf-btn-secondary:hover { background: rgba(0, 0, 0, 0.04); }

.rf-hero-media { margin: 36px 0 0; }
.rf-img {
  width: 100%;
  border-radius: var(--radius);
  object-fit: cover;
  aspect-ratio: 16 / 9;
}

.rf-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
  margin-top: 28px;
}
.rf-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 48px;
  align-items: center;
}
.rf-card {
  padding: 28px;
  background: #ffffff;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.rf-card-featured {
  background: #141414;
  color: #f5f5f5;
  border-color: #141414;
}
.rf-card-featured .rf-muted { color: #b5b5b0; }
.rf-card-featured .rf-btn-secondary { color: #ffffff; border-color: #3a3a3a; }

.rf-price { display: flex; align-items: baseline; gap: 4px; margin: 4px 0; }
.rf-price strong { font-size: 2rem; font-family: var(--font-heading); }
.rf-list {
  list-style: none;
  padding: 0;
  margin: 8px 0 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.9rem;
}
.rf-list li::before { content: "— "; color: var(--muted); }

.rf-gallery-item { margin: 0; }
.rf-gallery-item .rf-img { aspect-ratio: 4 / 3; }
.rf-gallery-caption {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding-top: 10px;
  font-size: 0.85rem;
  color: var(--muted);
}

.rf-form { display: flex; flex-direction: column; gap: 16px; }
.rf-field { display: flex; flex-direction: column; gap: 6px; }
.rf-label {
  font-size: 0.78rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--muted);
}
.rf-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  font-family: inherit;
  font-size: 0.94rem;
  background: #ffffff;
  color: var(--ink);
}
.rf-input:focus { outline: 2px solid var(--accent); outline-offset: 1px; }

.rf-badge {
  display: inline-block;
  padding: 4px 10px;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: #f5f5f4;
}
.rf-divider { border: 0; border-top: 1px solid var(--border); margin: 0; }
.rf-children { margin-top: 24px; display: flex; flex-direction: column; gap: 16px; }

.rf-footer-grid {
  display: grid;
  grid-template-columns: 1.6fr repeat(3, 1fr);
  gap: 32px;
  padding-bottom: 36px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
}
.rf-footer-col h4 { margin: 0 0 12px; font-size: 0.85rem; font-weight: 600; }
.rf-footer-col ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; font-size: 0.88rem; opacity: 0.78; }
.rf-footer-bottom { padding-top: 24px; opacity: 0.65; }

@media (max-width: 900px) {
  .rf-grid-3, .rf-grid-2, .rf-footer-grid { grid-template-columns: 1fr; }
}
`;
}

function getCssHeadIncludes(cssFramework, fontsHref) {
  const lines = [`  <link rel="preconnect" href="https://fonts.googleapis.com" />`, `  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />`, `  <link rel="stylesheet" href="${fontsHref}" />`];
  if (cssFramework === 'tailwind') {
    lines.push(`  <script src="https://cdn.tailwindcss.com"></script>`);
  } else if (cssFramework === 'bootstrap') {
    lines.push(`  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" />`);
  } else if (cssFramework === 'materialize') {
    lines.push(`  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/materialize/1.0.0/css/materialize.min.css" />`);
  }
  return lines.join('\n');
}

function toJsx(html) {
  return html
    .replace(/\bclass=/g, 'className=')
    .replace(/\bfor=/g, 'htmlFor=')
    .replace(/<!--([\s\S]*?)-->/g, '{/*$1*/}')
    .replace(/ style="([^"]*)"/g, (_, styleStr) => {
      const pairs = styleStr
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((decl) => {
          const idx = decl.indexOf(':');
          if (idx < 0) return '';
          const prop = decl
            .slice(0, idx)
            .trim()
            .replace(/-([a-z])/g, (__, ch) => ch.toUpperCase());
          const val = decl.slice(idx + 1).trim().replace(/'/g, "\\'");
          return `${prop}: '${val}'`;
        })
        .filter(Boolean);
      return ` style={{ ${pairs.join(', ')} }}`;
    });
}

function generateClientRuntimeJs(project) {
  const { backend, database } = project.stack;
  const boundForms = (project.nodes || []).filter((n) => n.type === 'contact' && n.binding?.enabled && n.binding?.table);
  const firstTable = boundForms[0]?.binding?.table || project.schema?.[0]?.name || 'inquiries';

  if (database === 'supabase' && backend === 'none') {
    return `import { supabase } from './lib/supabaseClient.js';

document.querySelectorAll('form[data-bind-table]').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const table = form.dataset.bindTable || '${safeIdent(firstTable)}';
    const payload = Object.fromEntries(new FormData(form).entries());
    const { error } = await supabase.from(table).insert([payload]);
    if (error) {
      alert('Submission error: ' + error.message);
      return;
    }
    form.reset();
    alert('Saved to Supabase table: ' + table);
  });
});
`;
  }

  if (database === 'pocketbase' && backend === 'none') {
    return `import { pb } from './lib/pocketbaseClient.js';

document.querySelectorAll('form[data-bind-table]').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const collection = form.dataset.bindTable || '${safeIdent(firstTable)}';
    const payload = Object.fromEntries(new FormData(form).entries());
    await pb.collection(collection).create(payload);
    form.reset();
    alert('Record created in PocketBase collection: ' + collection);
  });
});
`;
  }

  if (database === 'firebase' && backend === 'none') {
    return `import { db, collection, addDoc, serverTimestamp } from './lib/firebaseClient.js';

document.querySelectorAll('form[data-bind-table]').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const target = form.dataset.bindTable || '${safeIdent(firstTable)}';
    const payload = Object.fromEntries(new FormData(form).entries());
    await addDoc(collection(db, target), { ...payload, createdAt: serverTimestamp() });
    form.reset();
    alert('Saved to Firestore collection: ' + target);
  });
});
`;
  }

  return `// Client form submission handler wired to generated API routes
document.querySelectorAll('form[data-bind-table]').forEach((form) => {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const table = form.dataset.bindTable || '${safeIdent(firstTable)}';
    const payload = Object.fromEntries(new FormData(form).entries());
    const res = await fetch(\`/api/\${table}\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      alert('Request failed with HTTP ' + res.status);
      return;
    }
    form.reset();
    alert('Submitted successfully to /api/' + table);
  });
});
`;
}

function generateFrontendFiles(project) {
  const { frontend, css } = project.stack;
  const fontsHref = buildGoogleFontsHref(collectUsedFonts(project));
  const availableIds = collectSectionIds(project.nodes || []);
  const bodyMarkup = (project.nodes || [])
    .map((n) => renderNodeHtml(n, css, '    ', availableIds))
    .filter(Boolean)
    .join('\n\n');
  const cssContent = generateBaseCss(project, css);
  const title = escapeHtml(project.tokens?.pageTitle || project.projectName || 'Refactor Site');
  const desc = escapeHtml(project.tokens?.metaDescription || '');
  const headIncludes = getCssHeadIncludes(css, fontsHref);
  const files = [];

  if (frontend === 'html') {
    files.push({
      path: 'index.html',
      lang: 'html',
      category: 'Frontend',
      content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <meta name="description" content="${desc}" />
${headIncludes}
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <main id="top">
${bodyMarkup}
  </main>
  <script type="module" src="./app.js"></script>
</body>
</html>
`
    });
    files.push({ path: 'styles.css', lang: 'css', category: 'Frontend', content: cssContent });
    files.push({ path: 'app.js', lang: 'js', category: 'Frontend', content: generateClientRuntimeJs(project) });
  } else if (frontend === 'astro') {
    files.push({
      path: 'src/layouts/Layout.astro',
      lang: 'html',
      category: 'Frontend',
      content: `---
interface Props {
  title?: string;
  description?: string;
}
const { title = "${title}", description = "${desc}" } = Astro.props;
import '../styles/global.css';
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content={description} />
    <title>{title}</title>
${headIncludes}
  </head>
  <body>
    <slot />
  </body>
</html>
`
    });
    const boundTables = (project.schema || []).map((t) => safeIdent(t.name));
    files.push({
      path: 'src/pages/index.astro',
      lang: 'html',
      category: 'Frontend',
      content: `---
import Layout from '../layouts/Layout.astro';
// Active schema tables: ${boundTables.join(', ') || 'none'}
---
<Layout>
  <main id="top">
${bodyMarkup}
  </main>
</Layout>
`
    });
    files.push({ path: 'src/styles/global.css', lang: 'css', category: 'Frontend', content: cssContent });
    files.push({
      path: 'astro.config.mjs',
      lang: 'js',
      category: 'Frontend',
      content: `import { defineConfig } from 'astro/config';\n\nexport default defineConfig({\n  output: 'static'\n});\n`
    });
  } else if (frontend === 'react') {
    const jsxBody = toJsx(bodyMarkup);
    files.push({
      path: 'src/App.jsx',
      lang: 'js',
      category: 'Frontend',
      content: `import React from 'react';
import './styles.css';

export default function App() {
  const handleFormSubmit = async (event) => {
    const form = event.target.closest('form[data-bind-table]');
    if (!form) return;
    event.preventDefault();
    const table = form.dataset.bindTable;
    const payload = Object.fromEntries(new FormData(form).entries());
    await fetch(\`/api/\${table}\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    form.reset();
  };

  return (
    <main id="top" onSubmit={handleFormSubmit}>
${jsxBody}
    </main>
  );
}
`
    });
    files.push({ path: 'src/styles.css', lang: 'css', category: 'Frontend', content: cssContent });
    files.push({
      path: 'src/main.jsx',
      lang: 'js',
      category: 'Frontend',
      content: `import React from 'react';\nimport { createRoot } from 'react-dom/client';\nimport App from './App.jsx';\n\ncreateRoot(document.getElementById('root')).render(<App />);\n`
    });
    files.push({
      path: 'index.html',
      lang: 'html',
      category: 'Frontend',
      content: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${title}</title>\n${headIncludes}\n</head>\n<body>\n  <div id="root"></div>\n  <script type="module" src="/src/main.jsx"></script>\n</body>\n</html>\n`
    });
  } else if (frontend === 'vue') {
    files.push({
      path: 'src/App.vue',
      lang: 'html',
      category: 'Frontend',
      content: `<script setup>
async function handleSubmit(event) {
  const form = event.target.closest('form[data-bind-table]');
  if (!form) return;
  event.preventDefault();
  const table = form.dataset.bindTable;
  const payload = Object.fromEntries(new FormData(form).entries());
  await fetch(\`/api/\${table}\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  form.reset();
}
</script>

<template>
  <main id="top" @submit="handleSubmit">
${bodyMarkup}
  </main>
</template>

<style>
${cssContent}
</style>
`
    });
    files.push({
      path: 'src/main.js',
      lang: 'js',
      category: 'Frontend',
      content: `import { createApp } from 'vue';\nimport App from './App.vue';\n\ncreateApp(App).mount('#app');\n`
    });
    files.push({
      path: 'index.html',
      lang: 'html',
      category: 'Frontend',
      content: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${title}</title>\n${headIncludes}\n</head>\n<body>\n  <div id="app"></div>\n  <script type="module" src="/src/main.js"></script>\n</body>\n</html>\n`
    });
  } else if (frontend === 'svelte') {
    files.push({
      path: 'src/App.svelte',
      lang: 'html',
      category: 'Frontend',
      content: `<script>
  async function handleSubmit(event) {
    const form = event.target.closest('form[data-bind-table]');
    if (!form) return;
    event.preventDefault();
    const table = form.dataset.bindTable;
    const payload = Object.fromEntries(new FormData(form).entries());
    await fetch(\`/api/\${table}\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    form.reset();
  }
</script>

<main id="top" on:submit={handleSubmit}>
${bodyMarkup}
</main>

<style>
${cssContent}
</style>
`
    });
    files.push({
      path: 'src/main.js',
      lang: 'js',
      category: 'Frontend',
      content: `import { mount } from 'svelte';\nimport App from './App.svelte';\n\nmount(App, { target: document.getElementById('app') });\n`
    });
    files.push({
      path: 'index.html',
      lang: 'html',
      category: 'Frontend',
      content: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${title}</title>\n${headIncludes}\n</head>\n<body>\n  <div id="app"></div>\n  <script type="module" src="/src/main.js"></script>\n</body>\n</html>\n`
    });
  } else if (frontend === 'angular') {
    files.push({
      path: 'src/app/app.component.ts',
      lang: 'ts',
      category: 'Frontend',
      content: `import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = '${title.replace(/'/g, "\\'")}';

  async onSubmit(event: Event): Promise<void> {
    const target = event.target as HTMLElement | null;
    const form = target?.closest('form[data-bind-table]') as HTMLFormElement | null;
    if (!form) return;
    event.preventDefault();
    const table = form.dataset['bindTable'];
    const payload = Object.fromEntries(new FormData(form).entries());
    await fetch(\`/api/\${table}\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    form.reset();
  }
}
`
    });
    files.push({
      path: 'src/app/app.component.html',
      lang: 'html',
      category: 'Frontend',
      content: `<main id="top" (submit)="onSubmit($event)">\n${bodyMarkup}\n</main>\n`
    });
    files.push({ path: 'src/app/app.component.css', lang: 'css', category: 'Frontend', content: cssContent });
    files.push({
      path: 'src/main.ts',
      lang: 'ts',
      category: 'Frontend',
      content: `import { bootstrapApplication } from '@angular/platform-browser';\nimport { AppComponent } from './app/app.component';\n\nbootstrapApplication(AppComponent).catch((err) => console.error(err));\n`
    });
  }

  if (css === 'tailwind') {
    files.push({
      path: 'tailwind.config.js',
      lang: 'js',
      category: 'Frontend',
      content: `export default {\n  content: ['./index.html', './src/**/*.{html,js,jsx,ts,tsx,vue,svelte,astro}'],\n  theme: {\n    extend: {\n      fontFamily: {\n        heading: ['"${project.tokens?.headingFont || 'Inter'}"', 'sans-serif'],\n        body: ['"${project.tokens?.bodyFont || 'Inter'}"', 'sans-serif'],\n        mono: ['"${project.tokens?.monoFont || 'JetBrains Mono'}"', 'monospace']\n      }\n    }\n  },\n  plugins: []\n};\n`
    });
  }

  return files;
}

function mapSqlType(colType, dialect) {
  const map = {
    postgresql: {
      uuid: 'UUID',
      serial: 'BIGSERIAL',
      text: 'TEXT',
      varchar: 'VARCHAR(255)',
      email: 'VARCHAR(320)',
      integer: 'INTEGER',
      numeric: 'NUMERIC(12,2)',
      boolean: 'BOOLEAN',
      timestamp: 'TIMESTAMPTZ',
      jsonb: 'JSONB'
    },
    mysql: {
      uuid: 'CHAR(36)',
      serial: 'BIGINT UNSIGNED AUTO_INCREMENT',
      text: 'TEXT',
      varchar: 'VARCHAR(255)',
      email: 'VARCHAR(320)',
      integer: 'INT',
      numeric: 'DECIMAL(12,2)',
      boolean: 'TINYINT(1)',
      timestamp: 'TIMESTAMP',
      jsonb: 'JSON'
    },
    mariadb: {
      uuid: 'UUID',
      serial: 'BIGINT UNSIGNED AUTO_INCREMENT',
      text: 'TEXT',
      varchar: 'VARCHAR(255)',
      email: 'VARCHAR(320)',
      integer: 'INT',
      numeric: 'DECIMAL(12,2)',
      boolean: 'BOOLEAN',
      timestamp: 'TIMESTAMP',
      jsonb: 'LONGTEXT CHECK (JSON_VALID(value))'
    }
  };
  const d = map[dialect] || map.postgresql;
  return d[colType] || 'TEXT';
}

export function generateSqlSchema(schema, dialect = 'postgresql', includeRls = false) {
  const isPg = dialect === 'postgresql' || dialect === 'supabase';
  const header = `-- Generated by Refactor (${dialect.toUpperCase()})\n` +
    (isPg ? `CREATE EXTENSION IF NOT EXISTS "pgcrypto";\n\n` : '');

  const blocks = (schema || []).map((table) => {
    const tName = safeIdent(table.name);
    const lines = (table.columns || []).map((col) => {
      const cName = safeIdent(col.name);
      let sqlType = mapSqlType(col.type, isPg ? 'postgresql' : dialect);
      if (dialect === 'mariadb' && col.type === 'jsonb') {
        sqlType = 'JSON';
      }
      const parts = [`  ${cName} ${sqlType}`];
      if (col.pk) parts.push('PRIMARY KEY');
      if (!col.nullable && !col.pk) parts.push('NOT NULL');
      if (col.unique && !col.pk) parts.push('UNIQUE');
      if (col.defaultVal) {
        let def = col.defaultVal;
        if (!isPg && def === 'gen_random_uuid()') {
          def = dialect === 'mariadb' ? 'UUID()' : '(UUID())';
        }
        parts.push(`DEFAULT ${def}`);
      }
      if (col.references && col.references.includes('.')) {
        const [refTable, refCol] = col.references.split('.');
        parts.push(`REFERENCES ${safeIdent(refTable)}(${safeIdent(refCol)}) ON DELETE SET NULL`);
      }
      return parts.join(' ');
    });

    if (table.timestamps) {
      if (isPg) {
        lines.push('  created_at TIMESTAMPTZ NOT NULL DEFAULT now()');
        lines.push('  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()');
      } else {
        lines.push('  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP');
        lines.push('  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
      }
    }

    const suffix = isPg ? ';' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;';
    let sql = `CREATE TABLE IF NOT EXISTS ${tName} (\n${lines.join(',\n')}\n)${suffix}`;

    if (includeRls && table.rls) {
      sql += `\n\nALTER TABLE ${tName} ENABLE ROW LEVEL SECURITY;`;
      sql += `\nCREATE POLICY "Public read ${tName}" ON ${tName}\n  FOR SELECT USING (true);`;
      sql += `\nCREATE POLICY "Authenticated insert ${tName}" ON ${tName}\n  FOR INSERT WITH CHECK (auth.role() IN ('anon', 'authenticated'));`;
    }
    return sql;
  });

  return header + (blocks.length ? blocks.join('\n\n') : '-- Add tables in Data & DB to generate schema DDL.') + '\n';
}

export function generatePocketBaseSchema(schema) {
  const pbTypeMap = {
    uuid: 'text',
    serial: 'number',
    text: 'text',
    varchar: 'text',
    email: 'email',
    integer: 'number',
    numeric: 'number',
    boolean: 'bool',
    timestamp: 'date',
    jsonb: 'json'
  };

  const collections = (schema || []).map((table) => ({
    name: safeIdent(table.name),
    type: 'base',
    system: false,
    schema: (table.columns || [])
      .filter((c) => !c.pk)
      .map((col) => ({
        name: safeIdent(col.name),
        type: pbTypeMap[col.type] || 'text',
        required: !col.nullable,
        unique: Boolean(col.unique),
        options: {}
      })),
    listRule: table.rls ? '@request.auth.id != ""' : '',
    viewRule: table.rls ? '@request.auth.id != ""' : '',
    createRule: '',
    updateRule: '@request.auth.id != ""',
    deleteRule: '@request.auth.id != ""'
  }));

  return JSON.stringify(collections, null, 2) + '\n';
}

export function generateFirestoreRules(schema) {
  const rules = (schema || [])
    .map((table) => {
      const colName = safeIdent(table.name);
      const readRule = table.rls ? 'request.auth != null' : 'true';
      const writeRule = table.rls ? 'request.auth != null' : 'request.resource.data.keys().size() > 0';
      return `    match /${colName}/{docId} {\n      allow read: if ${readRule};\n      allow create: if ${writeRule};\n      allow update, delete: if request.auth != null;\n    }`;
    })
    .join('\n\n');

  return `rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n${rules || '    match /{document=**} { allow read, write: if false; }'}\n  }\n}\n`;
}

function generateDatabaseFiles(project) {
  const { database } = project.stack;
  const schema = project.schema || [];
  const deploy = project.deploy || {};
  const files = [];

  if (database === 'postgresql') {
    files.push({ path: 'database/schema.sql', lang: 'sql', category: 'Database', content: generateSqlSchema(schema, 'postgresql', false) });
  } else if (database === 'mysql') {
    files.push({ path: 'database/schema.sql', lang: 'sql', category: 'Database', content: generateSqlSchema(schema, 'mysql', false) });
  } else if (database === 'mariadb') {
    files.push({ path: 'database/schema.sql', lang: 'sql', category: 'Database', content: generateSqlSchema(schema, 'mariadb', false) });
  } else if (database === 'supabase') {
    files.push({
      path: 'supabase/migrations/20260101000000_init.sql',
      lang: 'sql',
      category: 'Database',
      content: generateSqlSchema(schema, 'supabase', true)
    });
    files.push({
      path: 'src/lib/supabaseClient.js',
      lang: 'js',
      category: 'Database',
      content: `import { createClient } from '@supabase/supabase-js';\n\nconst supabaseUrl = import.meta.env?.VITE_SUPABASE_URL || '${deploy.supabase?.url || 'https://YOUR_PROJECT.supabase.co'}';\nconst supabaseKey = import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY || '${deploy.supabase?.anonKey || 'YOUR_PUBLISHABLE_KEY'}';\n\nexport const supabase = createClient(supabaseUrl, supabaseKey);\n`
    });
  } else if (database === 'pocketbase') {
    files.push({
      path: 'pocketbase/pb_schema.json',
      lang: 'json',
      category: 'Database',
      content: generatePocketBaseSchema(schema)
    });
    files.push({
      path: 'src/lib/pocketbaseClient.js',
      lang: 'js',
      category: 'Database',
      content: `import PocketBase from 'pocketbase';\n\nexport const pb = new PocketBase(import.meta.env?.VITE_POCKETBASE_URL || '${deploy.pocketbase?.url || 'http://127.0.0.1:8090'}');\n`
    });
  } else if (database === 'firebase') {
    files.push({
      path: 'firestore.rules',
      lang: 'js',
      category: 'Database',
      content: generateFirestoreRules(schema)
    });
    files.push({
      path: 'firestore.indexes.json',
      lang: 'json',
      category: 'Database',
      content: JSON.stringify({ indexes: [], fieldOverrides: [] }, null, 2) + '\n'
    });
    files.push({
      path: 'src/lib/firebaseClient.js',
      lang: 'js',
      category: 'Database',
      content: `import { initializeApp } from 'firebase/app';\nimport { getFirestore, collection, addDoc, getDocs, serverTimestamp } from 'firebase/firestore';\n\nconst firebaseConfig = {\n  apiKey: import.meta.env?.VITE_FIREBASE_API_KEY || 'YOUR_API_KEY',\n  authDomain: '${deploy.firebase?.projectId || 'refactor-app'}.firebaseapp.com',\n  projectId: '${deploy.firebase?.projectId || 'refactor-app'}'\n};\n\nexport const app = initializeApp(firebaseConfig);\nexport const db = getFirestore(app);\nexport { collection, addDoc, getDocs, serverTimestamp };\n`
    });
  }

  return files;
}

function generateBackendFiles(project) {
  const { backend, database } = project.stack;
  const schema = project.schema || [];
  const files = [];

  if (backend === 'express') {
    const dbImport =
      database === 'postgresql' || database === 'supabase'
        ? `import pg from 'pg';\nconst pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });\nconst query = (sql, params = []) => pool.query(sql, params).then((r) => r.rows);`
        : database === 'mysql' || database === 'mariadb'
        ? `import mysql from 'mysql2/promise';\nconst pool = mysql.createPool(process.env.DATABASE_URL);\nconst query = async (sql, params = []) => (await pool.execute(sql, params))[0];`
        : `// In-memory store fallback when no SQL database is attached\nconst memoryDb = new Map();`;

    const routes = schema
      .map((table) => {
        const t = safeIdent(table.name);
        const editableCols = (table.columns || []).filter((c) => !c.pk).map((c) => safeIdent(c.name));
        const colList = editableCols.join(', ');
        const pgPlaceholders = editableCols.map((_, idx) => `$${idx + 1}`).join(', ');
        const myPlaceholders = editableCols.map(() => '?').join(', ');
        const bodyExtract = editableCols.map((c) => `req.body.${c} ?? null`).join(', ');

        if (database === 'postgresql' || database === 'supabase') {
          return `router.get('/${t}', async (_req, res, next) => {\n  try {\n    const rows = await query('SELECT * FROM ${t} ORDER BY created_at DESC LIMIT 50');\n    res.json({ data: rows });\n  } catch (err) { next(err); }\n});\n\nrouter.post('/${t}', async (req, res, next) => {\n  try {\n    const rows = await query(\n      'INSERT INTO ${t} (${colList}) VALUES (${pgPlaceholders}) RETURNING *',\n      [${bodyExtract}]\n    );\n    res.status(201).json({ data: rows[0] });\n  } catch (err) { next(err); }\n});`;
        }
        if (database === 'mysql' || database === 'mariadb') {
          return `router.get('/${t}', async (_req, res, next) => {\n  try {\n    const rows = await query('SELECT * FROM ${t} LIMIT 50');\n    res.json({ data: rows });\n  } catch (err) { next(err); }\n});\n\nrouter.post('/${t}', async (req, res, next) => {\n  try {\n    await query('INSERT INTO ${t} (${colList}) VALUES (${myPlaceholders})', [${bodyExtract}]);\n    res.status(201).json({ ok: true });\n  } catch (err) { next(err); }\n});`;
        }
        return `router.get('/${t}', (_req, res) => {\n  res.json({ data: memoryDb.get('${t}') || [] });\n});\n\nrouter.post('/${t}', (req, res) => {\n  const list = memoryDb.get('${t}') || [];\n  const record = { id: crypto.randomUUID(), ...req.body, created_at: new Date().toISOString() };\n  list.unshift(record);\n  memoryDb.set('${t}', list);\n  res.status(201).json({ data: record });\n});`;
      })
      .join('\n\n');

    files.push({
      path: 'server/index.js',
      lang: 'js',
      category: 'Backend',
      content: `import express from 'express';
import cors from 'cors';
import apiRouter from './routes/api.js';

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: '${database}', timestamp: new Date().toISOString() });
});

app.use('/api', apiRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(\`Refactor Express server running on http://localhost:\${PORT}\`);
});
`
    });
    files.push({
      path: 'server/routes/api.js',
      lang: 'js',
      category: 'Backend',
      content: `import { Router } from 'express';
import crypto from 'node:crypto';

const router = Router();
${dbImport}

${routes || '// Define tables in Data & DB to generate REST CRUD routes.'}

export default router;
`
    });
  } else if (backend === 'laravel') {
    const laravelMap = {
      uuid: 'uuid',
      serial: 'id',
      text: 'text',
      varchar: 'string',
      email: 'string',
      integer: 'integer',
      numeric: 'decimal',
      boolean: 'boolean',
      timestamp: 'timestamp',
      jsonb: 'json'
    };

    const upSchemas = schema
      .map((table) => {
        const t = safeIdent(table.name);
        const cols = (table.columns || [])
          .map((c) => {
            const fn = laravelMap[c.type] || 'string';
            let line = c.type === 'serial' && c.pk
              ? `            $table->id();`
              : `            $table->${fn}('${safeIdent(c.name)}')${c.pk ? '->primary()' : ''}${c.nullable ? '->nullable()' : ''}${c.unique && !c.pk ? '->unique()' : ''};`;
            return line;
          })
          .join('\n');
        return `        Schema::create('${t}', function (Blueprint $table) {\n${cols}${table.timestamps ? '\n            $table->timestamps();' : ''}\n        });`;
      })
      .join('\n\n');

    const downSchemas = [...schema]
      .reverse()
      .map((t) => `        Schema::dropIfExists('${safeIdent(t.name)}');`)
      .join('\n');

    files.push({
      path: 'database/migrations/2026_01_01_000001_create_studio_tables.php',
      lang: 'php',
      category: 'Backend',
      content: `<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration {
    public function up(): void
    {
${upSchemas}
    }

    public function down(): void
    {
${downSchemas}
    }
};
`
    });

    const routeLines = schema
      .map((t) => {
        const name = safeIdent(t.name);
        return `Route::get('/${name}', [StudioResourceController::class, 'index'])->defaults('table', '${name}');\nRoute::post('/${name}', [StudioResourceController::class, 'store'])->defaults('table', '${name}');`;
      })
      .join('\n');

    files.push({
      path: 'routes/api.php',
      lang: 'php',
      category: 'Backend',
      content: `<?php

use Illuminate\\Support\\Facades\\Route;
use App\\Http\\Controllers\\StudioResourceController;

Route::get('/health', fn () => response()->json(['status' => 'ok']));
${routeLines}
`
    });

    const allowedMap = schema
      .map((t) => {
        const cols = (t.columns || []).filter((c) => !c.pk).map((c) => `'${safeIdent(c.name)}'`).join(', ');
        return `        '${safeIdent(t.name)}' => [${cols}],`;
      })
      .join('\n');

    files.push({
      path: 'app/Http/Controllers/StudioResourceController.php',
      lang: 'php',
      category: 'Backend',
      content: `<?php

namespace App\\Http\\Controllers;

use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\DB;

class StudioResourceController extends Controller
{
    private const ALLOWED_COLUMNS = [
${allowedMap}
    ];

    public function index(string $table): JsonResponse
    {
        abort_unless(isset(self::ALLOWED_COLUMNS[$table]), 404);
        $rows = DB::table($table)->limit(50)->get();
        return response()->json(['data' => $rows]);
    }

    public function store(Request $request, string $table): JsonResponse
    {
        abort_unless(isset(self::ALLOWED_COLUMNS[$table]), 404);
        $payload = $request->only(self::ALLOWED_COLUMNS[$table]);
        DB::table($table)->insert($payload);
        return response()->json(['ok' => true, 'data' => $payload], 201);
    }
}
`
    });

    files.push({
      path: 'composer.json',
      lang: 'json',
      category: 'Backend',
      content: JSON.stringify(
        {
          name: `refactor/${slugify(project.projectName)}`,
          type: 'project',
          require: { php: '^8.2', 'laravel/framework': '^11.0' },
          autoload: { 'psr-4': { 'App\\': 'app/' } }
        },
        null,
        2
      ) + '\n'
    });
  } else if (backend === 'php') {
    const driver = database === 'postgresql' || database === 'supabase' ? 'pgsql' : 'mysql';
    const allowedTablesPhp = schema
      .map((t) => {
        const cols = (t.columns || []).filter((c) => !c.pk).map((c) => `'${safeIdent(c.name)}'`).join(', ');
        return `    '${safeIdent(t.name)}' => [${cols}],`;
      })
      .join('\n');

    files.push({
      path: 'api/db.php',
      lang: 'php',
      category: 'Backend',
      content: `<?php
declare(strict_types=1);

function get_pdo(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $dsn = getenv('DB_DSN') ?: '${driver}:host=127.0.0.1;dbname=${safeIdent(project.projectName)}';
    $user = getenv('DB_USER') ?: 'root';
    $pass = getenv('DB_PASS') ?: '';
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    return $pdo;
}
`
    });

    files.push({
      path: 'api/index.php',
      lang: 'php',
      category: 'Backend',
      content: `<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/db.php';

$allowed = [
${allowedTablesPhp}
];

$path = trim(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH), '/');
$segments = explode('/', $path);
$resource = end($segments) ?: '';

if ($resource === 'health') {
    echo json_encode(['status' => 'ok', 'php' => PHP_VERSION]);
    exit;
}

if (!isset($allowed[$resource])) {
    http_response_code(404);
    echo json_encode(['error' => 'Unknown resource']);
    exit;
}

$pdo = get_pdo();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $stmt = $pdo->query("SELECT * FROM {$resource} LIMIT 50");
    echo json_encode(['data' => $stmt->fetchAll()]);
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input') ?: '{}', true) ?? [];
    $cols = array_values(array_intersect($allowed[$resource], array_keys($input)));
    if (empty($cols)) {
        http_response_code(422);
        echo json_encode(['error' => 'No valid fields provided']);
        exit;
    }
    $placeholders = implode(', ', array_fill(0, count($cols), '?'));
    $colSql = implode(', ', $cols);
    $stmt = $pdo->prepare("INSERT INTO {$resource} ({$colSql}) VALUES ({$placeholders})");
    $stmt->execute(array_map(fn ($c) => $input[$c], $cols));
    http_response_code(201);
    echo json_encode(['ok' => true]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
`
    });

    files.push({
      path: 'api/.htaccess',
      lang: 'toml',
      category: 'Backend',
      content: `RewriteEngine On\nRewriteCond %{REQUEST_FILENAME} !-f\nRewriteRule ^(.*)$ index.php [QSA,L]\n`
    });
  }

  return files;
}

export function generateDeployFiles(project, providerOverride = null) {
  const provider = providerOverride || project.deploy?.provider || 'vercel';
  const cfg = project.deploy || {};
  const { frontend, backend, database } = project.stack;
  const outDir = frontend === 'html' ? '.' : 'dist';
  const files = [];

  if (provider === 'vercel') {
    const v = cfg.vercel || {};
    const vercelJson = {
      name: slugify(v.projectName || project.projectName),
      cleanUrls: true,
      outputDirectory: frontend === 'html' ? '.' : (v.outputDir || 'dist'),
      ...(backend === 'express'
        ? { rewrites: [{ source: '/api/(.*)', destination: '/server/index.js' }] }
        : {})
    };
    files.push({ path: 'vercel.json', lang: 'json', category: 'Deploy', content: JSON.stringify(vercelJson, null, 2) + '\n' });
  } else if (provider === 'netlify') {
    const n = cfg.netlify || {};
    files.push({
      path: 'netlify.toml',
      lang: 'toml',
      category: 'Deploy',
      content: `[build]\n  publish = "${frontend === 'html' ? '.' : (n.publishDir || 'dist')}"\n${frontend !== 'html' ? `  command = "${n.buildCommand || 'npm run build'}"\n` : ''}\n[[headers]]\n  for = "/*"\n  [headers.values]\n    X-Frame-Options = "SAMEORIGIN"\n    X-Content-Type-Options = "nosniff"\n`
    });
    files.push({
      path: '_redirects',
      lang: 'toml',
      category: 'Deploy',
      content: backend !== 'none'
        ? `/api/*  https://api.example.com/:splat  200\n/*      /index.html                      200\n`
        : `/*  /index.html  200\n`
    });
  } else if (provider === 'amplify') {
    const a = cfg.amplify || {};
    files.push({
      path: 'amplify.yml',
      lang: 'yaml',
      category: 'Deploy',
      content: `version: 1
frontend:
  phases:
    preBuild:
      commands:
        - ${frontend === 'html' ? 'echo "Static build ready"' : 'npm ci'}
    build:
      commands:
        - ${frontend === 'html' ? 'echo "Zero build step"' : 'npm run build'}
  artifacts:
    baseDirectory: ${outDir}
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*
`
    });
    if (a.gen2 !== false) {
      const models = (project.schema || [])
        .map((t) => {
          const fields = (t.columns || [])
            .filter((c) => !c.pk)
            .map((c) => `    ${safeIdent(c.name)}: a.${c.type === 'integer' || c.type === 'numeric' ? 'integer' : c.type === 'boolean' ? 'boolean' : 'string'}()${!c.nullable ? '.required()' : ''},`)
            .join('\n');
          return `  ${toPascal(t.name)}: a.model({\n${fields}\n  }).authorization((allow) => [allow.publicApiKey()]),`;
        })
        .join('\n');
      files.push({
        path: 'amplify/data/resource.ts',
        lang: 'ts',
        category: 'Deploy',
        content: `import { type ClientSchema, a, defineData } from '@aws-amplify/backend';\n\nconst schema = a.schema({\n${models}\n});\n\nexport type Schema = ClientSchema<typeof schema>;\nexport const data = defineData({ schema, authorizationModes: { defaultAuthorizationMode: 'apiKey' } });\n`
      });
    }
  } else if (provider === 'cubepath') {
    const c = cfg.cubepath || {};
    const port = Number(c.port || 8080);
    const dockerfile =
      backend === 'express'
        ? `FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nEXPOSE ${port}\nENV PORT=${port}\nCMD ["node", "server/index.js"]\n`
        : backend === 'php' || backend === 'laravel'
        ? `FROM php:8.3-fpm-alpine\nRUN apk add --no-cache nginx && docker-php-ext-install pdo pdo_mysql pdo_pgsql\nWORKDIR /var/www/html\nCOPY . .\nCOPY deploy/nginx.conf /etc/nginx/http.d/default.conf\nEXPOSE ${port}\nCMD ["sh", "-c", "php-fpm -D && nginx -g 'daemon off;'"]\n`
        : `FROM nginx:1.27-alpine\nCOPY deploy/nginx.conf /etc/nginx/conf.d/default.conf\nCOPY ${outDir} /usr/share/nginx/html\nEXPOSE ${port}\n`;

    files.push({ path: 'Dockerfile', lang: 'toml', category: 'Deploy', content: dockerfile });
    files.push({
      path: 'deploy/nginx.conf',
      lang: 'toml',
      category: 'Deploy',
      content: `server {\n  listen ${port};\n  server_name ${c.domain || '_'};\n  root /usr/share/nginx/html;\n  index index.html;\n\n  gzip on;\n  gzip_types text/css application/javascript application/json image/svg+xml;\n\n  location / {\n    try_files $uri $uri/ /index.html;\n  }\n}\n`
    });
    files.push({
      path: 'deploy/cubepath-deploy.sh',
      lang: 'bash',
      category: 'Deploy',
      content: `#!/usr/bin/env bash\nset -euo pipefail\n\nIMAGE="${slugify(c.appName || project.projectName)}:latest"\nREGION="${c.region || 'eu-central-1'}"\nPORT="${port}"\n\ndocker build -t "$IMAGE" .\necho "Container image $IMAGE built for CubePath ($REGION, port $PORT)."\necho "Push to your CubePath registry and run:"\necho "  docker run -d --restart unless-stopped -p 80:$PORT --name ${slugify(c.appName || project.projectName)} $IMAGE"\n`
    });
  } else if (provider === 'firebase') {
    const f = cfg.firebase || {};
    files.push({
      path: 'firebase.json',
      lang: 'json',
      category: 'Deploy',
      content: JSON.stringify(
        {
          hosting: {
            site: f.site || slugify(project.projectName),
            public: frontend === 'html' ? '.' : (f.publicDir || 'dist'),
            ignore: ['firebase.json', '**/.*', '**/node_modules/**'],
            rewrites: [{ source: '**', destination: '/index.html' }]
          },
          firestore: {
            rules: 'firestore.rules',
            indexes: 'firestore.indexes.json'
          }
        },
        null,
        2
      ) + '\n'
    });
    files.push({
      path: '.firebaserc',
      lang: 'json',
      category: 'Deploy',
      content: JSON.stringify({ projects: { default: f.projectId || 'refactor-studio-prod' } }, null, 2) + '\n'
    });
    if (database !== 'firebase') {
      files.push({ path: 'firestore.rules', lang: 'js', category: 'Deploy', content: generateFirestoreRules(project.schema || []) });
    }
  } else if (provider === 'railway') {
    const r = cfg.railway || {};
    files.push({
      path: 'railway.toml',
      lang: 'toml',
      category: 'Deploy',
      content: `[build]\nbuilder = "NIXPACKS"\n\n[deploy]\nstartCommand = "${backend === 'express' ? 'node server/index.js' : (r.startCommand || 'npx serve -s . -l $PORT')}"\nhealthcheckPath = "${r.healthcheckPath || '/'}"\nrestartPolicyType = "ON_FAILURE"\n`
    });
    files.push({
      path: 'nixpacks.toml',
      lang: 'toml',
      category: 'Deploy',
      content: `[phases.setup]\nnixPkgs = [${backend === 'php' || backend === 'laravel' ? '"php83", "composer"' : '"nodejs_22"'}]\n\n[start]\ncmd = "${backend === 'express' ? 'node server/index.js' : 'npx serve -s . -l $PORT'}"\n`
    });
  } else if (provider === 'supabase') {
    if (database !== 'supabase') {
      files.push({
        path: 'supabase/migrations/20260101000000_init.sql',
        lang: 'sql',
        category: 'Deploy',
        content: generateSqlSchema(project.schema || [], 'supabase', true)
      });
    }
    files.push({
      path: 'supabase/config.toml',
      lang: 'toml',
      category: 'Deploy',
      content: `project_id = "${cfg.supabase?.projectRef || slugify(project.projectName)}"\n\n[api]\nenabled = true\nport = 54321\nschemas = ["${cfg.supabase?.schema || 'public'}"]\n`
    });
  } else if (provider === 'pocketbase') {
    if (database !== 'pocketbase') {
      files.push({
        path: 'pocketbase/pb_schema.json',
        lang: 'json',
        category: 'Deploy',
        content: generatePocketBaseSchema(project.schema || [])
      });
    }
    files.push({
      path: 'pocketbase/README.md',
      lang: 'md',
      category: 'Deploy',
      content: `# PocketBase Setup\n\n1. Start PocketBase: \`./pocketbase serve\`\n2. Open Admin UI at \`${cfg.pocketbase?.url || 'http://127.0.0.1:8090'}/_/\`\n3. Go to **Settings → Import collections** and load \`pocketbase/pb_schema.json\`.\n`
    });
  }

  return files;
}

function generateManifestFiles(project) {
  const { frontend, css, backend, database } = project.stack;
  const files = [];

  const deps = {};
  const devDeps = {};
  const scripts = {};

  if (frontend === 'react') {
    deps.react = '^19.0.0';
    deps['react-dom'] = '^19.0.0';
    devDeps.vite = '^6.0.0';
    devDeps['@vitejs/plugin-react'] = '^4.3.0';
    scripts.dev = 'vite';
    scripts.build = 'vite build';
  } else if (frontend === 'vue') {
    deps.vue = '^3.5.0';
    devDeps.vite = '^6.0.0';
    devDeps['@vitejs/plugin-vue'] = '^5.2.0';
    scripts.dev = 'vite';
    scripts.build = 'vite build';
  } else if (frontend === 'svelte') {
    deps.svelte = '^5.0.0';
    devDeps.vite = '^6.0.0';
    devDeps['@sveltejs/vite-plugin-svelte'] = '^5.0.0';
    scripts.dev = 'vite';
    scripts.build = 'vite build';
  } else if (frontend === 'astro') {
    deps.astro = '^5.0.0';
    scripts.dev = 'astro dev';
    scripts.build = 'astro build';
  } else if (frontend === 'angular') {
    deps['@angular/core'] = '^19.0.0';
    deps['@angular/common'] = '^19.0.0';
    deps['@angular/platform-browser'] = '^19.0.0';
    scripts.start = 'ng serve';
    scripts.build = 'ng build';
  } else {
    scripts.dev = 'npx serve .';
  }

  if (css === 'tailwind') devDeps.tailwindcss = '^3.4.0';
  if (css === 'bootstrap') deps.bootstrap = '^5.3.3';
  if (css === 'materialize') deps['materialize-css'] = '^1.0.0';

  if (backend === 'express') {
    deps.express = '^4.21.0';
    deps.cors = '^2.8.5';
    scripts.start = 'node server/index.js';
  }
  if (database === 'postgresql') deps.pg = '^8.13.0';
  if (database === 'mysql' || database === 'mariadb') deps.mysql2 = '^3.11.0';
  if (database === 'supabase') deps['@supabase/supabase-js'] = '^2.48.0';
  if (database === 'pocketbase') deps.pocketbase = '^0.25.0';
  if (database === 'firebase') deps.firebase = '^11.0.0';

  files.push({
    path: 'package.json',
    lang: 'json',
    category: 'Config',
    content: JSON.stringify(
      {
        name: slugify(project.projectName),
        version: '1.0.0',
        private: true,
        type: 'module',
        scripts,
        dependencies: deps,
        ...(Object.keys(devDeps).length ? { devDependencies: devDeps } : {})
      },
      null,
      2
    ) + '\n'
  });

  const envLines = ['# Generated by Refactor'];
  if (database === 'postgresql') envLines.push('DATABASE_URL=postgres://postgres:password@localhost:5432/app');
  if (database === 'mysql') envLines.push('DATABASE_URL=mysql://root:password@localhost:3306/app');
  if (database === 'mariadb') envLines.push('DATABASE_URL=mysql://root:password@localhost:3306/app');
  if (database === 'supabase') {
    envLines.push(`VITE_SUPABASE_URL=${project.deploy?.supabase?.url || 'https://your-ref.supabase.co'}`);
    envLines.push(`VITE_SUPABASE_PUBLISHABLE_KEY=${project.deploy?.supabase?.anonKey || 'your-publishable-key'}`);
  }
  if (database === 'pocketbase') {
    envLines.push(`VITE_POCKETBASE_URL=${project.deploy?.pocketbase?.url || 'http://127.0.0.1:8090'}`);
  }
  if (database === 'firebase') {
    envLines.push('VITE_FIREBASE_API_KEY=your-firebase-api-key');
    envLines.push(`VITE_FIREBASE_PROJECT_ID=${project.deploy?.firebase?.projectId || 'refactor-app'}`);
  }
  if (backend === 'express') envLines.push('PORT=3001');
  if (envLines.length > 1) {
    files.push({ path: '.env.example', lang: 'toml', category: 'Config', content: envLines.join('\n') + '\n' });
  }

  return files;
}

/**
 * Compile the full multi-file project output for the active stack and deploy provider.
 * @param {object} project
 * @returns {Array<{ path: string, lang: string, category: string, content: string }>}
 */
export function compileProject(project) {
  const seen = new Set();
  const combined = [
    ...generateFrontendFiles(project),
    ...generateBackendFiles(project),
    ...generateDatabaseFiles(project),
    ...generateDeployFiles(project),
    ...generateManifestFiles(project)
  ];

  // Deduplicate by path keeping the first authoritative generator
  return combined.filter((file) => {
    if (seen.has(file.path)) return false;
    seen.add(file.path);
    return true;
  });
}

/**
 * Generate a standalone HTML document for the Live Preview <dialog> iframe.
 * @param {object} project
 * @returns {string}
 */
export function renderPreviewHtml(project) {
  const fontsHref = buildGoogleFontsHref(collectUsedFonts(project));
  const availableIds = collectSectionIds(project.nodes || []);
  const bodyMarkup = (project.nodes || [])
    .map((n) => renderNodeHtml(n, 'vanilla', '  ', availableIds))
    .filter(Boolean)
    .join('\n\n');
  const cssContent = generateBaseCss(project, 'vanilla');
  const title = escapeHtml(project.tokens?.pageTitle || project.projectName || 'Refactor Preview');
  const fallbackScript = `<script>document.querySelectorAll('img').forEach(i=>{i.onerror=()=>{i.onerror=null;i.src=${JSON.stringify(FALLBACK_SVG_IMAGE)};}});document.querySelectorAll('form').forEach(f=>{f.addEventListener('submit',e=>{e.preventDefault();const b=f.querySelector('button[type="submit"]');if(b){const prev=b.textContent;b.textContent='Submitted (Preview)';setTimeout(()=>b.textContent=prev,1800);}});});</script>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="${fontsHref}" />
  <style>${cssContent}</style>
</head>
<body>
  <main id="top">
${bodyMarkup}
  </main>
  ${fallbackScript}
</body>
</html>`;
}

/**
 * Lightweight deterministic syntax highlighter with matte studio palette classes.
 * Escapes all HTML safely before wrapping tokens.
 * @param {string} source
 * @param {string} lang
 * @returns {string}
 */
export function highlightCode(source, lang = 'js') {
  const esc = escapeHtml(source || '');
  if (lang === 'html') {
    return esc.replace(
      /(&lt;!--[\s\S]*?--&gt;)|(&lt;\/?)([a-zA-Z0-9-]+)|(\s)([a-zA-Z0-9:-]+)(=)(&quot;[^&]*?&quot;)/g,
      (m, comment, open, tag, ws, attr, eq, val) => {
        if (comment) return `<span class="tok-comment">${comment}</span>`;
        if (tag) return `${open}<span class="tok-tag">${tag}</span>`;
        if (attr) return `${ws}<span class="tok-attr">${attr}</span>${eq}<span class="tok-string">${val}</span>`;
        return m;
      }
    );
  }
  if (lang === 'css') {
    return esc.replace(
      /(\/\*[\s\S]*?\*\/)|([.#@]?[a-zA-Z0-9_-]+)(\s*\{)|(--?[a-zA-Z0-9-]+)(\s*:)|(#[0-9a-fA-F]{3,8}|\b\d+(?:\.\d+)?(?:px|rem|em|%|vw|vh|s)?\b)/g,
      (m, comment, sel, brace, prop, colon, num) => {
        if (comment) return `<span class="tok-comment">${comment}</span>`;
        if (sel) return `<span class="tok-tag">${sel}</span>${brace}`;
        if (prop) return `<span class="tok-attr">${prop}</span>${colon}`;
        if (num) return `<span class="tok-num">${num}</span>`;
        return m;
      }
    );
  }
  if (lang === 'json') {
    return esc.replace(
      /(&quot;[^&]*?&quot;)(\s*:)|(&quot;[^&]*?&quot;)|\b(true|false|null)\b|(-?\b\d+(?:\.\d+)?\b)/g,
      (m, key, colon, str, kw, num) => {
        if (key) return `<span class="tok-attr">${key}</span>${colon}`;
        if (str) return `<span class="tok-string">${str}</span>`;
        if (kw) return `<span class="tok-kw">${kw}</span>`;
        if (num) return `<span class="tok-num">${num}</span>`;
        return m;
      }
    );
  }
  if (lang === 'sql') {
    return esc.replace(
      /(--[^\n]*)|(&#39;[^&#]*?&#39;)|\b(CREATE|TABLE|IF|NOT|EXISTS|EXTENSION|PRIMARY|KEY|NULL|UNIQUE|DEFAULT|REFERENCES|ON|DELETE|SET|ALTER|ENABLE|ROW|LEVEL|SECURITY|POLICY|FOR|SELECT|INSERT|USING|WITH|CHECK|IN|UUID|BIGSERIAL|TEXT|VARCHAR|INTEGER|NUMERIC|BOOLEAN|TIMESTAMPTZ|JSONB|TIMESTAMP|INT|CHAR|DECIMAL|ENGINE|CHARSET|COLLATE)\b/g,
      (m, comment, str, kw) => {
        if (comment) return `<span class="tok-comment">${comment}</span>`;
        if (str) return `<span class="tok-string">${str}</span>`;
        if (kw) return `<span class="tok-kw">${kw}</span>`;
        return m;
      }
    );
  }
  // JS / TS / PHP / TOML / YAML / Bash — single-pass so keywords like "class" never corrupt <span> tags
  return esc.replace(
    /(\/\/[^\n]*|#[^\n]*)|(&quot;[^&\n]*?&quot;|&#39;[^&\n]*?&#39;|`[^`]*?`)|\b(import|export|from|default|const|let|var|function|async|await|return|if|else|try|catch|new|class|interface|type|extends|public|private|namespace|use|strict_types|declare|echo|exit|true|false|null)\b|\b(\d+(?:\.\d+)?)\b/g,
    (m, comment, str, kw, num) => {
      if (comment) return `<span class="tok-comment">${comment}</span>`;
      if (str) return `<span class="tok-string">${str}</span>`;
      if (kw) return `<span class="tok-kw">${kw}</span>`;
      if (num) return `<span class="tok-num">${num}</span>`;
      return m;
    }
  );
}
