/**
 * Element factories and starter templates for Refactor.
 * Every node follows a uniform tree structure compatible with the Canvas renderer,
 * Inspector, Layers tree, Data Binding, and Multi-Stack Codegen.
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
  { type: 'pricing', group: 'Sections', label: 'Pricing', hint: '3-tier pricing or fee table', icon: 'pricing' },
  { type: 'gallery', group: 'Sections', label: 'Gallery', hint: 'Image showcase grid', icon: 'gallery' },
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
        brand: 'Taller Norte',
        links: ['Projects', 'Capabilities', 'Pricing', 'Contact'],
        ctaLabel: 'Book a Visit',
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
        eyebrow: 'ROMA NORTE, MEXICO CITY',
        title: 'Residential architecture and custom timber furniture.',
        subtitle: 'We renovate mid-century homes, build solid oak millwork, and fabricate small-batch dining tables from our workshop in Mexico City.',
        primaryCta: 'View Projects',
        primaryHref: '#gallery',
        secondaryCta: 'How We Work',
        secondaryHref: '#features',
        imageSrc: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=85',
        imageAlt: 'Sunlit concrete and wood residential living room'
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
        title: 'Architecture, woodwork, and site supervision',
        subtitle: 'Every commission runs from measured drawings through fabrication in the same workshop.',
        items: [
          {
            tag: '01',
            title: 'Residential Remodels',
            description: 'Structural openings, cast terrazzo floors, lime plaster walls, and natural cross-ventilation for city houses.'
          },
          {
            tag: '02',
            title: 'Built-In Millwork',
            description: 'Shelving walls, kitchen cabinetry, and solid white oak doors fitted on site to tight tolerances.'
          },
          {
            tag: '03',
            title: 'Workshop Furniture',
            description: 'Dining tables, benches, and credenzas joined with mortise-and-tenon carpentry and finished with linseed oil.'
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
        eyebrow: 'THE WORKSHOP',
        title: 'Local stone, seasoned oak, and direct fabrication.',
        body: 'Before cutting lumber we build full-scale cardboard mockups and review joinery samples in Roma Norte. Keeping architectural drawings and carpentry under one roof avoids handoff mistakes.',
        ctaLabel: 'See Fee Structure',
        ctaHref: '#pricing',
        imageSrc: 'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&w=1400&q=85',
        imageAlt: 'Studio desk with architectural plans and samples',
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
        eyebrow: 'PROJECT FEES',
        title: 'Clear scopes before drawing starts',
        subtitle: 'Fixed phases for feasibility studies and furniture, with straightforward monthly site supervision.',
        plans: [
          {
            name: 'Feasibility Study',
            price: '$1,800',
            period: '/flat',
            description: 'Site survey, zoning review, and two spatial layout options.',
            features: ['As-built laser measurement', 'Floor plans & section studies', 'Preliminary build budget'],
            ctaLabel: 'Request Study',
            featured: false
          },
          {
            name: 'Interior & Millwork',
            price: '$6,400',
            period: '/phase',
            description: 'Full architectural package paired with workshop shop drawings.',
            features: ['Construction drawings & schedules', 'Material board & joinery mockups', 'Weekly site visits in CDMX'],
            ctaLabel: 'Start a Project',
            featured: true
          },
          {
            name: 'Custom Furniture',
            price: '$3,200',
            period: '/piece+',
            description: 'Made-to-order dining tables, benches, and hospitality seating.',
            features: ['Kiln-dried oak or tzalam timber', '1:1 finish samples delivered', 'In-house delivery & leveling'],
            ctaLabel: 'Request Quote',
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
        eyebrow: 'BUILT WORK',
        title: 'Recent Houses & Objects',
        subtitle: 'Completed residential renovations and workshop furniture from 2024 to 2026.',
        items: [
          {
            imageSrc: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80',
            caption: '01 / Casa Puebla, Roma Norte',
            meta: '2026'
          },
          {
            imageSrc: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
            caption: '02 / Casa Orizaba, Courtyard Addition',
            meta: '2026'
          },
          {
            imageSrc: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1000&q=80',
            caption: '03 / Estudio Colima, Stairwell & Library',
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
        title: 'Tell us about your space',
        subtitle: 'Share the neighborhood, approximate square meters, and schedule. We reply within two business days.',
        submitLabel: 'Send Inquiry',
        fields: [
          { name: 'full_name', label: 'Full Name', type: 'text', placeholder: 'Sofía Mendoza', required: true },
          { name: 'email', label: 'Email Address', type: 'email', placeholder: 'sofia@tallernorte.mx', required: true },
          { name: 'message', label: 'Project Scope', type: 'textarea', placeholder: 'Location, approximate area, and whether you need architecture or custom furniture...', required: true }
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
        brand: 'Taller Norte',
        tagline: 'Architecture and timber furniture workshop in Roma Norte, Mexico City.',
        columns: [
          { heading: 'Practice', links: ['Projects', 'Capabilities', 'Pricing', 'Contact'] },
          { heading: 'Workshop', links: ['Materials', 'Millwork', 'Site Visits'] },
          { heading: 'Studio', links: ['Overview', 'Schedule', 'Appointments'] }
        ],
        copyright: '© 2026 Taller Norte, Mexico City.'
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
        text: 'Section heading',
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
        text: 'Add a short paragraph here. Double-click directly on the canvas to edit copy or adjust type settings from the right inspector.'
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
        label: 'Get in Touch',
        href: '#contact',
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
        alt: 'Open notebook and material proofs on a timber workbench',
        caption: 'Figure 01. Oak joinery notebook and floor plan prints'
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
        eyebrow: 'MATERIAL SPEC',
        title: 'White Oak & Lime Plaster',
        body: 'Kiln-dried white oak finished with cold-pressed linseed oil paired with hand-troweled mineral lime plaster.',
        ctaLabel: 'View Capabilities',
        ctaHref: '#features'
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
        text: 'CDMX · 2026'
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
 * Four starter templates with realistic database schemas and bindings.
 */
export const STARTER_TEMPLATES = [
  {
    id: 'editorial-studio',
    name: 'Taller Norte Studio',
    category: 'Architecture & Craft',
    description: 'Mexico City architecture and furniture studio with built-work gallery, capabilities grid, and inquiry form.',
    tokens: {
      pageTitle: 'Taller Norte — Architecture & Furniture Studio',
      metaDescription: 'Residential renovations, custom oak millwork, and small-batch furniture fabricated in Mexico City.',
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
        id: 'tbl_works',
        name: 'projects',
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
            brand: 'Taller Norte',
            links: ['Projects', 'Capabilities', 'Workshop', 'Contact'],
            ctaLabel: 'Book a Visit',
            ctaHref: '#contact'
          }
        }),
        createNode('hero', {
          content: {
            eyebrow: 'ROMA NORTE, MEXICO CITY',
            title: 'Residential architecture and custom timber furniture.',
            subtitle: 'We renovate urban houses, fabricate built-in white oak millwork, and build dining tables by hand in our Roma Norte shop.',
            primaryCta: 'View Projects',
            primaryHref: '#gallery',
            secondaryCta: 'How We Work',
            secondaryHref: '#features',
            imageSrc: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=85',
            imageAlt: 'Sunlit concrete and wood residential living room'
          }
        }),
        createNode('features', {
          content: {
            eyebrow: 'CAPABILITIES',
            title: 'From measured drawings to installation',
            subtitle: 'One small team handles floor plans, joinery mockups, shop carpentry, and weekly site visits.',
            items: [
              { tag: '01', title: 'Residential Remodels', description: 'Structural openings, cast terrazzo floors, lime plaster walls, and natural cross-ventilation for urban houses.' },
              { tag: '02', title: 'Built-In Millwork', description: 'Bookcases, kitchen cabinetry, and solid white oak doors fitted on site to tight tolerances.' },
              { tag: '03', title: 'Workshop Furniture', description: 'Dining tables, benches, and credenzas joined with mortise-and-tenon carpentry and linseed oil finishes.' }
            ]
          }
        }),
        createNode('gallery', {
          content: {
            eyebrow: 'BUILT WORK',
            title: 'Recent Houses & Pieces',
            subtitle: 'Selected renovations and workshop furniture bound to the projects table.',
            items: [
              { imageSrc: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80', caption: 'Casa Puebla, Roma Norte', meta: '2026' },
              { imageSrc: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80', caption: 'Casa Orizaba, Courtyard Addition', meta: '2026' },
              { imageSrc: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1000&q=80', caption: 'Mesa Sabino, Oak Dining Table', meta: '2025' }
            ]
          },
          binding: defaultBinding({
            enabled: true,
            table: 'projects',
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
    description: 'Command-line tool landing page and docs summary with monospace tags, cache tiers, and release list.',
    tokens: {
      pageTitle: 'Kestrel CLI — Cached Build Runner',
      metaDescription: 'Fast, repeatable build pipelines and local-first task caching for multi-language repositories.',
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
            links: ['Docs', 'Overview', 'Pricing', 'Contact'],
            ctaLabel: 'Install v2.4',
            ctaHref: '#contact'
          }
        }),
        createNode('hero', {
          content: {
            eyebrow: 'RELEASE v2.4.0 · SINGLE STATIC BINARY',
            title: 'Repeatable builds across Go, Rust, and Node.',
            subtitle: 'Kestrel hashes source inputs, compiler versions, and environment variables so unchanged build targets finish in milliseconds on laptops and CI.',
            primaryCta: 'Read Quickstart',
            primaryHref: '#features',
            secondaryCta: 'Compare Plans',
            secondaryHref: '#pricing',
            imageSrc: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1400&q=85',
            imageAlt: 'Compact mechanical keyboard on a dark desk'
          }
        }),
        createNode('features', {
          content: {
            eyebrow: 'ARCHITECTURE',
            title: 'Fast local and CI task graphs',
            subtitle: 'Drop-in replacement for shell build scripts across Go, Rust, Node, and Python.',
            items: [
              { tag: 'CACHE', title: 'Content-Addressed Artifacts', description: 'SHA-256 graph hashing skips stale local builds and duplicate CI runs.' },
              { tag: 'ISOLATION', title: 'Declared File Inputs', description: 'Explicit input lists catch missing dependencies before code merges to main.' },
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
            title: 'Share build caches over plain HTTP/2.',
            body: 'Point Kestrel at any S3-compatible bucket, self-hosted CubePath node, or managed cache endpoint. It runs as a single binary with no background daemon.',
            ctaLabel: 'Explore Cache Tiers',
            ctaHref: '#pricing',
            imageSrc: 'https://images.pexels.com/photos/1181675/pexels-photo-1181675.jpeg?auto=compress&cs=tinysrgb&w=1400',
            imageAlt: 'Developer desk with code editor on laptop and external display',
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
            tagline: 'Cached task runner for multi-language repositories.',
            columns: [
              { heading: 'Documentation', links: ['Getting Started', 'Cache Protocol', 'CLI Flags'] },
              { heading: 'Community', links: ['Docs', 'Overview', 'Pricing'] },
              { heading: 'Company', links: ['Contact', 'Pricing', 'License'] }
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
    description: 'Hardware product page with bench measurements, configuration tiers, and a batch reservation form.',
    tokens: {
      pageTitle: 'Field-01 — Desktop Audio Interface',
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
            links: ['Field-01', 'Overview', 'Specifications', 'Pricing'],
            ctaLabel: 'Preorder',
            ctaHref: '#contact'
          }
        }),
        createNode('hero', {
          content: {
            eyebrow: 'BATCH 02 · SHIPPING OCTOBER 2026',
            title: 'Desktop audio interface machined from solid aluminum.',
            subtitle: 'Field-01 pairs dual Class-A microphone preamplifiers with a 32-bit / 384 kHz DAC inside a serviceable unibody enclosure.',
            primaryCta: 'Reserve Batch 02',
            primaryHref: '#pricing',
            secondaryCta: 'Technical Datasheet',
            secondaryHref: '#features',
            imageSrc: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1400&q=85',
            imageAlt: 'Matte audio hardware resting on a neutral studio table'
          }
        }),
        createNode('split', {
          content: {
            eyebrow: 'INDUSTRIAL DESIGN',
            title: 'Tactile rotary encoders built to last twenty years.',
            body: 'Physical knobs and toggle switches with no account login or companion app required. Every gain pot, pad, and monitor dim switch sits under your fingertips with calibrated detents.',
            ctaLabel: 'View Bench Measurements',
            ctaHref: '#features',
            imageSrc: 'https://images.pexels.com/photos/3780681/pexels-photo-3780681.jpeg?auto=compress&cs=tinysrgb&w=1400',
            imageAlt: 'Close-up of matte studio audio hardware geometry',
            imagePosition: 'left'
          }
        }),
        createNode('features', {
          content: {
            eyebrow: 'ENGINEERING SPEC',
            title: 'Measured performance',
            subtitle: 'Bench-tested individually before leaving our Munich assembly line.',
            items: [
              { tag: '124 dB', title: 'Dynamic Range', description: 'Low noise floor across balanced TRS outputs and dual headphone amplifiers.' },
              { tag: 'USB-C', title: 'Class-Compliant Audio', description: 'Runs natively on macOS, Linux, Windows, and iPadOS without custom kernel drivers.' },
              { tag: 'TORX T8', title: 'Right to Repair', description: 'Modular daughterboards, published schematics, and stocked replacement pots.' }
            ]
          }
        }),
        createNode('pricing', {
          content: {
            eyebrow: 'CONFIGURATIONS',
            title: 'Select your hardware tier',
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
              { name: 'message', label: 'Configuration & Shipping Country', type: 'textarea', placeholder: 'Field-01 Studio, shipping to Germany', required: true }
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
            tagline: 'Desktop recording hardware built in Munich.',
            columns: [
              { heading: 'Hardware', links: ['Field-01 Core', 'Field-01 Studio', 'Specifications'] },
              { heading: 'Support', links: ['Overview', 'Warranty', 'Contact'] },
              { heading: 'Factory', links: ['Munich Lab', 'Pricing', 'Reserve'] }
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
    description: 'Photo-first portfolio for architects, photographers, and independent studios with a commission form.',
    tokens: {
      pageTitle: 'Sora Lindqvist — Architectural Photography',
      metaDescription: 'Large-format architectural photography across Northern Europe and Japan.',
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
            links: ['Projects', 'Biography', 'Contact'],
            ctaLabel: 'Book Commission',
            ctaHref: '#contact'
          }
        }),
        createNode('hero', {
          content: {
            eyebrow: 'COPENHAGEN & KYOTO · 2022–2026',
            title: 'Public buildings, libraries, and residential courtyards.',
            subtitle: 'Architectural photography shot on medium-format digital and 4×5 sheet film for studios and museums.',
            primaryCta: 'View Assignments',
            primaryHref: '#gallery',
            secondaryCta: 'Inquire',
            secondaryHref: '#contact',
            imageSrc: 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=1400',
            imageAlt: 'Glass and concrete residence photographed in soft daylight'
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
            eyebrow: 'RECENT ASSIGNMENTS',
            title: 'Photographed Spaces',
            subtitle: 'Bound to the projects table for live CMS rendering.',
            items: [
              { imageSrc: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1000&q=80', caption: 'Nordic Maritime Library, Aarhus', meta: '2026' },
              { imageSrc: 'https://images.pexels.com/photos/1105766/pexels-photo-1105766.jpeg?auto=compress&cs=tinysrgb&w=1000', caption: 'Civic Concrete Pavilion, Basel', meta: '2026' },
              { imageSrc: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1000', caption: 'Reading Loft, Stockholm', meta: '2025' },
              { imageSrc: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80', caption: 'Tower Facade Study, Tokyo', meta: '2025' },
              { imageSrc: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80', caption: 'Courtyard House, Naoshima', meta: '2024' },
              { imageSrc: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80', caption: 'Coastal Horizon Study, Lofoten', meta: '2024' }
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
            title: 'Commissioned work on medium-format digital and 4×5 film.',
            body: 'Available for architectural practices, cultural foundations, and print publishers across Europe and Japan. Archival pigment prints are produced in numbered runs of 15.',
            ctaLabel: 'Request Print List',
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
            tagline: 'Architectural photography and limited pigment prints.',
            columns: [
              { heading: 'Work', links: ['Civic', 'Residential', 'Projects'] },
              { heading: 'Info', links: ['Biography', 'Print List', 'Overview'] },
              { heading: 'Contact', links: ['Copenhagen', 'Tokyo', 'Inquiries'] }
            ],
            copyright: '© 2026 Sora Lindqvist Studio.'
          }
        })
      ];
    }
  }
];
