/**
 * Element factories & zero-slop starter templates for Refactor.
 * Every node follows a uniform tree structure compatible with the Canvas renderer,
 * Figma/Affinity Inspector, Layers tree, Data Binding, and Multi-Stack Codegen.
 */

let idCounter = 1;

export function uid(prefix = 'node') {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${idCounter.toString(36)}`;
}

export function defaultStyle(overrides = {}) {
  return {
    display: 'block',
    flexDirection: 'column',
    alignItems: 'stretch',
    justifyContent: 'flex-start',
    gridTemplateColumns: '',
    gap: 20,
    paddingTop: 56,
    paddingRight: 48,
    paddingBottom: 56,
    paddingLeft: 48,
    width: '100%',
    maxWidth: '1200px',
    fontFamily: '',
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 1.55,
    letterSpacing: 0,
    color: '#141414',
    textAlign: 'left',
    backgroundColor: '#ffffff',
    borderWidth: 0,
    borderColor: '#e5e5e5',
    borderRadius: 0,
    opacity: 1,
    boxShadow: 'none',
    objectFit: 'cover',
    aspectRatio: '16 / 10',
    ...overrides
  };
}

export function defaultBinding(overrides = {}) {
  return {
    enabled: false,
    table: '',
    mode: 'list', // 'list' | 'single' | 'create' | 'auth'
    limit: 6,
    orderBy: 'created_at',
    fieldMap: {},
    ...overrides
  };
}

export const ELEMENT_CATALOG = [
  // Layout Sections
  { type: 'navbar', group: 'Sections', label: 'Navbar', hint: 'Top navigation bar + CTA', icon: 'nav' },
  { type: 'hero', group: 'Sections', label: 'Hero', hint: 'Headline, copy, actions & visual', icon: 'hero' },
  { type: 'features', group: 'Sections', label: 'Feature Grid', hint: '3-column structured feature list', icon: 'grid' },
  { type: 'split', group: 'Sections', label: 'Split Media', hint: 'Two-column text & photography', icon: 'split' },
  { type: 'pricing', group: 'Sections', label: 'Pricing', hint: 'Transparent 3-tier pricing table', icon: 'pricing' },
  { type: 'gallery', group: 'Sections', label: 'Gallery', hint: 'Editorial image showcase grid', icon: 'gallery' },
  { type: 'contact', group: 'Sections', label: 'Contact Form', hint: 'Database-bindable lead form', icon: 'form' },
  { type: 'footer', group: 'Sections', label: 'Footer', hint: 'Multi-column sitemap & legal', icon: 'footer' },
  // Basic Components
  { type: 'heading', group: 'Components', label: 'Heading', hint: 'Display or section title', icon: 'heading' },
  { type: 'text', group: 'Components', label: 'Text', hint: 'Body paragraph block', icon: 'text' },
  { type: 'button', group: 'Components', label: 'Button', hint: 'Solid or outline action link', icon: 'button' },
  { type: 'image', group: 'Components', label: 'Image', hint: 'Responsive photographic frame', icon: 'image' },
  { type: 'card', group: 'Components', label: 'Card', hint: 'Bordered content container', icon: 'card' },
  { type: 'badge', group: 'Components', label: 'Badge', hint: 'Inline label or status tag', icon: 'badge' },
  { type: 'divider', group: 'Components', label: 'Divider', hint: 'Horizontal 1px rule', icon: 'divider' }
];

export const SECTION_TYPES = new Set([
  'navbar',
  'hero',
  'features',
  'split',
  'pricing',
  'gallery',
  'contact',
  'footer'
]);

/**
 * Create a new canvas node of the specified type.
 * @param {string} type
 * @param {object} [overrides]
 */
export function createNode(type, overrides = {}) {
  const presets = {
    navbar: {
      name: 'Navbar',
      content: {
        brand: 'Monograph',
        links: ['Work', 'Capabilities', 'Pricing', 'Contact'],
        ctaLabel: 'Start Project',
        ctaHref: '#contact'
      },
      style: defaultStyle({
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 18,
        paddingRight: 48,
        paddingBottom: 18,
        paddingLeft: 48,
        borderWidth: 1,
        borderColor: '#eaeaea',
        backgroundColor: '#ffffff'
      })
    },
    hero: {
      name: 'Hero Section',
      content: {
        eyebrow: 'ISSUE 04 — EDITORIAL SYSTEMS',
        title: 'Calm digital architecture for modern publishers.',
        subtitle: 'Structured typographic grids, responsive components, and clean multi-stack source output built without runtime bloat.',
        primaryCta: 'View Archive',
        primaryHref: '#gallery',
        secondaryCta: 'Specifications',
        secondaryHref: '#features',
        imageSrc: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=85',
        imageAlt: 'Sunlit concrete architectural interior'
      },
      style: defaultStyle({
        display: 'flex',
        flexDirection: 'column',
        gap: 28,
        paddingTop: 72,
        paddingRight: 48,
        paddingBottom: 72,
        paddingLeft: 48,
        fontSize: 48,
        lineHeight: 1.08,
        letterSpacing: -0.025,
        backgroundColor: '#ffffff'
      })
    },
    features: {
      name: 'Feature Grid',
      content: {
        eyebrow: 'CAPABILITIES',
        title: 'Built for disciplined teams',
        subtitle: 'Every visual token maps cleanly to standard CSS custom properties and portable framework components.',
        items: [
          {
            tag: '01',
            title: 'Semantic Layout Tree',
            description: 'Sections and primitives compile to readable markup across HTML, React, Vue, Astro, Svelte, and Angular.'
          },
          {
            tag: '02',
            title: 'Schema-First Data Bindings',
            description: 'Connect tables directly to sections and forms to generate SQL migrations, RLS policies, and REST handlers.'
          },
          {
            tag: '03',
            title: 'Zero Vendor Lock-In',
            description: 'Export a complete multi-file ZIP archive ready for Vercel, Netlify, Amplify, Railway, Firebase, or bare VPS.'
          }
        ]
      },
      style: defaultStyle({
        display: 'grid',
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        gap: 24,
        paddingTop: 72,
        paddingRight: 48,
        paddingBottom: 72,
        paddingLeft: 48,
        backgroundColor: '#f8f8f7'
      })
    },
    split: {
      name: 'Split Media',
      content: {
        eyebrow: 'STUDIO WORKFLOW',
        title: 'Proportionate typography paired with crisp spatial grids.',
        body: 'Fine-tune padding, column tracks, type scale, and image framing directly on the canvas. Double-click any copy block to edit inline while watching generated code stay synchronized.',
        ctaLabel: 'Inspect Tokens',
        ctaHref: '#pricing',
        imageSrc: 'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&w=1400&q=85',
        imageAlt: 'Minimal desk workspace',
        imagePosition: 'right'
      },
      style: defaultStyle({
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        alignItems: 'center',
        gap: 48,
        paddingTop: 72,
        paddingRight: 48,
        paddingBottom: 72,
        paddingLeft: 48,
        backgroundColor: '#ffffff'
      })
    },
    pricing: {
      name: 'Pricing Table',
      content: {
        eyebrow: 'LICENSING',
        title: 'Clear, predictable plans',
        subtitle: 'Export clean source code at any tier with zero recurring runtime fees.',
        plans: [
          {
            name: 'Independent',
            price: '$0',
            period: '/mo',
            description: 'For solo designers and personal web publications.',
            features: ['Unlimited static exports', 'All 6 frontend compilers', 'Local JSON project files'],
            ctaLabel: 'Start Free',
            featured: false
          },
          {
            name: 'Studio',
            price: '$29',
            period: '/mo',
            description: 'For client practices shipping full-stack web applications.',
            features: ['Visual DB & RLS schema designer', 'Express, Laravel & PHP backends', '8 cloud deployment configs'],
            ctaLabel: 'Select Studio',
            featured: true
          },
          {
            name: 'Enterprise',
            price: '$99',
            period: '/mo',
            description: 'For design systems teams standardizing multi-brand stacks.',
            features: ['Custom design token presets', 'Self-hosted CubePath & Docker', 'Dedicated onboarding SLA'],
            ctaLabel: 'Contact Sales',
            featured: false
          }
        ]
      },
      style: defaultStyle({
        display: 'grid',
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        gap: 24,
        paddingTop: 72,
        paddingRight: 48,
        paddingBottom: 72,
        paddingLeft: 48,
        backgroundColor: '#ffffff'
      })
    },
    gallery: {
      name: 'Gallery Grid',
      content: {
        eyebrow: 'ARCHIVE',
        title: 'Selected Editions',
        subtitle: 'Architectural studies and material objects documented in natural light.',
        items: [
          {
            imageSrc: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80',
            caption: '01 / Concrete Facade, Zurich',
            meta: '2026'
          },
          {
            imageSrc: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
            caption: '02 / Pavilion Residence, Kyoto',
            meta: '2026'
          },
          {
            imageSrc: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1000&q=80',
            caption: '03 / Spiral Atrium, Copenhagen',
            meta: '2025'
          }
        ]
      },
      style: defaultStyle({
        display: 'grid',
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        gap: 20,
        paddingTop: 72,
        paddingRight: 48,
        paddingBottom: 72,
        paddingLeft: 48,
        backgroundColor: '#f8f8f7'
      })
    },
    contact: {
      name: 'Contact Form',
      content: {
        eyebrow: 'INQUIRIES',
        title: 'Commission a project',
        subtitle: 'Submit project parameters below. Form fields automatically align with your bound Data & DB table.',
        submitLabel: 'Send Inquiry',
        fields: [
          { name: 'full_name', label: 'Full Name', type: 'text', placeholder: 'Clara Morales', required: true },
          { name: 'email', label: 'Email Address', type: 'email', placeholder: 'clara@studio.mx', required: true },
          { name: 'message', label: 'Project Scope', type: 'textarea', placeholder: 'Outline deliverables, target stack, and schedule...', required: true }
        ]
      },
      style: defaultStyle({
        display: 'grid',
        gridTemplateColumns: '1fr 1.2fr',
        gap: 48,
        paddingTop: 72,
        paddingRight: 48,
        paddingBottom: 72,
        paddingLeft: 48,
        backgroundColor: '#ffffff'
      }),
      binding: defaultBinding({
        enabled: true,
        table: 'inquiries',
        mode: 'create',
        fieldMap: { full_name: 'full_name', email: 'email', message: 'message' }
      })
    },
    footer: {
      name: 'Footer',
      content: {
        brand: 'Monograph',
        tagline: 'Calm web architecture and multi-stack engineering.',
        columns: [
          { heading: 'Practice', links: ['Work', 'Archive', 'Capabilities', 'Pricing'] },
          { heading: 'Technical', links: ['Documentation', 'Schema Reference', 'Deploy Guide'] },
          { heading: 'Legal', links: ['Privacy Policy', 'Terms of Use', 'Colophon'] }
        ],
        copyright: '© 2026 Monograph Studio. Built with Refactor.'
      },
      style: defaultStyle({
        display: 'block',
        paddingTop: 56,
        paddingRight: 48,
        paddingBottom: 40,
        paddingLeft: 48,
        backgroundColor: '#141414',
        color: '#e5e5e5'
      })
    },
    heading: {
      name: 'Heading',
      content: {
        text: 'Structured editorial headline',
        level: 'h2'
      },
      style: defaultStyle({
        paddingTop: 12,
        paddingRight: 24,
        paddingBottom: 12,
        paddingLeft: 24,
        fontSize: 32,
        fontWeight: '600',
        lineHeight: 1.18,
        letterSpacing: -0.02,
        backgroundColor: 'transparent'
      })
    },
    text: {
      name: 'Text Block',
      content: {
        text: 'Clear, well-proportioned body copy designed for sustained reading across desktop, tablet, and mobile screens.'
      },
      style: defaultStyle({
        paddingTop: 8,
        paddingRight: 24,
        paddingBottom: 8,
        paddingLeft: 24,
        fontSize: 16,
        lineHeight: 1.65,
        color: '#444444',
        backgroundColor: 'transparent'
      })
    },
    button: {
      name: 'Button',
      content: {
        label: 'Primary Action',
        href: '#',
        variant: 'solid'
      },
      style: defaultStyle({
        display: 'flex',
        flexDirection: 'row',
        paddingTop: 12,
        paddingRight: 24,
        paddingBottom: 12,
        paddingLeft: 24,
        fontSize: 14,
        fontWeight: '500',
        borderRadius: 6,
        backgroundColor: 'transparent'
      })
    },
    image: {
      name: 'Image Frame',
      content: {
        src: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80',
        alt: 'Editorial print publication open on studio desk',
        caption: 'Figure 01 — Print & digital monograph layout'
      },
      style: defaultStyle({
        paddingTop: 16,
        paddingRight: 24,
        paddingBottom: 16,
        paddingLeft: 24,
        borderRadius: 6,
        objectFit: 'cover',
        aspectRatio: '16 / 10',
        backgroundColor: 'transparent'
      })
    },
    card: {
      name: 'Card',
      content: {
        eyebrow: 'SPECIFICATION',
        title: 'Modular Surface Card',
        body: 'Self-contained block with subtle hairline border, clear hierarchy, and optional data binding.',
        ctaLabel: 'Open specification',
        ctaHref: '#'
      },
      style: defaultStyle({
        paddingTop: 28,
        paddingRight: 28,
        paddingBottom: 28,
        paddingLeft: 28,
        borderWidth: 1,
        borderColor: '#e2e2e0',
        borderRadius: 8,
        backgroundColor: '#ffffff'
      })
    },
    badge: {
      name: 'Badge',
      content: {
        text: 'VERSION 2.4'
      },
      style: defaultStyle({
        paddingTop: 8,
        paddingRight: 24,
        paddingBottom: 8,
        paddingLeft: 24,
        fontSize: 12,
        fontWeight: '600',
        letterSpacing: 0.06,
        backgroundColor: 'transparent'
      })
    },
    divider: {
      name: 'Divider',
      content: {
        label: ''
      },
      style: defaultStyle({
        paddingTop: 16,
        paddingRight: 48,
        paddingBottom: 16,
        paddingLeft: 48,
        borderColor: '#e5e5e5',
        backgroundColor: 'transparent'
      })
    }
  };

  const base = presets[type] || presets.text;
  return {
    id: overrides.id || uid(type),
    type,
    name: overrides.name || base.name,
    visible: overrides.visible !== undefined ? overrides.visible : true,
    locked: overrides.locked !== undefined ? overrides.locked : false,
    content: structuredClone({ ...base.content, ...(overrides.content || {}) }),
    style: structuredClone({ ...base.style, ...(overrides.style || {}) }),
    binding: structuredClone({ ...(base.binding || defaultBinding()), ...(overrides.binding || {}) }),
    children: overrides.children ? structuredClone(overrides.children) : []
  };
}

/**
 * Four zero-slop, production-grade starter templates with realistic schema & bindings.
 */
export const STARTER_TEMPLATES = [
  {
    id: 'editorial-studio',
    name: 'Editorial Studio',
    category: 'Publishing & Design',
    description: 'Architectural monograph & editorial studio with serif headlines, curated gallery, and bound inquiry form.',
    tokens: {
      pageTitle: 'Monograph — Editorial Design Practice',
      metaDescription: 'Independent publishing architecture, spatial grids, and digital monograph systems.',
      canvasBg: '#ffffff',
      textColor: '#141414',
      mutedColor: '#5c5c58',
      accentColor: '#141414',
      accentContrast: '#ffffff',
      headingFont: 'Newsreader',
      bodyFont: 'Inter',
      monoFont: 'JetBrains Mono',
      radius: 4,
      containerWidth: 1180
    },
    schema: [
      {
        id: 'tbl_articles',
        name: 'articles',
        rls: true,
        timestamps: true,
        columns: [
          { name: 'id', type: 'uuid', pk: true, nullable: false, unique: true, defaultVal: 'gen_random_uuid()', references: '' },
          { name: 'slug', type: 'varchar', pk: false, nullable: false, unique: true, defaultVal: '', references: '' },
          { name: 'title', type: 'text', pk: false, nullable: false, unique: false, defaultVal: '', references: '' },
          { name: 'summary', type: 'text', pk: false, nullable: true, unique: false, defaultVal: '', references: '' },
          { name: 'cover_url', type: 'text', pk: false, nullable: true, unique: false, defaultVal: '', references: '' },
          { name: 'published', type: 'boolean', pk: false, nullable: false, unique: false, defaultVal: 'true', references: '' }
        ]
      },
      {
        id: 'tbl_inquiries',
        name: 'inquiries',
        rls: true,
        timestamps: true,
        columns: [
          { name: 'id', type: 'uuid', pk: true, nullable: false, unique: true, defaultVal: 'gen_random_uuid()', references: '' },
          { name: 'full_name', type: 'varchar', pk: false, nullable: false, unique: false, defaultVal: '', references: '' },
          { name: 'email', type: 'email', pk: false, nullable: false, unique: false, defaultVal: '', references: '' },
          { name: 'message', type: 'text', pk: false, nullable: false, unique: false, defaultVal: '', references: '' },
          { name: 'status', type: 'varchar', pk: false, nullable: false, unique: false, defaultVal: "'new'", references: '' }
        ]
      }
    ],
    buildNodes() {
      return [
        createNode('navbar', {
          content: {
            brand: 'Monograph',
            links: ['Index', 'Editions', 'Practice', 'Contact'],
            ctaLabel: 'Commission',
            ctaHref: '#contact'
          }
        }),
        createNode('hero', {
          content: {
            eyebrow: 'ISSUE 04 — PRINT & DIGITAL ARCHITECTURE',
            title: 'Calm editorial systems crafted for enduring publications.',
            subtitle: 'We design typographic hierarchies, archival web catalogs, and disciplined digital flagships for museums, publishers, and research studios.',
            primaryCta: 'Browse Editions',
            primaryHref: '#gallery',
            secondaryCta: 'Our Practice',
            secondaryHref: '#features',
            imageSrc: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=85',
            imageAlt: 'Daylight architectural gallery space'
          }
        }),
        createNode('features', {
          content: {
            eyebrow: 'PRACTICE',
            title: 'Three pillars of editorial engineering',
            subtitle: 'Measured proportions, semantic code output, and maintainable content models.',
            items: [
              { tag: '01', title: 'Typographic Systems', description: 'Optical scale pairings, balanced line lengths, and crisp multilingual glyph coverage.' },
              { tag: '02', title: 'Archival Performance', description: 'Zero unnecessary JavaScript payloads so essays and high-resolution plates load immediately.' },
              { tag: '03', title: 'Structured Schemas', description: 'Portable relational tables for editions, authors, footnotes, and exhibition calendars.' }
            ]
          }
        }),
        createNode('gallery', {
          content: {
            eyebrow: 'RECENT EDITIONS',
            title: 'Selected Monographs',
            subtitle: 'Bound dynamically to the articles table in Data & DB.',
            items: [
              { imageSrc: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80', caption: 'Edition 11 — Concrete & Daylight', meta: '2026' },
              { imageSrc: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80', caption: 'Edition 10 — Timber Pavilions', meta: '2026' },
              { imageSrc: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1000&q=80', caption: 'Edition 09 — Print Typologies', meta: '2025' }
            ]
          },
          binding: defaultBinding({
            enabled: true,
            table: 'articles',
            mode: 'list',
            limit: 6,
            orderBy: 'created_at',
            fieldMap: { caption: 'title', imageSrc: 'cover_url' }
          })
        }),
        createNode('contact', {
          binding: defaultBinding({
            enabled: true,
            table: 'inquiries',
            mode: 'create',
            fieldMap: { full_name: 'full_name', email: 'email', message: 'message' }
          })
        }),
        createNode('footer')
      ];
    }
  },
  {
    id: 'dev-tool-docs',
    name: 'Developer Tool Docs',
    category: 'Software & CLI',
    description: 'High-clarity technical tool landing & documentation portal with crisp monospace badges and pricing.',
    tokens: {
      pageTitle: 'Kestrel CLI — Deterministic Build Runner',
      metaDescription: 'Fast, verifiable build pipelines and local-first task caching for polyglot repositories.',
      canvasBg: '#ffffff',
      textColor: '#111111',
      mutedColor: '#52525b',
      accentColor: '#0d99ff',
      accentContrast: '#ffffff',
      headingFont: 'Inter',
      bodyFont: 'Inter',
      monoFont: 'JetBrains Mono',
      radius: 6,
      containerWidth: 1160
    },
    schema: [
      {
        id: 'tbl_docs',
        name: 'docs_pages',
        rls: false,
        timestamps: true,
        columns: [
          { name: 'id', type: 'serial', pk: true, nullable: false, unique: true, defaultVal: '', references: '' },
          { name: 'slug', type: 'varchar', pk: false, nullable: false, unique: true, defaultVal: '', references: '' },
          { name: 'title', type: 'varchar', pk: false, nullable: false, unique: false, defaultVal: '', references: '' },
          { name: 'section', type: 'varchar', pk: false, nullable: false, unique: false, defaultVal: "'guide'", references: '' },
          { name: 'body_md', type: 'text', pk: false, nullable: false, unique: false, defaultVal: '', references: '' }
        ]
      },
      {
        id: 'tbl_waitlist',
        name: 'subscribers',
        rls: true,
        timestamps: true,
        columns: [
          { name: 'id', type: 'uuid', pk: true, nullable: false, unique: true, defaultVal: 'gen_random_uuid()', references: '' },
          { name: 'full_name', type: 'varchar', pk: false, nullable: true, unique: false, defaultVal: '', references: '' },
          { name: 'email', type: 'email', pk: false, nullable: false, unique: true, defaultVal: '', references: '' },
          { name: 'message', type: 'text', pk: false, nullable: true, unique: false, defaultVal: '', references: '' }
        ]
      }
    ],
    buildNodes() {
      return [
        createNode('navbar', {
          content: {
            brand: 'kestrel.sh',
            links: ['Docs', 'Benchmarks', 'Pricing', 'Changelog'],
            ctaLabel: 'Install v2.4',
            ctaHref: '#contact'
          }
        }),
        createNode('hero', {
          content: {
            eyebrow: 'RELEASE v2.4.0 — SINGLE STATIC BINARY',
            title: 'Deterministic builds without configuration drift.',
            subtitle: 'Kestrel hashes every input file, toolchain version, and environment variable to cache build graphs across CI runners in milliseconds.',
            primaryCta: 'Read Quickstart',
            primaryHref: '#features',
            secondaryCta: 'Compare Plans',
            secondaryHref: '#pricing',
            imageSrc: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1400&q=85',
            imageAlt: 'Minimal precision mechanical keyboard'
          }
        }),
        createNode('features', {
          content: {
            eyebrow: 'ARCHITECTURE',
            title: 'Engineered for monorepo speed',
            subtitle: 'Drop-in replacement for shell build scripts across Go, Rust, Node, and Python.',
            items: [
              { tag: 'CACHE', title: 'Content-Addressed Artifacts', description: 'SHA-256 graph hashing eliminates stale local builds and redundant CI compiles.' },
              { tag: 'ISOLATION', title: 'Hermetic Sandboxes', description: 'Declared file inputs catch undeclared dependencies before code merges to main.' },
              { tag: 'OBSERVE', title: 'Chrome Trace Export', description: 'Inspect critical-path task timelines locally with standard DevTools trace JSON.' }
            ]
          },
          binding: defaultBinding({
            enabled: true,
            table: 'docs_pages',
            mode: 'list',
            limit: 6,
            orderBy: 'id',
            fieldMap: { title: 'title', description: 'body_md' }
          })
        }),
        createNode('split', {
          content: {
            eyebrow: 'REMOTE CACHE',
            title: 'Sub-second artifact sync over standard HTTP/2.',
            body: 'Point Kestrel at any S3-compatible bucket, self-hosted CubePath node, or managed cache endpoint. Zero daemon processes required.',
            ctaLabel: 'Explore API Reference',
            ctaHref: '#pricing',
            imageSrc: 'https://images.pexels.com/photos/1181675/pexels-photo-1181675.jpeg?auto=compress&cs=tinysrgb&w=1400',
            imageAlt: 'Developer workspace monitor and laptop',
            imagePosition: 'right'
          }
        }),
        createNode('pricing', {
          content: {
            eyebrow: 'HOSTED CACHE TIERS',
            title: 'Open-source CLI, optional team cache',
            subtitle: 'MIT-licensed binary is free forever. Pay only for managed artifact storage.',
            plans: [
              { name: 'OSS / Local', price: '$0', period: '/mo', description: 'Full CLI, graph visualizer, and self-hosted S3 cache.', features: ['Unlimited local builds', 'Bring your own S3 bucket', 'MIT licensed binary'], ctaLabel: 'Download CLI', featured: false },
              { name: 'Team Cloud', price: '$39', period: '/mo', description: 'Managed multi-region cache for up to 15 engineers.', features: ['250 GB artifact storage', 'GitHub Actions OIDC auth', 'Trace history retention'], ctaLabel: 'Start Trial', featured: true },
              { name: 'Dedicated', price: '$180', period: '/mo', description: 'Private VPC deployment and SAML SSO enforcement.', features: ['Unlimited storage tier', 'SOC-2 audit logs', 'Dedicated Slack channel'], ctaLabel: 'Talk to Engineering', featured: false }
            ]
          }
        }),
        createNode('contact', {
          content: {
            eyebrow: 'RELEASE NOTES',
            title: 'Subscribe to engineering advisories',
            subtitle: 'Quarterly changelog digests and security advisories only.',
            submitLabel: 'Join List',
            fields: [
              { name: 'full_name', label: 'Name', type: 'text', placeholder: 'Dev Patel', required: true },
              { name: 'email', label: 'Developer Email', type: 'email', placeholder: 'dev@acme.io', required: true },
              { name: 'message', label: 'Stack / Monorepo Size', type: 'textarea', placeholder: 'e.g. 40 packages in TypeScript + Go', required: false }
            ]
          },
          binding: defaultBinding({
            enabled: true,
            table: 'subscribers',
            mode: 'create',
            fieldMap: { full_name: 'full_name', email: 'email', message: 'message' }
          })
        }),
        createNode('footer', {
          content: {
            brand: 'kestrel.sh',
            tagline: 'Deterministic build orchestration.',
            columns: [
              { heading: 'Documentation', links: ['Getting Started', 'Cache Protocol', 'CLI Flags'] },
              { heading: 'Community', links: ['GitHub', 'RFC Process', 'Security'] },
              { heading: 'Company', links: ['Status', 'Pricing', 'License'] }
            ],
            copyright: '© 2026 Kestrel Systems Inc. MIT License.'
          }
        })
      ];
    }
  },
  {
    id: 'product-launch',
    name: 'Product Launch',
    category: 'Hardware & Commerce',
    description: 'Dieter Rams-inspired industrial product showcase with technical specs, pricing tiers, and preorder form.',
    tokens: {
      pageTitle: 'Field-01 — Reference Studio Monitor & Interface',
      metaDescription: 'Machined aluminum desktop audio interface with discrete Class-A preamps.',
      canvasBg: '#ffffff',
      textColor: '#161615',
      mutedColor: '#62625d',
      accentColor: '#c2410c',
      accentContrast: '#ffffff',
      headingFont: 'Space Grotesk',
      bodyFont: 'Inter',
      monoFont: 'JetBrains Mono',
      radius: 4,
      containerWidth: 1180
    },
    schema: [
      {
        id: 'tbl_products',
        name: 'products',
        rls: false,
        timestamps: true,
        columns: [
          { name: 'id', type: 'uuid', pk: true, nullable: false, unique: true, defaultVal: 'gen_random_uuid()', references: '' },
          { name: 'sku', type: 'varchar', pk: false, nullable: false, unique: true, defaultVal: '', references: '' },
          { name: 'name', type: 'varchar', pk: false, nullable: false, unique: false, defaultVal: '', references: '' },
          { name: 'price_cents', type: 'integer', pk: false, nullable: false, unique: false, defaultVal: '0', references: '' },
          { name: 'in_stock', type: 'boolean', pk: false, nullable: false, unique: false, defaultVal: 'true', references: '' }
        ]
      },
      {
        id: 'tbl_orders',
        name: 'preorders',
        rls: true,
        timestamps: true,
        columns: [
          { name: 'id', type: 'uuid', pk: true, nullable: false, unique: true, defaultVal: 'gen_random_uuid()', references: '' },
          { name: 'product_id', type: 'uuid', pk: false, nullable: true, unique: false, defaultVal: '', references: 'products.id' },
          { name: 'full_name', type: 'varchar', pk: false, nullable: false, unique: false, defaultVal: '', references: '' },
          { name: 'email', type: 'email', pk: false, nullable: false, unique: false, defaultVal: '', references: '' },
          { name: 'message', type: 'text', pk: false, nullable: true, unique: false, defaultVal: '', references: '' }
        ]
      }
    ],
    buildNodes() {
      return [
        createNode('navbar', {
          content: {
            brand: 'BRAUNWERK AUDIO',
            links: ['Field-01', 'Acoustics', 'Specifications', 'Reserve'],
            ctaLabel: 'Preorder',
            ctaHref: '#contact'
          }
        }),
        createNode('hero', {
          content: {
            eyebrow: 'BATCH 02 — NOW SHIPPING Q3 2026',
            title: 'Reference studio monitoring in CNC-milled aluminum.',
            subtitle: 'Field-01 pairs dual Class-A microphone preamplifiers with a 32-bit / 384 kHz DAC inside a serviceable unibody enclosure.',
            primaryCta: 'Reserve Batch 02',
            primaryHref: '#pricing',
            secondaryCta: 'Technical Datasheet',
            secondaryHref: '#features',
            imageSrc: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1400&q=85',
            imageAlt: 'Industrial matte audio hardware on studio surface'
          }
        }),
        createNode('split', {
          content: {
            eyebrow: 'INDUSTRIAL DESIGN',
            title: 'Tactile rotary encoders built to last twenty years.',
            body: 'Zero capacitive touch strips, zero proprietary software logins. Every channel gain, pad, and monitor dim switch sits directly under your fingertips with calibrated detents.',
            ctaLabel: 'View Acoustic Tests',
            ctaHref: '#features',
            imageSrc: 'https://images.pexels.com/photos/3780681/pexels-photo-3780681.jpeg?auto=compress&cs=tinysrgb&w=1400',
            imageAlt: 'Close-up matte studio speaker geometry',
            imagePosition: 'left'
          }
        }),
        createNode('features', {
          content: {
            eyebrow: 'ENGINEERING SPEC',
            title: 'Measured performance',
            subtitle: 'Bench-tested individually before leaving our Munich assembly line.',
            items: [
              { tag: '124 dB', title: 'Dynamic Range', description: 'Ultra-low noise floor across balanced TRS outputs and dual headphone amps.' },
              { tag: 'USB-C', title: 'Class-Compliant Audio', description: 'Works natively on macOS, Linux, Windows, and iPadOS without driver bloat.' },
              { tag: 'TORX T8', title: 'Right to Repair', description: 'Modular daughterboards, published schematics, and stocked replacement pots.' }
            ]
          }
        }),
        createNode('pricing', {
          content: {
            eyebrow: 'EDITIONS',
            title: 'Select your configuration',
            subtitle: 'Bound to the products table in Data & DB.',
            plans: [
              { name: 'Field-01 Core', price: '$490', period: '', description: '2-in / 4-out anodized silver desktop interface.', features: ['2x Class-A preamps', 'Balanced TRS & headphone out', '5-year hardware warranty'], ctaLabel: 'Reserve Core', featured: false },
              { name: 'Field-01 Studio', price: '$690', period: '', description: '4-in / 6-out matte graphite unit with ADAT optical.', features: ['4x Class-A preamps', 'ADAT + Word Clock sync', 'Hard travel case included'], ctaLabel: 'Reserve Studio', featured: true },
              { name: 'Mastering Pair', price: '$1,280', period: '', description: 'Matched Studio interface + passive monitor controller.', features: ['Calibrated stepped attenuator', 'Custom Mogami loom', 'Priority batch dispatch'], ctaLabel: 'Reserve Pair', featured: false }
            ]
          },
          binding: defaultBinding({
            enabled: true,
            table: 'products',
            mode: 'list',
            limit: 3,
            orderBy: 'price_cents',
            fieldMap: { name: 'name', price: 'price_cents' }
          })
        }),
        createNode('contact', {
          content: {
            eyebrow: 'RESERVATION',
            title: 'Lock in Batch 02 allocation',
            subtitle: 'No charge until assembly completes. Receive direct tracking updates.',
            submitLabel: 'Reserve Allocation',
            fields: [
              { name: 'full_name', label: 'Full Name', type: 'text', placeholder: 'Henrik Lind', required: true },
              { name: 'email', label: 'Email', type: 'email', placeholder: 'henrik@soundlab.de', required: true },
              { name: 'message', label: 'Edition & Shipping Country', type: 'textarea', placeholder: 'Field-01 Studio — Germany', required: true }
            ]
          },
          binding: defaultBinding({
            enabled: true,
            table: 'preorders',
            mode: 'create',
            fieldMap: { full_name: 'full_name', email: 'email', message: 'message' }
          })
        }),
        createNode('footer', {
          content: {
            brand: 'BRAUNWERK AUDIO',
            tagline: 'Precision acoustic instruments.',
            columns: [
              { heading: 'Hardware', links: ['Field-01 Core', 'Field-01 Studio', 'Schematics'] },
              { heading: 'Support', links: ['Firmware', 'Spare Parts', 'Warranty'] },
              { heading: 'Factory', links: ['Munich Lab', 'Press Kit', 'Contact'] }
            ],
            copyright: '© 2026 Braunwerk Audio GmbH.'
          }
        })
      ];
    }
  },
  {
    id: 'portfolio-grid',
    name: 'Portfolio Grid',
    category: 'Photography & Direction',
    description: 'Generous negative space portfolio for architects, photographers, and independent art directors.',
    tokens: {
      pageTitle: 'Sora Lindqvist — Architectural Photography',
      metaDescription: 'Large-format architectural documentation and spatial monographs across Europe and Japan.',
      canvasBg: '#ffffff',
      textColor: '#121212',
      mutedColor: '#666662',
      accentColor: '#184e3b',
      accentContrast: '#ffffff',
      headingFont: 'Instrument Serif',
      bodyFont: 'DM Sans',
      monoFont: 'IBM Plex Mono',
      radius: 2,
      containerWidth: 1220
    },
    schema: [
      {
        id: 'tbl_projects',
        name: 'projects',
        rls: false,
        timestamps: true,
        columns: [
          { name: 'id', type: 'uuid', pk: true, nullable: false, unique: true, defaultVal: 'gen_random_uuid()', references: '' },
          { name: 'title', type: 'varchar', pk: false, nullable: false, unique: false, defaultVal: '', references: '' },
          { name: 'location', type: 'varchar', pk: false, nullable: true, unique: false, defaultVal: '', references: '' },
          { name: 'year', type: 'integer', pk: false, nullable: false, unique: false, defaultVal: '2026', references: '' },
          { name: 'image_url', type: 'text', pk: false, nullable: false, unique: false, defaultVal: '', references: '' }
        ]
      },
      {
        id: 'tbl_commissions',
        name: 'inquiries',
        rls: true,
        timestamps: true,
        columns: [
          { name: 'id', type: 'uuid', pk: true, nullable: false, unique: true, defaultVal: 'gen_random_uuid()', references: '' },
          { name: 'full_name', type: 'varchar', pk: false, nullable: false, unique: false, defaultVal: '', references: '' },
          { name: 'email', type: 'email', pk: false, nullable: false, unique: false, defaultVal: '', references: '' },
          { name: 'message', type: 'text', pk: false, nullable: false, unique: false, defaultVal: '', references: '' }
        ]
      }
    ],
    buildNodes() {
      return [
        createNode('navbar', {
          content: {
            brand: 'Sora Lindqvist',
            links: ['Selected Works', 'Profile', 'Print Editions', 'Contact'],
            ctaLabel: 'Book Commission',
            ctaHref: '#contact'
          }
        }),
        createNode('hero', {
          content: {
            eyebrow: 'COPENHAGEN / KYOTO — ARCHIVE 2022–2026',
            title: 'Light, concrete, and quiet civic interiors.',
            subtitle: 'Architectural photography and exhibition monographs produced on medium-format digital and 4×5 sheet film.',
            primaryCta: 'View Index',
            primaryHref: '#gallery',
            secondaryCta: 'Representation',
            secondaryHref: '#contact',
            imageSrc: 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=1400',
            imageAlt: 'Modernist glass and concrete residence'
          },
          style: defaultStyle({
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
            paddingTop: 72,
            paddingRight: 48,
            paddingBottom: 64,
            paddingLeft: 48,
            fontSize: 56,
            lineHeight: 1.04,
            letterSpacing: -0.02
          })
        }),
        createNode('gallery', {
          content: {
            eyebrow: 'SELECTED COMMISSIONS',
            title: 'Spatial Archive',
            subtitle: 'Bound to the projects table for live CMS rendering.',
            items: [
              { imageSrc: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1000&q=80', caption: 'Nordic Maritime Library — Aarhus', meta: '2026' },
              { imageSrc: 'https://images.pexels.com/photos/1105766/pexels-photo-1105766.jpeg?auto=compress&cs=tinysrgb&w=1000', caption: 'Civic Concrete Pavilion — Basel', meta: '2026' },
              { imageSrc: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1000', caption: 'Reading Loft — Stockholm', meta: '2025' },
              { imageSrc: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80', caption: 'Tower Facade Study — Tokyo', meta: '2025' },
              { imageSrc: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80', caption: 'Courtyard House — Naoshima', meta: '2024' },
              { imageSrc: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80', caption: 'Coastal Horizon Study — Lofoten', meta: '2024' }
            ]
          },
          binding: defaultBinding({
            enabled: true,
            table: 'projects',
            mode: 'list',
            limit: 6,
            orderBy: 'year',
            fieldMap: { caption: 'title', meta: 'year', imageSrc: 'image_url' }
          })
        }),
        createNode('split', {
          content: {
            eyebrow: 'BIOGRAPHY',
            title: 'Documenting spaces before they are inhabited.',
            body: 'Available worldwide for architectural studios, cultural foundations, and editorial print commissions. Archival pigment prints produced in limited editions of 15.',
            ctaLabel: 'Request Print Catalog',
            ctaHref: '#contact',
            imageSrc: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1400&q=85',
            imageAlt: 'Analog rangefinder camera on neutral tabletop',
            imagePosition: 'right'
          }
        }),
        createNode('contact', {
          content: {
            eyebrow: 'REPRESENTATION',
            title: 'Commission & licensing inquiries',
            subtitle: 'Please include location, shoot window, and intended publication use.',
            submitLabel: 'Send Inquiry',
            fields: [
              { name: 'full_name', label: 'Name / Studio', type: 'text', placeholder: 'Studio Nord', required: true },
              { name: 'email', label: 'Email', type: 'email', placeholder: 'press@studionord.dk', required: true },
              { name: 'message', label: 'Assignment Brief', type: 'textarea', placeholder: 'Project location, dates, and usage rights...', required: true }
            ]
          },
          binding: defaultBinding({
            enabled: true,
            table: 'inquiries',
            mode: 'create',
            fieldMap: { full_name: 'full_name', email: 'email', message: 'message' }
          })
        }),
        createNode('footer', {
          content: {
            brand: 'Sora Lindqvist',
            tagline: 'Architectural photography & print editions.',
            columns: [
              { heading: 'Archive', links: ['Civic', 'Residential', 'Monographs'] },
              { heading: 'Info', links: ['Biography', 'Exhibitions', 'Print Care'] },
              { heading: 'Contact', links: ['Copenhagen', 'Tokyo', 'Instagram'] }
            ],
            copyright: '© 2026 Sora Lindqvist Studio.'
          }
        })
      ];
    }
  }
];
