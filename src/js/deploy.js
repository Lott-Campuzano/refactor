/**
 * Deploy & Cloud Persona — 8 Cloud & Backend Deployment Integrations:
 * 1. Supabase       (Live REST health check, SQL + RLS + client generator)
 * 2. Vercel         (vercel.json + optional live Vercel Deployments API v13 deploy)
 * 3. Netlify        (netlify.toml + _redirects + ready-to-drop ZIP export)
 * 4. Amazon Amplify (amplify.yml + Gen 2 amplify/data/resource.ts generator)
 * 5. CubePath       (Dockerfile + nginx.conf + cubepath-deploy.sh generator)
 * 6. PocketBase     (Live /api/health connection check + pb_schema.json + SDK)
 * 7. Firebase       (firebase.json + .firebaserc + firestore.rules + v11 SDK)
 * 8. Railway        (railway.toml + nixpacks.toml + DB env template)
 */

import { store } from './state.js';
import { compileProject, escapeHtml, generateDeployFiles, highlightCode } from './codegen.js';
import { downloadZip } from './zip.js';

export const DEPLOY_PROVIDERS = [
  { id: 'supabase', name: 'Supabase', category: 'Database & Auth', summary: 'Live REST health check, SQL + RLS migrations, and @supabase/supabase-js client.' },
  { id: 'vercel', name: 'Vercel', category: 'Edge Hosting', summary: 'Generate vercel.json or deploy static output directly via the Vercel Deployments API.' },
  { id: 'netlify', name: 'Netlify', category: 'Static & Edge', summary: 'Generate netlify.toml + _redirects and export a ready-to-drop deployment ZIP.' },
  { id: 'amplify', name: 'Amazon Amplify', category: 'AWS Hosting & Gen 2', summary: 'Generate amplify.yml build pipeline and Amplify Gen 2 typed data resource schema.' },
  { id: 'cubepath', name: 'CubePath', category: 'Cloud VPS / Containers', summary: 'Generate production Dockerfile, hardened nginx.conf, and CubePath deploy script.' },
  { id: 'pocketbase', name: 'PocketBase', category: 'Self-Hosted Backend', summary: 'Live /api/health probe, importable pb_schema.json collections, and PocketBase JS SDK.' },
  { id: 'firebase', name: 'Firebase', category: 'Google Cloud App Stack', summary: 'Generate firebase.json, .firebaserc, schema-derived firestore.rules, and v11 SDK.' },
  { id: 'railway', name: 'Railway', category: 'Full-Stack PaaS', summary: 'Generate railway.toml, nixpacks.toml, and database environment variable templates.' }
];

export class DeployStudio {
  constructor(mountEl) {
    this.mountEl = mountEl;
    this.statusByProvider = {};
    this._bindEvents();
  }

  _bindEvents() {
    this.mountEl.addEventListener('click', async (e) => {
      const provBtn = e.target.closest('[data-select-provider]');
      if (provBtn) {
        const provider = provBtn.dataset.selectProvider;
        store.mutate((p) => {
          p.deploy.provider = provider;
        }, 'deploy', false);
        this.render();
        return;
      }

      const copyFileBtn = e.target.closest('[data-copy-deploy-file]');
      if (copyFileBtn) {
        const idx = Number(copyFileBtn.dataset.copyDeployFile);
        const files = generateDeployFiles(store.project, store.project.deploy.provider);
        if (files[idx]) {
          navigator.clipboard?.writeText(files[idx].content);
          store.notify(`Copied ${files[idx].path}`);
        }
        return;
      }

      const zipBtn = e.target.closest('[data-export-provider-zip]');
      if (zipBtn) {
        const provider = store.project.deploy.provider;
        const files = compileProject(store.project);
        const slug = (store.project.projectName || 'refactor-site').toLowerCase().replace(/[^a-z0-9]+/g, '-');
        downloadZip(`${slug}-${provider}.zip`, files);
        store.notify(`Exported ${provider} project ZIP (${files.length} files)`);
        return;
      }

      const testBtn = e.target.closest('[data-run-provider-action]');
      if (testBtn) {
        const action = testBtn.dataset.runProviderAction;
        if (action === 'supabase-health') await this._checkSupabaseHealth();
        if (action === 'pocketbase-health') await this._checkPocketBaseHealth();
        if (action === 'vercel-deploy') await this._deployVercelLive();
      }
    });

    this.mountEl.addEventListener('change', (e) => {
      const target = e.target;
      const prov = target.dataset.deployProvider;
      const key = target.dataset.deployKey;
      if (!prov || !key) return;
      const val = target.type === 'checkbox' ? target.checked : target.type === 'number' ? Number(target.value) : target.value.trim();
      store.mutate((p) => {
        p.deploy[prov] = p.deploy[prov] || {};
        p.deploy[prov][key] = val;
      }, 'deploy', false);
      this.render();
    });
  }

  async _checkSupabaseHealth() {
    const cfg = store.project.deploy.supabase || {};
    const baseUrl = (cfg.url || '').replace(/\/+$/, '');
    const key = cfg.anonKey || '';
    if (!baseUrl || !key) {
      this.statusByProvider.supabase = { ok: false, text: 'Provide both Supabase Project URL and Publishable/Anon Key first.' };
      this.render();
      return;
    }
    this.statusByProvider.supabase = { pending: true, text: `Probing ${baseUrl}/rest/v1/ ...` };
    this.render();
    const t0 = performance.now();
    try {
      const res = await fetch(`${baseUrl}/rest/v1/`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` }
      });
      const ms = Math.round(performance.now() - t0);
      this.statusByProvider.supabase = {
        ok: res.ok,
        text: res.ok
          ? `Connected! REST gateway responded HTTP ${res.status} in ${ms}ms.`
          : `Reached endpoint in ${ms}ms with HTTP ${res.status}. Verify publishable key and schema permissions.`
      };
    } catch (err) {
      this.statusByProvider.supabase = {
        ok: false,
        text: `Network/CORS check failed: ${err.message}. Confirm URL is reachable from your browser.`
      };
    }
    this.render();
  }

  async _checkPocketBaseHealth() {
    const cfg = store.project.deploy.pocketbase || {};
    const baseUrl = (cfg.url || '').replace(/\/+$/, '');
    if (!baseUrl) {
      this.statusByProvider.pocketbase = { ok: false, text: 'Enter your PocketBase server URL (e.g. http://127.0.0.1:8090).' };
      this.render();
      return;
    }
    this.statusByProvider.pocketbase = { pending: true, text: `Checking ${baseUrl}/api/health ...` };
    this.render();
    const t0 = performance.now();
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      const ms = Math.round(performance.now() - t0);
      const body = await res.json().catch(() => ({}));
      this.statusByProvider.pocketbase = {
        ok: res.ok,
        text: res.ok
          ? `PocketBase healthy (HTTP ${res.status}, ${ms}ms): ${body.message || 'API is ready'}.`
          : `PocketBase responded HTTP ${res.status} (${ms}ms).`
      };
    } catch (err) {
      this.statusByProvider.pocketbase = {
        ok: false,
        text: `Could not reach ${baseUrl}/api/health (${err.message}). Start PocketBase locally or verify HTTPS/CORS.`
      };
    }
    this.render();
  }

  async _deployVercelLive() {
    const cfg = store.project.deploy.vercel || {};
    if (!cfg.token) {
      this.statusByProvider.vercel = {
        ok: false,
        text: 'Enter a Vercel Personal Access Token to deploy directly via API, or export ZIP / use `npx vercel --prod`.'
      };
      this.render();
      return;
    }
    this.statusByProvider.vercel = { pending: true, text: 'Uploading generated project files to Vercel API v13...' };
    this.render();

    try {
      const compiled = compileProject(store.project);
      const payload = {
        name: (cfg.projectName || 'refactor-site').toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
        files: compiled.map((f) => ({ file: f.path, data: f.content })),
        projectSettings: { framework: null }
      };
      const teamQuery = cfg.teamId ? `?teamId=${encodeURIComponent(cfg.teamId)}` : '';
      const res = await fetch(`https://api.vercel.com/v13/deployments${teamQuery}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        this.statusByProvider.vercel = {
          ok: false,
          text: `Vercel API HTTP ${res.status}: ${json?.error?.message || 'Deployment rejected'}`
        };
      } else {
        this.statusByProvider.vercel = {
          ok: true,
          text: `Deployed! Live URL: https://${json.url}`
        };
      }
    } catch (err) {
      this.statusByProvider.vercel = { ok: false, text: `Vercel API request error: ${err.message}` };
    }
    this.render();
  }

  _renderProviderControls(provider) {
    const cfg = store.project.deploy[provider] || {};
    const status = this.statusByProvider[provider];
    const statusBanner = status
      ? `<div class="deploy-status ${status.pending ? 'is-pending' : status.ok ? 'is-ok' : 'is-err'}">${escapeHtml(status.text)}</div>`
      : '';

    const field = (label, key, type = 'text', placeholder = '') => `
      <label class="insp-field">
        <span>${label}</span>
        <input type="${type}" data-deploy-provider="${provider}" data-deploy-key="${key}" value="${escapeHtml(cfg[key] ?? '')}" placeholder="${escapeHtml(placeholder)}" />
      </label>`;

    switch (provider) {
      case 'supabase':
        return `
          <div class="deploy-form-grid">
            ${field('Project URL', 'url', 'url', 'https://xxxx.supabase.co')}
            ${field('Publishable / Anon Key', 'anonKey', 'password', 'sb_publishable_...')}
            ${field('Schema', 'schema', 'text', 'public')}
            ${field('Project Ref', 'projectRef', 'text', 'abcdefghijklmnop')}
          </div>
          <div class="deploy-actions-row">
            <button type="button" class="mini-btn accent" data-run-provider-action="supabase-health">Run Live REST Health Check</button>
            <button type="button" class="mini-btn" data-export-provider-zip>Download ZIP + SQL Migration</button>
          </div>
          ${statusBanner}
          <div class="cli-hint">CLI: <code>supabase db push</code> · Tables synced from Data &amp; DB (${store.project.schema.length} tables)</div>
        `;

      case 'vercel':
        return `
          <div class="deploy-form-grid">
            ${field('Vercel Project Name', 'projectName', 'text', 'monograph-studio')}
            ${field('Output Directory', 'outputDir', 'text', 'dist')}
            ${field('Vercel Token (optional live deploy)', 'token', 'password', 'vercel_...')}
            ${field('Team ID (optional)', 'teamId', 'text', 'team_...')}
          </div>
          <div class="deploy-actions-row">
            <button type="button" class="mini-btn accent" data-run-provider-action="vercel-deploy">Deploy via Vercel API</button>
            <button type="button" class="mini-btn" data-export-provider-zip>Download ZIP + vercel.json</button>
          </div>
          ${statusBanner}
          <div class="cli-hint">CLI: <code>npx vercel --prod</code></div>
        `;

      case 'netlify':
        return `
          <div class="deploy-form-grid">
            ${field('Site Name', 'siteName', 'text', 'monograph-studio')}
            ${field('Publish Directory', 'publishDir', 'text', '.')}
            ${field('Build Command', 'buildCommand', 'text', 'npm run build')}
          </div>
          <div class="deploy-actions-row">
            <button type="button" class="mini-btn accent" data-export-provider-zip>Export Ready-to-Drop Netlify ZIP</button>
          </div>
          <div class="cli-hint">Drag the exported ZIP directly into <code>app.netlify.com/drop</code> or run <code>npx netlify deploy --prod</code>.</div>
        `;

      case 'amplify':
        return `
          <div class="deploy-form-grid">
            ${field('Amplify App Name', 'appName', 'text', 'monograph-studio')}
            ${field('Git Branch', 'branch', 'text', 'main')}
            ${field('AWS Region', 'region', 'text', 'us-east-1')}
            <label class="insp-toggle-row" style="align-self:end;padding-bottom:6px">
              <input type="checkbox" data-deploy-provider="amplify" data-deploy-key="gen2" ${cfg.gen2 !== false ? 'checked' : ''} />
              <span>Include Amplify Gen 2 data schema</span>
            </label>
          </div>
          <div class="deploy-actions-row">
            <button type="button" class="mini-btn accent" data-export-provider-zip>Export Amplify Bundle ZIP</button>
          </div>
          <div class="cli-hint">CLI: <code>npx ampx sandbox</code> · Generates <code>amplify.yml</code> &amp; <code>amplify/data/resource.ts</code>.</div>
        `;

      case 'cubepath':
        return `
          <div class="deploy-form-grid">
            ${field('Container / Service Name', 'appName', 'text', 'monograph-studio')}
            ${field('CubePath Region', 'region', 'text', 'eu-central-1')}
            ${field('Custom Domain', 'domain', 'text', 'studio.example.com')}
            ${field('Exposed Port', 'port', 'number', '8080')}
          </div>
          <div class="deploy-actions-row">
            <button type="button" class="mini-btn accent" data-export-provider-zip>Export CubePath Container ZIP</button>
          </div>
          <div class="cli-hint">Generates production <code>Dockerfile</code>, hardened <code>deploy/nginx.conf</code>, and <code>deploy/cubepath-deploy.sh</code>.</div>
        `;

      case 'pocketbase':
        return `
          <div class="deploy-form-grid">
            ${field('PocketBase Server URL', 'url', 'url', 'http://127.0.0.1:8090')}
            ${field('Admin Email', 'adminEmail', 'email', 'admin@example.com')}
          </div>
          <div class="deploy-actions-row">
            <button type="button" class="mini-btn accent" data-run-provider-action="pocketbase-health">Check /api/health Live</button>
            <button type="button" class="mini-btn" data-export-provider-zip>Download ZIP + pb_schema.json</button>
          </div>
          ${statusBanner}
          <div class="cli-hint">Import <code>pocketbase/pb_schema.json</code> in PocketBase Admin UI → Settings → Import collections.</div>
        `;

      case 'firebase':
        return `
          <div class="deploy-form-grid">
            ${field('Firebase Project ID', 'projectId', 'text', 'monograph-studio-prod')}
            ${field('Hosting Site ID', 'site', 'text', 'monograph-studio')}
            ${field('Public Directory', 'publicDir', 'text', 'dist')}
            ${field('Region', 'region', 'text', 'us-central1')}
          </div>
          <div class="deploy-actions-row">
            <button type="button" class="mini-btn accent" data-export-provider-zip>Export Firebase Project ZIP</button>
          </div>
          <div class="cli-hint">CLI: <code>npx firebase-tools deploy --only hosting,firestore:rules --project ${escapeHtml(cfg.projectId || 'your-project')}</code></div>
        `;

      case 'railway':
        return `
          <div class="deploy-form-grid">
            ${field('Railway Service Name', 'serviceName', 'text', 'monograph-web')}
            ${field('Region', 'region', 'text', 'us-west1')}
            ${field('Start Command', 'startCommand', 'text', 'npm start')}
            ${field('Healthcheck Path', 'healthcheckPath', 'text', '/api/health')}
          </div>
          <div class="deploy-actions-row">
            <button type="button" class="mini-btn accent" data-export-provider-zip>Export Railway Ready ZIP</button>
          </div>
          <div class="cli-hint">CLI: <code>railway up</code> · Includes <code>railway.toml</code>, <code>nixpacks.toml</code>, and <code>.env.example</code>.</div>
        `;

      default:
        return '';
    }
  }

  render() {
    const activeId = store.project.deploy?.provider || 'supabase';
    const meta = DEPLOY_PROVIDERS.find((p) => p.id === activeId) || DEPLOY_PROVIDERS[0];
    const generated = generateDeployFiles(store.project, activeId);

    this.mountEl.innerHTML = `
      <div class="deploy-layout">
        <aside class="deploy-sidebar">
          <div class="panel-header"><span>Cloud Providers (8)</span></div>
          <div class="provider-list">
            ${DEPLOY_PROVIDERS.map(
              (p) => `
              <button type="button" class="provider-item ${p.id === activeId ? 'is-active' : ''}" data-select-provider="${p.id}">
                <span class="provider-name">${escapeHtml(p.name)}</span>
                <span class="provider-cat">${escapeHtml(p.category)}</span>
              </button>`
            ).join('')}
          </div>
        </aside>

        <section class="deploy-main">
          <div class="deploy-hero-card">
            <div>
              <h2>${escapeHtml(meta.name)}</h2>
              <p>${escapeHtml(meta.summary)}</p>
            </div>
            <span class="insp-tag">${escapeHtml(meta.category.toUpperCase())}</span>
          </div>

          <div class="deploy-controls-card">
            ${this._renderProviderControls(activeId)}
          </div>

          <div class="deploy-artifacts">
            <div class="panel-subheader">Generated Provider Configuration Files (${generated.length})</div>
            <div class="deploy-file-grid">
              ${generated
                .map(
                  (file, idx) => `
                  <div class="deploy-file-card">
                    <div class="deploy-file-head">
                      <code>${escapeHtml(file.path)}</code>
                      <button type="button" class="mini-btn" data-copy-deploy-file="${idx}">Copy</button>
                    </div>
                    <pre class="code-viewer compact"><code>${highlightCode(file.content, file.lang)}</code></pre>
                  </div>`
                )
                .join('')}
            </div>
          </div>
        </section>
      </div>
    `;
  }
}
