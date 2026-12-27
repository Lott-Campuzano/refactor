/**
 * Media & Typography Resource Catalogs + Live API Integrations:
 * - Unsplash (curated catalog + optional live Access Key search)
 * - Pexels (curated catalog + optional live API Key search)
 * - Magnific (image upscale & detail enhancement studio with real HTML5 Canvas upscaler + API integration)
 * - Google Fonts (38+ curated fonts with live stylesheet injection)
 * - Fontesk (curated independent open-license typefaces + local @font-face uploader)
 * - 1001 Fonts (curated display/editorial/retro catalog + local @font-face uploader)
 */

export const FALLBACK_SVG_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">' +
      '<rect width="1200" height="800" fill="#ececeb"/>' +
      '<rect x="60" y="60" width="1080" height="680" fill="none" stroke="#cfcfcc" stroke-width="2"/>' +
      '<line x1="60" y1="60" x2="1140" y2="740" stroke="#ddddda" stroke-width="1.5"/>' +
      '<line x1="1140" y1="60" x2="60" y2="740" stroke="#ddddda" stroke-width="1.5"/>' +
      '<text x="600" y="408" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="22" fill="#6f6f6b">IMAGE FRAME</text>' +
    '</svg>'
  );

export const UNSPLASH_CATALOG = [
  {
    id: 'un-arch-01',
    title: 'Concrete Museum Atrium',
    photographer: 'Simone Hutsch',
    category: 'architecture',
    width: 1600,
    height: 1067,
    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=85',
    thumb: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=480&q=75',
    sourceUrl: 'https://unsplash.com/photos/photo-1513694203232-719a280e022f'
  },
  {
    id: 'un-studio-02',
    title: 'Minimalist Desk Setup',
    photographer: 'Carl Heyerdahl',
    category: 'workspace',
    width: 1600,
    height: 1067,
    url: 'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&w=1400&q=85',
    thumb: 'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&w=480&q=75',
    sourceUrl: 'https://unsplash.com/photos/photo-1499951360447-b19be8fe80f5'
  },
  {
    id: 'un-arch-03',
    title: 'Brutalist Geometric Facade',
    photographer: 'Joel Filipe',
    category: 'architecture',
    width: 1600,
    height: 1067,
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=85',
    thumb: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=480&q=75',
    sourceUrl: 'https://unsplash.com/photos/photo-1486406146926-c627a92ad1ab'
  },
  {
    id: 'un-prod-04',
    title: 'Industrial Matte Headphones',
    photographer: 'C D-X',
    category: 'product',
    width: 1600,
    height: 1067,
    url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1400&q=85',
    thumb: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=480&q=75',
    sourceUrl: 'https://unsplash.com/photos/photo-1505740420928-5e560c06d30e'
  },
  {
    id: 'un-edit-05',
    title: 'Print Magazine Spread',
    photographer: 'Annie Spratt',
    category: 'editorial',
    width: 1600,
    height: 1067,
    url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1400&q=85',
    thumb: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=480&q=75',
    sourceUrl: 'https://unsplash.com/photos/photo-1544716278-ca5e3f4abd8c'
  },
  {
    id: 'un-interior-06',
    title: 'Sunlit Gallery Loft',
    photographer: 'R Architecture',
    category: 'interior',
    width: 1600,
    height: 1067,
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85',
    thumb: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=480&q=75',
    sourceUrl: 'https://unsplash.com/photos/photo-1600585154340-be6161a56a0c'
  },
  {
    id: 'un-tech-07',
    title: 'Precision Keyboard Hardware',
    photographer: 'Oscar Ivan Esquivel',
    category: 'product',
    width: 1600,
    height: 1067,
    url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1400&q=85',
    thumb: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=480&q=75',
    sourceUrl: 'https://unsplash.com/photos/photo-1587829741301-dc798b83add3'
  },
  {
    id: 'un-land-08',
    title: 'Nordic Coastal Fog',
    photographer: 'Paul Gilmore',
    category: 'landscape',
    width: 1600,
    height: 1067,
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=85',
    thumb: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=480&q=75',
    sourceUrl: 'https://unsplash.com/photos/photo-1506744038136-46273834b3fb'
  },
  {
    id: 'un-prod-09',
    title: 'Ceramic Pour-Over Study',
    photographer: 'Nathan Dumlao',
    category: 'editorial',
    width: 1600,
    height: 1067,
    url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=85',
    thumb: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=480&q=75',
    sourceUrl: 'https://unsplash.com/photos/photo-1495474472287-4d71bcdd2085'
  },
  {
    id: 'un-work-10',
    title: 'Design Critique Table',
    photographer: 'Studio Republic',
    category: 'workspace',
    width: 1600,
    height: 1067,
    url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=85',
    thumb: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=480&q=75',
    sourceUrl: 'https://unsplash.com/photos/photo-1497366216548-37526070297c'
  },
  {
    id: 'un-arch-11',
    title: 'Spiral Staircase Shadow',
    photographer: 'Pierre Châtel-Innocenti',
    category: 'architecture',
    width: 1600,
    height: 1067,
    url: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1400&q=85',
    thumb: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=480&q=75',
    sourceUrl: 'https://unsplash.com/photos/photo-1511818966892-d7d671e672a2'
  },
  {
    id: 'un-prod-12',
    title: 'Analog Rangefinder Camera',
    photographer: 'Alexander Andrews',
    category: 'product',
    width: 1600,
    height: 1067,
    url: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1400&q=85',
    thumb: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=480&q=75',
    sourceUrl: 'https://unsplash.com/photos/photo-1526170375885-4d8ecf77b99f'
  }
];

export const PEXELS_CATALOG = [
  {
    id: 'px-01',
    title: 'Architectural Glass Pavilion',
    photographer: 'Expect Best',
    category: 'architecture',
    width: 1600,
    height: 1067,
    url: 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=1400',
    thumb: 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=480',
    sourceUrl: 'https://www.pexels.com/photo/323780/'
  },
  {
    id: 'px-02',
    title: 'Clean Studio Desk & Laptop',
    photographer: 'Christina Morillo',
    category: 'workspace',
    width: 1600,
    height: 1067,
    url: 'https://images.pexels.com/photos/1181675/pexels-photo-1181675.jpeg?auto=compress&cs=tinysrgb&w=1400',
    thumb: 'https://images.pexels.com/photos/1181675/pexels-photo-1181675.jpeg?auto=compress&cs=tinysrgb&w=480',
    sourceUrl: 'https://www.pexels.com/photo/1181675/'
  },
  {
    id: 'px-03',
    title: 'Minimal Ceramic Vessels',
    photographer: 'Cup of Couple',
    category: 'product',
    width: 1600,
    height: 1067,
    url: 'https://images.pexels.com/photos/6611394/pexels-photo-6611394.jpeg?auto=compress&cs=tinysrgb&w=1400',
    thumb: 'https://images.pexels.com/photos/6611394/pexels-photo-6611394.jpeg?auto=compress&cs=tinysrgb&w=480',
    sourceUrl: 'https://www.pexels.com/photo/6611394/'
  },
  {
    id: 'px-04',
    title: 'Monochrome Concrete Curves',
    photographer: 'Scott Webb',
    category: 'architecture',
    width: 1600,
    height: 1067,
    url: 'https://images.pexels.com/photos/1105766/pexels-photo-1105766.jpeg?auto=compress&cs=tinysrgb&w=1400',
    thumb: 'https://images.pexels.com/photos/1105766/pexels-photo-1105766.jpeg?auto=compress&cs=tinysrgb&w=480',
    sourceUrl: 'https://www.pexels.com/photo/1105766/'
  },
  {
    id: 'px-05',
    title: 'Editorial Fashion Silhouette',
    photographer: 'Cottonbro Studio',
    category: 'editorial',
    width: 1600,
    height: 1067,
    url: 'https://images.pexels.com/photos/3756345/pexels-photo-3756345.jpeg?auto=compress&cs=tinysrgb&w=1400',
    thumb: 'https://images.pexels.com/photos/3756345/pexels-photo-3756345.jpeg?auto=compress&cs=tinysrgb&w=480',
    sourceUrl: 'https://www.pexels.com/photo/3756345/'
  },
  {
    id: 'px-06',
    title: 'Scandinavian Reading Room',
    photographer: 'Vecislavas Popa',
    category: 'interior',
    width: 1600,
    height: 1067,
    url: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1400',
    thumb: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=480',
    sourceUrl: 'https://www.pexels.com/photo/1571460/'
  },
  {
    id: 'px-07',
    title: 'Industrial Watch Craft',
    photographer: 'Yash Lucid',
    category: 'product',
    width: 1600,
    height: 1067,
    url: 'https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=1400',
    thumb: 'https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=480',
    sourceUrl: 'https://www.pexels.com/photo/190819/'
  },
  {
    id: 'px-08',
    title: 'Mountain Horizon Minimal',
    photographer: 'eberhard grossgasteiger',
    category: 'landscape',
    width: 1600,
    height: 1067,
    url: 'https://images.pexels.com/photos/1287145/pexels-photo-1287145.jpeg?auto=compress&cs=tinysrgb&w=1400',
    thumb: 'https://images.pexels.com/photos/1287145/pexels-photo-1287145.jpeg?auto=compress&cs=tinysrgb&w=480',
    sourceUrl: 'https://www.pexels.com/photo/1287145/'
  },
  {
    id: 'px-09',
    title: 'Architectural Studio Meeting',
    photographer: 'Fauxels',
    category: 'workspace',
    width: 1600,
    height: 1067,
    url: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1400',
    thumb: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=480',
    sourceUrl: 'https://www.pexels.com/photo/3184291/'
  },
  {
    id: 'px-10',
    title: 'Minimal Matte Speaker',
    photographer: 'Kinkate',
    category: 'product',
    width: 1600,
    height: 1067,
    url: 'https://images.pexels.com/photos/3780681/pexels-photo-3780681.jpeg?auto=compress&cs=tinysrgb&w=1400',
    thumb: 'https://images.pexels.com/photos/3780681/pexels-photo-3780681.jpeg?auto=compress&cs=tinysrgb&w=480',
    sourceUrl: 'https://www.pexels.com/photo/3780681/'
  }
];

export const GOOGLE_FONTS_CATALOG = [
  // Sans-serif
  { family: 'Inter', category: 'Sans', weights: '300;400;500;600;700', sample: 'Structured interface clarity' },
  { family: 'Plus Jakarta Sans', category: 'Sans', weights: '400;500;600;700', sample: 'Geometric studio grotesque' },
  { family: 'DM Sans', category: 'Sans', weights: '400;500;700', sample: 'Low-contrast geometric sans' },
  { family: 'Space Grotesk', category: 'Sans', weights: '400;500;600;700', sample: 'Technical proportional grotesque' },
  { family: 'Manrope', category: 'Sans', weights: '400;500;600;700', sample: 'Modern semi-condensed sans' },
  { family: 'Instrument Sans', category: 'Sans', weights: '400;500;600;700', sample: 'Crisp editorial sans-serif' },
  { family: 'IBM Plex Sans', category: 'Sans', weights: '300;400;500;600;700', sample: 'Engineered humanist clarity' },
  { family: 'Work Sans', category: 'Sans', weights: '400;500;600;700', sample: 'Screen-optimized grotesque' },
  { family: 'Archivo', category: 'Sans', weights: '400;500;600;700', sample: 'High-impact Neo-Grotesque' },
  { family: 'Sora', category: 'Sans', weights: '400;500;600;700', sample: 'Low-x-height precision UI' },
  { family: 'Outfit', category: 'Sans', weights: '400;500;600;700', sample: 'Clean geometric wordmarks' },
  { family: 'Rubik', category: 'Sans', weights: '400;500;600;700', sample: 'Slightly rounded sans-serif' },
  { family: 'Figtree', category: 'Sans', weights: '400;500;600;700', sample: 'Clean minimalist geometric' },
  { family: 'Geist', category: 'Sans', weights: '400;500;600;700', sample: 'Swiss developer typography' },
  { family: 'Public Sans', category: 'Sans', weights: '400;500;600;700', sample: 'Neutral civic grotesque' },
  { family: 'Bricolage Grotesque', category: 'Sans', weights: '400;500;600;700', sample: 'Expressive studio grotesque' },
  // Serif
  { family: 'Newsreader', category: 'Serif', weights: '400;500;600;700', sample: 'Long-form editorial reading' },
  { family: 'Instrument Serif', category: 'Serif', weights: '400', sample: 'Condensed magazine display' },
  { family: 'Playfair Display', category: 'Serif', weights: '400;500;600;700', sample: 'High-contrast transitional serif' },
  { family: 'Fraunces', category: 'Serif', weights: '400;500;600;700', sample: 'Soft old-style optical serif' },
  { family: 'Lora', category: 'Serif', weights: '400;500;600;700', sample: 'Balanced calligraphic serif' },
  { family: 'Source Serif 4', category: 'Serif', weights: '400;500;600;700', sample: 'Publication grade text serif' },
  { family: 'Cormorant Garamond', category: 'Serif', weights: '400;500;600;700', sample: 'Refined classical display' },
  { family: 'Libre Baskerville', category: 'Serif', weights: '400;700', sample: 'Classic editorial book serif' },
  { family: 'DM Serif Display', category: 'Serif', weights: '400', sample: 'High-contrast headline serif' },
  { family: 'Merriweather', category: 'Serif', weights: '400;700', sample: 'Sturdy screen reading serif' },
  { family: 'Spectral', category: 'Serif', weights: '400;500;600;700', sample: 'Efficient editorial serif' },
  // Display & Slab
  { family: 'Syne', category: 'Display', weights: '500;600;700;800', sample: 'Wide art-direction headlines' },
  { family: 'Bebas Neue', category: 'Display', weights: '400', sample: 'ALL-CAPS CONDENSED POSTER' },
  { family: 'Oswald', category: 'Display', weights: '400;500;600;700', sample: 'Tight gothic editorial display' },
  { family: 'Unbounded', category: 'Display', weights: '400;500;700', sample: 'Wide architectural titling' },
  { family: 'Bodoni Moda', category: 'Display', weights: '400;600;700', sample: 'Modern didone publication' },
  { family: 'Zilla Slab', category: 'Slab', weights: '400;500;600;700', sample: 'Contemporary technical slab' },
  { family: 'Roboto Slab', category: 'Slab', weights: '400;500;600;700', sample: 'Mechanical open-curve slab' },
  // Monospace
  { family: 'JetBrains Mono', category: 'Mono', weights: '400;500;600;700', sample: 'const studio = refactor();' },
  { family: 'IBM Plex Mono', category: 'Mono', weights: '400;500;600', sample: 'SELECT * FROM projects;' },
  { family: 'Fira Code', category: 'Mono', weights: '400;500;600', sample: 'fn render(node) => html' },
  { family: 'Space Mono', category: 'Mono', weights: '400;700', sample: 'GRID 12-COL / 1440PX' },
  { family: 'Inconsolata', category: 'Mono', weights: '400;500;700', sample: 'npm run build --prod' }
];

export const FONTESK_CATALOG = [
  {
    family: 'Satoshi',
    foundry: 'Indian Type Foundry',
    license: 'Free for commercial use',
    category: 'Sans',
    previewFont: 'Plus Jakarta Sans',
    url: 'https://fontesk.com/satoshi-font/',
    sample: 'Modernist grotesque inspired by mid-century Swiss grids'
  },
  {
    family: 'General Sans',
    foundry: 'Indian Type Foundry',
    license: 'Free for commercial use',
    category: 'Sans',
    previewFont: 'Inter',
    url: 'https://fontesk.com/general-sans-typeface/',
    sample: 'Rationalist variable sans with crisp proportions'
  },
  {
    family: 'Clash Display',
    foundry: 'Indian Type Foundry',
    license: 'Free for commercial use',
    category: 'Display',
    previewFont: 'Space Grotesk',
    url: 'https://fontesk.com/clash-display-typeface/',
    sample: 'High-impact Neo-Grotesque display for editorial titles'
  },
  {
    family: 'Cabinet Grotesk',
    foundry: 'Indian Type Foundry',
    license: 'Free for commercial use',
    category: 'Display',
    previewFont: 'Bricolage Grotesque',
    url: 'https://fontesk.com/cabinet-grotesk-typeface/',
    sample: 'High-contrast grotesque display with sharp terminals'
  },
  {
    family: 'Switzer',
    foundry: 'Indian Type Foundry',
    license: 'Free for commercial use',
    category: 'Sans',
    previewFont: 'Public Sans',
    url: 'https://fontesk.com/switzer-typeface/',
    sample: 'Neo-grotesque workhorse inspired by 1980s magazines'
  },
  {
    family: 'Boska',
    foundry: 'Indian Type Foundry',
    license: 'Free for commercial use',
    category: 'Serif',
    previewFont: 'Cormorant Garamond',
    url: 'https://fontesk.com/boska-typeface/',
    sample: 'Sharp wedge-serif built for high-fashion & studio print'
  },
  {
    family: 'Sentient',
    foundry: 'Indian Type Foundry',
    license: 'Free for commercial use',
    category: 'Serif',
    previewFont: 'Newsreader',
    url: 'https://fontesk.com/sentient-typeface/',
    sample: 'Humanist editorial serif with sculptural curves'
  },
  {
    family: 'Zodiak',
    foundry: 'Indian Type Foundry',
    license: 'Free for commercial use',
    category: 'Serif',
    previewFont: 'Fraunces',
    url: 'https://fontesk.com/zodiak-typeface/',
    sample: 'Bold expressive display serif for contemporary layouts'
  },
  {
    family: 'Chillax',
    foundry: 'Indian Type Foundry',
    license: 'Free for commercial use',
    category: 'Sans',
    previewFont: 'Outfit',
    url: 'https://fontesk.com/chillax-typeface/',
    sample: 'Clean geometric sans with subtle rounded aperture'
  },
  {
    family: 'Tanker',
    foundry: 'Indian Type Foundry',
    license: 'Free for commercial use',
    category: 'Display',
    previewFont: 'Oswald',
    url: 'https://fontesk.com/tanker-typeface/',
    sample: 'Condensed industrial poster display typeface'
  }
];

export const FONTS_1001_CATALOG = [
  {
    family: 'Caviar Dreams',
    author: 'Nymphont',
    license: 'Free for commercial use',
    category: 'Geometric',
    previewFont: 'Outfit',
    url: 'https://www.1001fonts.com/caviar-dreams-font.html',
    sample: 'Ultra-clean minimalist geometric sans'
  },
  {
    family: 'Playfair Classic',
    author: 'Claus Eggers Sørensen',
    license: 'SIL Open Font License',
    category: 'Editorial',
    previewFont: 'Playfair Display',
    url: 'https://www.1001fonts.com/playfair-display-font.html',
    sample: 'Refined editorial display with calligraphic contrast'
  },
  {
    family: 'Bebas Industrial',
    author: 'Dharma Type',
    license: 'SIL Open Font License',
    category: 'Display',
    previewFont: 'Bebas Neue',
    url: 'https://www.1001fonts.com/bebas-neue-font.html',
    sample: 'CONDENSED ARCHIVAL POSTER HEADLINE'
  },
  {
    family: 'Monospace Retro',
    author: 'Colophon',
    license: 'SIL Open Font License',
    category: 'Retro Mono',
    previewFont: 'Space Mono',
    url: 'https://www.1001fonts.com/space-mono-font.html',
    sample: '1960S EDITORIAL FIXED-WIDTH SPECIMEN'
  },
  {
    family: 'Abril Fatface',
    author: 'TypeTogether',
    license: 'SIL Open Font License',
    category: 'Editorial',
    previewFont: 'DM Serif Display',
    url: 'https://www.1001fonts.com/abril-fatface-font.html',
    sample: 'Heavy didone titling inspired by 19th-century posters'
  },
  {
    family: 'Cinzel',
    author: 'Natanael Gama',
    license: 'SIL Open Font License',
    category: 'Classical',
    previewFont: 'Cormorant Garamond',
    url: 'https://www.1001fonts.com/cinzel-font.html',
    sample: 'FIRST CENTURY ROMAN INSCRIPTIONAL PROPORTIONS'
  },
  {
    family: 'Archivo Black',
    author: 'Omnibus-Type',
    license: 'SIL Open Font License',
    category: 'Brutalist',
    previewFont: 'Archivo',
    url: 'https://www.1001fonts.com/archivo-black-font.html',
    sample: 'Heavyweight Swiss Neo-Grotesque headline'
  },
  {
    family: 'Syne Mono',
    author: 'Bonjour Monde',
    license: 'SIL Open Font License',
    category: 'Avant-Garde',
    previewFont: 'Syne',
    url: 'https://www.1001fonts.com/syne-font.html',
    sample: 'Experimental French art-center display face'
  }
];

export const MAGNIFIC_PRESETS = [
  { id: 'standard', label: 'Photography (Standard)', sharpness: 1.35, contrast: 1.06, saturation: 1.04 },
  { id: 'design', label: 'Design & UI Graphics', sharpness: 1.65, contrast: 1.08, saturation: 1.02 },
  { id: '3d', label: '3D Render & Product', sharpness: 1.5, contrast: 1.1, saturation: 1.06 },
  { id: 'architecture', label: 'Architecture & Spaces', sharpness: 1.45, contrast: 1.07, saturation: 1.0 },
  { id: 'portrait', label: 'Portrait Soft Detail', sharpness: 1.15, contrast: 1.03, saturation: 1.02 },
  { id: 'film', label: 'Film Editorial Grain', sharpness: 1.25, contrast: 1.12, saturation: 0.96 }
];

const loadedGoogleFonts = new Set(['Inter', 'JetBrains Mono']);

/**
 * Dynamically load a Google Font stylesheet into document.head.
 * @param {string} family
 * @param {string} [weights]
 */
export function loadGoogleFont(family, weights = '300;400;500;600;700') {
  if (typeof document === 'undefined' || !family) return;
  const clean = family.replace(/['"]/g, '').split(',')[0].trim();
  if (!clean || loadedGoogleFonts.has(clean)) return;
  const catalogHit = GOOGLE_FONTS_CATALOG.find((f) => f.family.toLowerCase() === clean.toLowerCase());
  const w = catalogHit ? catalogHit.weights : weights;
  const slug = encodeURIComponent(clean).replace(/%20/g, '+');
  const href = `https://fonts.googleapis.com/css2?family=${slug}:wght@${w}&display=swap`;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  link.dataset.refactorFont = clean;
  document.head.appendChild(link);
  loadedGoogleFonts.add(clean);
}

/**
 * Build a Google Fonts <link> href for all Google Fonts currently used in the project.
 * @param {string[]} families
 * @returns {string}
 */
export function buildGoogleFontsHref(families) {
  const unique = new Set(['Inter', 'JetBrains Mono']);
  for (const raw of families) {
    if (!raw) continue;
    const clean = raw.replace(/['"]/g, '').split(',')[0].trim();
    if (GOOGLE_FONTS_CATALOG.some((f) => f.family.toLowerCase() === clean.toLowerCase())) {
      unique.add(clean);
    }
  }
  const params = Array.from(unique).map((fam) => {
    const entry = GOOGLE_FONTS_CATALOG.find((f) => f.family.toLowerCase() === fam.toLowerCase());
    const weights = entry ? entry.weights : '400;500;600;700';
    return `family=${encodeURIComponent(fam).replace(/%20/g, '+')}:wght@${weights}`;
  });
  return `https://fonts.googleapis.com/css2?${params.join('&')}&display=swap`;
}

/**
 * Register a custom uploaded font file (WOFF2 / WOFF / TTF / OTF) as an in-memory @font-face.
 * @param {File} file
 * @param {string} sourceProvider - 'Fontesk' | '1001 Fonts' | 'Local'
 * @returns {Promise<{ id: string, family: string, format: string, dataUrl: string, fileName: string, source: string }>}
 */
export function importCustomFontFile(file, sourceProvider = 'Local') {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read font file'));
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const ext = (file.name.split('.').pop() || 'woff2').toLowerCase();
      const formatMap = {
        woff2: 'woff2',
        woff: 'woff',
        ttf: 'truetype',
        otf: 'opentype'
      };
      const format = formatMap[ext] || 'woff2';
      const family = file.name
        .replace(/\.[^.]+$/, '')
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase())
        .trim();

      const asset = {
        id: `font_${Date.now().toString(36)}`,
        family,
        format,
        dataUrl,
        fileName: file.name,
        source: sourceProvider
      };
      injectCustomFontFace(asset);
      resolve(asset);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Inject a @font-face style tag for a custom uploaded font asset.
 * @param {{ id: string, family: string, format: string, dataUrl: string }} asset
 */
export function injectCustomFontFace(asset) {
  if (typeof document === 'undefined' || !asset?.dataUrl) return;
  let styleEl = document.getElementById('refactor-custom-fonts');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'refactor-custom-fonts';
    document.head.appendChild(styleEl);
  }
  const safeFamily = asset.family.replace(/["'\\]/g, '');
  const rule = `@font-face { font-family: "${safeFamily}"; src: url("${asset.dataUrl}") format("${asset.format}"); font-weight: 100 900; font-display: swap; }\n`;
  if (!styleEl.textContent.includes(`font-family: "${safeFamily}"`)) {
    styleEl.textContent += rule;
  }
}

/**
 * Search Unsplash either via live Unsplash API (if accessKey provided) or curated catalog.
 * @param {string} query
 * @param {string} [accessKey]
 */
export async function searchUnsplash(query, accessKey = '') {
  const q = (query || '').trim();
  if (accessKey && accessKey.trim() && q) {
    const endpoint = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(q)}&per_page=12&orientation=landscape`;
    const res = await fetch(endpoint, {
      headers: { Authorization: `Client-ID ${accessKey.trim()}` }
    });
    if (!res.ok) {
      throw new Error(`Unsplash API returned HTTP ${res.status}`);
    }
    const json = await res.json();
    return (json.results || []).map((item) => ({
      id: item.id,
      title: item.alt_description || item.description || 'Unsplash Photo',
      photographer: item.user?.name || 'Unsplash Creator',
      category: q,
      width: item.width,
      height: item.height,
      url: item.urls?.regular || item.urls?.full,
      thumb: item.urls?.small || item.urls?.thumb,
      sourceUrl: item.links?.html || 'https://unsplash.com'
    }));
  }

  if (!q) return UNSPLASH_CATALOG;
  const lower = q.toLowerCase();
  return UNSPLASH_CATALOG.filter(
    (img) =>
      img.title.toLowerCase().includes(lower) ||
      img.category.toLowerCase().includes(lower) ||
      img.photographer.toLowerCase().includes(lower)
  );
}

/**
 * Search Pexels either via live Pexels API (if apiKey provided) or curated catalog.
 * @param {string} query
 * @param {string} [apiKey]
 */
export async function searchPexels(query, apiKey = '') {
  const q = (query || '').trim();
  if (apiKey && apiKey.trim() && q) {
    const endpoint = `https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&per_page=12&orientation=landscape`;
    const res = await fetch(endpoint, {
      headers: { Authorization: apiKey.trim() }
    });
    if (!res.ok) {
      throw new Error(`Pexels API returned HTTP ${res.status}`);
    }
    const json = await res.json();
    return (json.photos || []).map((item) => ({
      id: String(item.id),
      title: item.alt || `Pexels #${item.id}`,
      photographer: item.photographer || 'Pexels Creator',
      category: q,
      width: item.width,
      height: item.height,
      url: item.src?.large2x || item.src?.large || item.src?.original,
      thumb: item.src?.medium || item.src?.small,
      sourceUrl: item.url || 'https://www.pexels.com'
    }));
  }

  if (!q) return PEXELS_CATALOG;
  const lower = q.toLowerCase();
  return PEXELS_CATALOG.filter(
    (img) =>
      img.title.toLowerCase().includes(lower) ||
      img.category.toLowerCase().includes(lower) ||
      img.photographer.toLowerCase().includes(lower)
  );
}

/**
 * Real HTML5 Canvas image upscale + unsharp mask + HDR micro-contrast enhancer
 * for Magnific local preview, plus optional live Magnific (Freepik Magnific) API dispatch.
 *
 * @param {Object} opts
 * @param {string} opts.imageUrl
 * @param {number} opts.scale - 2 | 4 | 8
 * @param {string} opts.preset - preset id from MAGNIFIC_PRESETS
 * @param {number} opts.creativity - -10 to 10
 * @param {number} opts.hdr - -10 to 10
 * @param {number} opts.resemblance - -10 to 10
 * @param {string} [opts.apiKey]
 * @returns {Promise<{ dataUrl: string, width: number, height: number, mode: 'local-canvas' | 'magnific-api', note: string }>}
 */
export async function runMagnificEnhance({
  imageUrl,
  scale = 2,
  preset = 'standard',
  creativity = 2,
  hdr = 3,
  resemblance = 4,
  apiKey = ''
}) {
  if (!imageUrl) {
    throw new Error('Select an image element on the canvas first.');
  }

  // Optional live Magnific API request (Freepik / Magnific Upscaler endpoint)
  if (apiKey && apiKey.trim()) {
    try {
      const response = await fetch('https://api.freepik.com/v1/ai/image-upscaler', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-freepik-api-key': apiKey.trim()
        },
        body: JSON.stringify({
          image: imageUrl,
          scale_factor: `${scale}x`,
          optimized_for: preset,
          creativity,
          hdr,
          resemblance
        })
      });
      if (response.ok) {
        const json = await response.json();
        const remoteUrl = json?.data?.generated?.[0] || json?.data?.url;
        if (remoteUrl) {
          return {
            dataUrl: remoteUrl,
            width: 0,
            height: 0,
            mode: 'magnific-api',
            note: `Upscaled ${scale}x via Magnific API (${preset}).`
          };
        }
      }
    } catch {
      // Fall through cleanly to local HTML5 Canvas unsharp/upscale processor
    }
  }

  // Local real Canvas 2D high-quality upscale + 3x3 unsharp mask + HDR tone curve
  const presetMeta = MAGNIFIC_PRESETS.find((p) => p.id === preset) || MAGNIFIC_PRESETS[0];

  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not load source image for local canvas enhancement (CORS or invalid URL).'));
    el.src = imageUrl;
  });

  // Cap canvas dimensions cleanly so browser memory stays responsive
  const maxDim = scale === 8 ? 2400 : scale === 4 ? 1920 : 1440;
  const rawW = img.naturalWidth || 800;
  const rawH = img.naturalHeight || 600;
  const targetRatio = Math.min(scale, maxDim / Math.max(rawW, rawH));
  const outW = Math.max(160, Math.round(rawW * Math.max(1, targetRatio)));
  const outH = Math.max(120, Math.round(rawH * Math.max(1, targetRatio)));

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const contrastBoost = presetMeta.contrast + hdr * 0.015;
  const satBoost = presetMeta.saturation + creativity * 0.01;
  ctx.filter = `contrast(${contrastBoost.toFixed(2)}) saturate(${satBoost.toFixed(2)})`;
  ctx.drawImage(img, 0, 0, outW, outH);
  ctx.filter = 'none';

  // Apply 3x3 Unsharp Mask convolution proportional to HDR & preset sharpness
  const amount = Math.max(0.1, Math.min(1.6, (presetMeta.sharpness - 1) + (hdr + 4) * 0.05 - Math.max(0, resemblance) * 0.015));
  try {
    const imgData = ctx.getImageData(0, 0, outW, outH);
    const src = new Uint8ClampedArray(imgData.data);
    const dst = imgData.data;

    for (let y = 1; y < outH - 1; y++) {
      for (let x = 1; x < outW - 1; x++) {
        const idx = (y * outW + x) * 4;
        for (let c = 0; c < 3; c++) {
          const center = src[idx + c];
          const avg =
            (src[idx - 4 + c] +
              src[idx + 4 + c] +
              src[idx - outW * 4 + c] +
              src[idx + outW * 4 + c]) *
            0.25;
          const sharpened = center + (center - avg) * amount;
          dst[idx + c] = sharpened < 0 ? 0 : sharpened > 255 ? 255 : sharpened;
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  } catch {
    // Tainted canvas fallback if remote server omits Access-Control-Allow-Origin
    return {
      dataUrl: imageUrl,
      width: outW,
      height: outH,
      mode: 'local-canvas',
      note: `Remote host restricted pixel readback; use Magnific API key or direct handoff for ${scale}x export.`
    };
  }

  return {
    dataUrl: canvas.toDataURL('image/jpeg', 0.92),
    width: outW,
    height: outH,
    mode: 'local-canvas',
    note: `Enhanced locally to ${outW}×${outH}px (${scale}x preset: ${presetMeta.label}, unsharp ${(amount * 100).toFixed(0)}%).`
  };
}
