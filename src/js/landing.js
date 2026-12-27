(() => {
  "use strict";

  const THEME_KEY = "refactor:landing:theme";
  const themeBtn = document.getElementById("landing-theme-toggle");

  function setTheme(t) {
    const next = t === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    if (themeBtn) {
      themeBtn.textContent = next === "dark" ? "Modo claro" : "Modo oscuro";
      themeBtn.setAttribute("aria-pressed", String(next === "light"));
    }
    try { localStorage.setItem(THEME_KEY, next); } catch {}
  }

  try {
    setTheme(localStorage.getItem(THEME_KEY) || "dark");
  } catch {
    setTheme("dark");
  }

  themeBtn?.addEventListener("click", () => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });

  const PERSONAS = {
    design: {
      meta: "persona: design · 1440 / 768 / 390",
      leftTitle: "Capas & bloques",
      left: ["Artboard / Desktop", "Header / Navigation", "Hero / Editorial", "Grid / Feature Cards", "Footer / Attribution"],
      title: "Canvas visual estilo estudio de diseño",
      desc: "Compón interfaces por bloques con vista responsiva inmediata (escritorio, tablet y móvil), historial Undo/Redo e inspector de tipografía, espaciado y color.",
      code: `layout:\n  viewport: 1440px (auto 768 / 390)\n  grid: 12 cols · gap 16px\n  theme: dark / light tokens`,
      rightTitle: "Inspector",
      kv: [["Display", "Inter"], ["Radius", "12 px"], ["Padding", "24 px"], ["Gap", "16 px"]],
    },
    code: {
      meta: "persona: code · export ZIP listo",
      leftTitle: "Salida multi-stack",
      left: ["Astro / .astro", "React / .tsx", "Vue / .vue", "Svelte / .svelte", "Angular / .ts"],
      title: "Compila tu lienzo a código limpio",
      desc: "Genera archivos reales con resaltado de sintaxis de una sola pasada para HTML/CSS, Tailwind, Bootstrap, Materialize, Astro, React, Vue, Svelte o Angular.",
      code: `// src/components/Hero.tsx\nexport function Hero() {\n  return (\n    <section className="mx-auto max-w-6xl py-20">\n      <h1>Diseña una vez. Exporta a tu stack.</h1>\n    </section>\n  );\n}`,
      rightTitle: "Estilos & backend",
      kv: [["CSS", "Tailwind"], ["API", "Express"], ["PHP", "Laravel"], ["Export", "ZIP local"]],
    },
    data: {
      meta: "persona: data & db · SQL visual",
      leftTitle: "Modelos y tablas",
      left: ["users (uuid pk)", "projects (fk)", "pages (jsonb)", "assets (url)", "deployments"],
      title: "Modela esquemas SQL sin salir del estudio",
      desc: "Define tablas, relaciones y tipos para PostgreSQL, MySQL y MariaDB con generación directa de migraciones listas para Supabase o tu servidor.",
      code: `CREATE TABLE projects (\n  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),\n  name text NOT NULL,\n  framework text NOT NULL,\n  created_at timestamptz DEFAULT now()\n);`,
      rightTitle: "Motores BD",
      kv: [["Relacional", "PostgreSQL"], ["Alt SQL", "MySQL"], ["Fork", "MariaDB"], ["BaaS", "Supabase"]],
    },
    deploy: {
      meta: "persona: deploy · 8 proveedores cloud",
      leftTitle: "Destinos cloud",
      left: ["Supabase", "Vercel", "Netlify", "AWS Amplify", "Railway / CubePath"],
      title: "Prepara el despliegue para 8 plataformas",
      desc: "Configura archivos de despliegue y variables de entorno sugeridas para publicar en Vercel, Netlify, AWS Amplify, CubePath, PocketBase, Firebase, Railway o Supabase.",
      code: `{\n  "target": "vercel",\n  "framework": "astro",\n  "database": "supabase",\n  "assets": ["google-fonts", "unsplash", "pexels"]\n}`,
      rightTitle: "Checklist",
      kv: [["Env vars", "Plantilla"], ["Assets", "6 fuentes"], ["SSL", "HTTPS"], ["Estado", "Local-first"]],
    },
  };

  const tabs = Array.from(document.querySelectorAll(".persona-tab"));
  function renderPersona(key) {
    const data = PERSONAS[key];
    if (!data) return;
    tabs.forEach((t) => {
      const active = t.dataset.persona === key;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    });
    document.getElementById("sc-meta").textContent = data.meta;
    document.getElementById("sc-left-title").textContent = data.leftTitle;
    document.getElementById("sc-left-list").innerHTML = data.left.map((x) => `<li>${x}</li>`).join("");
    document.getElementById("sc-title").textContent = data.title;
    document.getElementById("sc-desc").textContent = data.desc;
    document.getElementById("sc-code").textContent = data.code;
    document.getElementById("sc-right-title").textContent = data.rightTitle;
    document.getElementById("sc-kv").innerHTML = data.kv.map(([k, v]) => `<div><span>${k}</span><strong>${v}</strong></div>`).join("");
  }

  tabs.forEach((tab) => tab.addEventListener("click", () => renderPersona(tab.dataset.persona)));
  renderPersona("design");
})();
