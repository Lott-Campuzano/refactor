/**
 * Central reactive studio store for Refactor.
 * Manages project tree, design tokens, database schema, stack selection,
 * deploy configurations, Undo/Redo history, and localStorage autosave.
 */

import { STARTER_TEMPLATES, createNode, SECTION_TYPES, uid } from './templates.js';
import { injectCustomFontFace, loadGoogleFont } from './resources.js';

const STORAGE_KEY = 'refactor.studio.project.v1';
const UI_PREFS_KEY = 'refactor.studio.ui.v1';
const MAX_HISTORY = 60;

export function createDefaultDeployConfig() {
  return {
    provider: 'supabase',
    supabase: {
      url: '',
      anonKey: '',
      schema: 'public',
      projectRef: ''
    },
    vercel: {
      projectName: 'monograph-studio',
      token: '',
      teamId: '',
      outputDir: 'dist'
    },
    netlify: {
      siteName: 'monograph-studio',
      publishDir: '.',
      buildCommand: 'npm run build'
    },
    amplify: {
      appName: 'monograph-studio',
      branch: 'main',
      region: 'us-east-1',
      gen2: true
    },
    cubepath: {
      appName: 'monograph-studio',
      region: 'eu-central-1',
      domain: 'studio.example.com',
      port: 8080,
      cpus: 2,
      memoryMb: 2048
    },
    pocketbase: {
      url: 'http://127.0.0.1:8090',
      adminEmail: 'admin@example.com'
    },
    firebase: {
      projectId: 'monograph-studio-prod',
      site: 'monograph-studio',
      publicDir: 'dist',
      region: 'us-central1'
    },
    railway: {
      serviceName: 'monograph-web',
      region: 'us-west1',
      startCommand: 'npm start',
      healthcheckPath: '/api/health'
    }
  };
}

export function createProjectFromTemplate(templateId = 'editorial-studio') {
  const tpl = STARTER_TEMPLATES.find((t) => t.id === templateId) || STARTER_TEMPLATES[0];
  return {
    version: 1,
    projectName: tpl.name,
    templateId: tpl.id,
    tokens: structuredClone(tpl.tokens),
    nodes: tpl.buildNodes(),
    schema: structuredClone(tpl.schema),
    stack: {
      frontend: 'html',
      css: 'vanilla',
      backend: 'none',
      database: 'supabase'
    },
    deploy: createDefaultDeployConfig(),
    customFonts: []
  };
}

function cloneNodeWithFreshIds(node) {
  const copy = structuredClone(node);
  const reassign = (n) => {
    n.id = uid(n.type);
    if (Array.isArray(n.children)) {
      n.children.forEach(reassign);
    }
  };
  reassign(copy);
  copy.name = `${copy.name} Copy`;
  return copy;
}

export function findNode(nodes, id) {
  if (!id || !Array.isArray(nodes)) return null;
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children?.length) {
      const hit = findNode(node.children, id);
      if (hit) return hit;
    }
  }
  return null;
}

export function findNodeContext(nodes, id, parent = null) {
  if (!id || !Array.isArray(nodes)) return null;
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node.id === id) {
      return { node, parent, list: nodes, index: i };
    }
    if (node.children?.length) {
      const hit = findNodeContext(node.children, id, node);
      if (hit) return hit;
    }
  }
  return null;
}

export function flattenNodes(nodes, depth = 0, out = []) {
  for (const node of nodes) {
    out.push({ node, depth });
    if (node.children?.length) {
      flattenNodes(node.children, depth + 1, out);
    }
  }
  return out;
}

class StudioStore {
  constructor() {
    this.listeners = new Set();
    this.project = this._loadSavedProject();
    const savedUi = this._loadUiPrefs();

    this.ui = {
      persona: 'design', // 'design' | 'code' | 'data' | 'deploy'
      leftTab: 'layers', // 'layers' | 'elements' | 'media' | 'fonts'
      mediaSubTab: 'unsplash', // 'unsplash' | 'pexels' | 'magnific'
      fontsSubTab: 'google', // 'google' | 'fontesk' | '1001fonts'
      inspectorTab: 'design', // 'design' | 'content' | 'bindings'
      selectedId: this.project.nodes[1]?.id || this.project.nodes[0]?.id || null,
      selectedTableId: this.project.schema[0]?.id || null,
      viewport: 'desktop', // 'desktop' | 'tablet' | 'mobile'
      zoom: 0.78,
      panX: 0,
      panY: 0,
      showGrid: false,
      theme: savedUi.theme || 'dark',
      activeCodeFile: null,
      apiKeys: {
        unsplash: '',
        pexels: '',
        magnific: ''
      },
      toast: null
    };

    this.history = [structuredClone(this.project)];
    this.historyIndex = 0;
    this._saveTimer = null;

    // Hydrate fonts from saved project
    this._hydrateFonts();
  }

  _hydrateFonts() {
    if (this.project.tokens?.headingFont) loadGoogleFont(this.project.tokens.headingFont);
    if (this.project.tokens?.bodyFont) loadGoogleFont(this.project.tokens.bodyFont);
    if (this.project.tokens?.monoFont) loadGoogleFont(this.project.tokens.monoFont);
    for (const font of this.project.customFonts || []) {
      injectCustomFontFace(font);
    }
  }

  _loadSavedProject() {
    if (typeof localStorage === 'undefined') {
      return createProjectFromTemplate('editorial-studio');
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createProjectFromTemplate('editorial-studio');
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.nodes) || !parsed.tokens) {
        return createProjectFromTemplate('editorial-studio');
      }
      const fallback = createProjectFromTemplate('editorial-studio');
      return {
        ...fallback,
        ...parsed,
        tokens: { ...fallback.tokens, ...(parsed.tokens || {}) },
        stack: { ...fallback.stack, ...(parsed.stack || {}) },
        deploy: {
          ...createDefaultDeployConfig(),
          ...(parsed.deploy || {})
        },
        schema: Array.isArray(parsed.schema) ? parsed.schema : fallback.schema,
        customFonts: Array.isArray(parsed.customFonts) ? parsed.customFonts : []
      };
    } catch {
      return createProjectFromTemplate('editorial-studio');
    }
  }

  _loadUiPrefs() {
    if (typeof localStorage === 'undefined') return {};
    try {
      return JSON.parse(localStorage.getItem(UI_PREFS_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  _scheduleAutosave() {
    if (typeof localStorage === 'undefined') return;
    clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.project));
      } catch {
        // Fallback: save without large embedded custom font data URLs if storage quota exceeded
        try {
          const compact = {
            ...this.project,
            customFonts: (this.project.customFonts || []).map((f) => ({ ...f, dataUrl: '' }))
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
        } catch {
          // Ignore quota error silently
        }
      }
    }, 180);
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(scope = 'all') {
    for (const fn of this.listeners) {
      fn(scope, this);
    }
  }

  setUI(patch, scope = 'ui') {
    Object.assign(this.ui, patch);
    if (patch.theme && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(UI_PREFS_KEY, JSON.stringify({ theme: this.ui.theme }));
      } catch {
        // Ignore
      }
    }
    this.emit(scope);
  }

  notify(message, tone = 'info') {
    this.ui.toast = { message, tone, ts: Date.now() };
    this.emit('toast');
  }

  /**
   * Commit a project mutation with Undo/Redo snapshot recording.
   * @param {(project: object) => void} mutator
   * @param {string} [scope]
   * @param {boolean} [recordHistory]
   */
  mutate(mutator, scope = 'all', recordHistory = true) {
    mutator(this.project);
    if (recordHistory) {
      if (this.historyIndex < this.history.length - 1) {
        this.history = this.history.slice(0, this.historyIndex + 1);
      }
      this.history.push(structuredClone(this.project));
      if (this.history.length > MAX_HISTORY) {
        this.history.shift();
      }
      this.historyIndex = this.history.length - 1;
    }
    this._scheduleAutosave();
    this.emit(scope);
  }

  canUndo() {
    return this.historyIndex > 0;
  }

  canRedo() {
    return this.historyIndex < this.history.length - 1;
  }

  undo() {
    if (!this.canUndo()) return;
    this.historyIndex -= 1;
    this.project = structuredClone(this.history[this.historyIndex]);
    if (this.ui.selectedId && !findNode(this.project.nodes, this.ui.selectedId)) {
      this.ui.selectedId = this.project.nodes[0]?.id || null;
    }
    this._scheduleAutosave();
    this.emit('all');
    this.notify('Undid last change');
  }

  redo() {
    if (!this.canRedo()) return;
    this.historyIndex += 1;
    this.project = structuredClone(this.history[this.historyIndex]);
    this._scheduleAutosave();
    this.emit('all');
    this.notify('Redid change');
  }

  getSelectedNode() {
    return findNode(this.project.nodes, this.ui.selectedId);
  }

  selectNode(id) {
    this.ui.selectedId = id;
    this.emit('selection');
  }

  addNode(type, overrides = {}) {
    const newNode = createNode(type, overrides);
    this.mutate((project) => {
      const selectedCtx = findNodeContext(project.nodes, this.ui.selectedId);
      // Sections always insert at root level (right after the current root section).
      // Components insert inside the selected section if one is active, or at root otherwise.
      if (SECTION_TYPES.has(type)) {
        if (selectedCtx && !selectedCtx.parent) {
          project.nodes.splice(selectedCtx.index + 1, 0, newNode);
        } else {
          const footerIdx = project.nodes.findIndex((n) => n.type === 'footer');
          if (footerIdx >= 0 && type !== 'footer') {
            project.nodes.splice(footerIdx, 0, newNode);
          } else {
            project.nodes.push(newNode);
          }
        }
      } else if (selectedCtx) {
        if (SECTION_TYPES.has(selectedCtx.node.type) && selectedCtx.node.type !== 'navbar' && selectedCtx.node.type !== 'footer') {
          selectedCtx.node.children = selectedCtx.node.children || [];
          selectedCtx.node.children.push(newNode);
        } else if (selectedCtx.parent) {
          selectedCtx.list.splice(selectedCtx.index + 1, 0, newNode);
        } else {
          project.nodes.splice(selectedCtx.index + 1, 0, newNode);
        }
      } else {
        project.nodes.push(newNode);
      }
      this.ui.selectedId = newNode.id;
    });
    this.notify(`Added ${newNode.name}`);
    return newNode;
  }

  deleteNode(id) {
    const targetId = id || this.ui.selectedId;
    if (!targetId) return;
    let deletedName = '';
    this.mutate((project) => {
      const ctx = findNodeContext(project.nodes, targetId);
      if (!ctx || ctx.node.locked) return;
      deletedName = ctx.node.name;
      ctx.list.splice(ctx.index, 1);
      if (this.ui.selectedId === targetId) {
        const next = ctx.list[ctx.index] || ctx.list[ctx.index - 1] || ctx.parent || project.nodes[0] || null;
        this.ui.selectedId = next ? next.id : null;
      }
    });
    if (deletedName) this.notify(`Deleted ${deletedName}`);
  }

  duplicateNode(id) {
    const targetId = id || this.ui.selectedId;
    if (!targetId) return;
    let cloneName = '';
    this.mutate((project) => {
      const ctx = findNodeContext(project.nodes, targetId);
      if (!ctx) return;
      const cloned = cloneNodeWithFreshIds(ctx.node);
      ctx.list.splice(ctx.index + 1, 0, cloned);
      this.ui.selectedId = cloned.id;
      cloneName = cloned.name;
    });
    if (cloneName) this.notify(`Duplicated as ${cloneName}`);
  }

  moveNodeStep(id, delta) {
    const targetId = id || this.ui.selectedId;
    if (!targetId) return;
    this.mutate((project) => {
      const ctx = findNodeContext(project.nodes, targetId);
      if (!ctx) return;
      const nextIndex = ctx.index + delta;
      if (nextIndex < 0 || nextIndex >= ctx.list.length) return;
      const [item] = ctx.list.splice(ctx.index, 1);
      ctx.list.splice(nextIndex, 0, item);
    });
  }

  reorderNodes(draggedId, targetId, position = 'before') {
    if (!draggedId || !targetId || draggedId === targetId) return;
    this.mutate((project) => {
      const dragCtx = findNodeContext(project.nodes, draggedId);
      const targetCtx = findNodeContext(project.nodes, targetId);
      if (!dragCtx || !targetCtx) return;

      // Prevent dragging a parent into its own subtree
      if (findNode(dragCtx.node.children || [], targetId)) return;

      const [moved] = dragCtx.list.splice(dragCtx.index, 1);
      const freshTarget = findNodeContext(project.nodes, targetId);
      if (!freshTarget) {
        project.nodes.push(moved);
        return;
      }

      if (position === 'inside' && SECTION_TYPES.has(freshTarget.node.type) && !SECTION_TYPES.has(moved.type)) {
        freshTarget.node.children = freshTarget.node.children || [];
        freshTarget.node.children.push(moved);
      } else {
        const insertIdx = position === 'after' ? freshTarget.index + 1 : freshTarget.index;
        freshTarget.list.splice(insertIdx, 0, moved);
      }
    });
  }

  updateNode(id, updater, recordHistory = true) {
    this.mutate(
      (project) => {
        const node = findNode(project.nodes, id);
        if (!node) return;
        updater(node);
      },
      'all',
      recordHistory
    );
  }

  loadTemplate(templateId) {
    const next = createProjectFromTemplate(templateId);
    // Preserve current stack & deploy settings while swapping layout/tokens/schema
    next.stack = structuredClone(this.project.stack);
    next.deploy = structuredClone(this.project.deploy);
    this.mutate((project) => {
      Object.assign(project, next);
      this.ui.selectedId = project.nodes[1]?.id || project.nodes[0]?.id || null;
      this.ui.selectedTableId = project.schema[0]?.id || null;
    });
    this._hydrateFonts();
    this.notify(`Loaded template: ${next.projectName}`);
  }

  exportProjectJson() {
    return JSON.stringify(this.project, null, 2);
  }

  importProjectJson(rawText) {
    const parsed = JSON.parse(rawText);
    if (!parsed || !Array.isArray(parsed.nodes) || !parsed.tokens) {
      throw new Error('Invalid Refactor project JSON: missing nodes or tokens.');
    }
    const fallback = createProjectFromTemplate('editorial-studio');
    const merged = {
      ...fallback,
      ...parsed,
      tokens: { ...fallback.tokens, ...(parsed.tokens || {}) },
      stack: { ...fallback.stack, ...(parsed.stack || {}) },
      deploy: { ...createDefaultDeployConfig(), ...(parsed.deploy || {}) },
      schema: Array.isArray(parsed.schema) ? parsed.schema : fallback.schema,
      customFonts: Array.isArray(parsed.customFonts) ? parsed.customFonts : []
    };
    this.mutate((project) => {
      Object.assign(project, merged);
      this.ui.selectedId = project.nodes[0]?.id || null;
      this.ui.selectedTableId = project.schema[0]?.id || null;
    });
    this._hydrateFonts();
    this.notify(`Imported project "${merged.projectName}"`);
  }
}

export const store = new StudioStore();
