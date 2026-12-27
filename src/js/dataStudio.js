/**
 * Data & DB Persona — Visual Relational & Document Schema Designer.
 * Feeds live schema output into PostgreSQL, MySQL, MariaDB, Supabase (SQL + RLS),
 * PocketBase (pb_schema.json), Firebase (firestore.rules), Laravel migrations,
 * Express routes, and PHP PDO endpoints.
 */

import { store } from './state.js';
import { uid } from './templates.js';
import {
  escapeHtml,
  generateSqlSchema,
  generatePocketBaseSchema,
  generateFirestoreRules,
  highlightCode
} from './codegen.js';

const COLUMN_TYPES = [
  'uuid',
  'serial',
  'text',
  'varchar',
  'email',
  'integer',
  'numeric',
  'boolean',
  'timestamp',
  'jsonb'
];

const TABLE_PRESETS = {
  users: {
    name: 'users',
    rls: true,
    timestamps: true,
    columns: [
      { name: 'id', type: 'uuid', pk: true, nullable: false, unique: true, defaultVal: 'gen_random_uuid()', references: '' },
      { name: 'email', type: 'email', pk: false, nullable: false, unique: true, defaultVal: '', references: '' },
      { name: 'full_name', type: 'varchar', pk: false, nullable: true, unique: false, defaultVal: '', references: '' },
      { name: 'role', type: 'varchar', pk: false, nullable: false, unique: false, defaultVal: "'member'", references: '' }
    ]
  },
  posts: {
    name: 'posts',
    rls: true,
    timestamps: true,
    columns: [
      { name: 'id', type: 'uuid', pk: true, nullable: false, unique: true, defaultVal: 'gen_random_uuid()', references: '' },
      { name: 'author_id', type: 'uuid', pk: false, nullable: true, unique: false, defaultVal: '', references: 'users.id' },
      { name: 'slug', type: 'varchar', pk: false, nullable: false, unique: true, defaultVal: '', references: '' },
      { name: 'title', type: 'text', pk: false, nullable: false, unique: false, defaultVal: '', references: '' },
      { name: 'body', type: 'text', pk: false, nullable: true, unique: false, defaultVal: '', references: '' },
      { name: 'published', type: 'boolean', pk: false, nullable: false, unique: false, defaultVal: 'false', references: '' }
    ]
  },
  products: {
    name: 'products',
    rls: false,
    timestamps: true,
    columns: [
      { name: 'id', type: 'uuid', pk: true, nullable: false, unique: true, defaultVal: 'gen_random_uuid()', references: '' },
      { name: 'sku', type: 'varchar', pk: false, nullable: false, unique: true, defaultVal: '', references: '' },
      { name: 'name', type: 'varchar', pk: false, nullable: false, unique: false, defaultVal: '', references: '' },
      { name: 'price_cents', type: 'integer', pk: false, nullable: false, unique: false, defaultVal: '0', references: '' },
      { name: 'active', type: 'boolean', pk: false, nullable: false, unique: false, defaultVal: 'true', references: '' }
    ]
  },
  orders: {
    name: 'orders',
    rls: true,
    timestamps: true,
    columns: [
      { name: 'id', type: 'uuid', pk: true, nullable: false, unique: true, defaultVal: 'gen_random_uuid()', references: '' },
      { name: 'user_id', type: 'uuid', pk: false, nullable: true, unique: false, defaultVal: '', references: 'users.id' },
      { name: 'product_id', type: 'uuid', pk: false, nullable: true, unique: false, defaultVal: '', references: 'products.id' },
      { name: 'total_cents', type: 'integer', pk: false, nullable: false, unique: false, defaultVal: '0', references: '' },
      { name: 'status', type: 'varchar', pk: false, nullable: false, unique: false, defaultVal: "'pending'", references: '' }
    ]
  }
};

export class DataStudio {
  constructor(mountEl) {
    this.mountEl = mountEl;
    this.previewFormat = 'supabase';
    this._bindEvents();
  }

  _bindEvents() {
    this.mountEl.addEventListener('click', (e) => {
      const selTable = e.target.closest('[data-select-table]');
      if (selTable) {
        store.setUI({ selectedTableId: selTable.dataset.selectTable }, 'data');
        return;
      }

      const addTableBtn = e.target.closest('[data-add-table]');
      if (addTableBtn) {
        const newId = uid('tbl');
        const idx = (store.project.schema || []).length + 1;
        store.mutate((p) => {
          p.schema.push({
            id: newId,
            name: `table_${idx}`,
            rls: true,
            timestamps: true,
            columns: [
              { name: 'id', type: 'uuid', pk: true, nullable: false, unique: true, defaultVal: 'gen_random_uuid()', references: '' },
              { name: 'title', type: 'text', pk: false, nullable: false, unique: false, defaultVal: '', references: '' }
            ]
          });
        }, 'data');
        store.setUI({ selectedTableId: newId }, 'data');
        store.notify('Added new database table');
        return;
      }

      const presetBtn = e.target.closest('[data-preset-table]');
      if (presetBtn) {
        const key = presetBtn.dataset.presetTable;
        const tpl = TABLE_PRESETS[key];
        if (!tpl) return;
        const newId = uid('tbl');
        const existingNames = new Set((store.project.schema || []).map((t) => t.name));
        let name = tpl.name;
        if (existingNames.has(name)) name = `${name}_${existingNames.size + 1}`;
        store.mutate((p) => {
          p.schema.push({ ...structuredClone(tpl), id: newId, name });
        }, 'data');
        store.setUI({ selectedTableId: newId }, 'data');
        store.notify(`Added "${name}" preset table`);
        return;
      }

      const delTableBtn = e.target.closest('[data-delete-table]');
      if (delTableBtn) {
        const id = delTableBtn.dataset.deleteTable;
        store.mutate((p) => {
          p.schema = p.schema.filter((t) => t.id !== id);
        }, 'data');
        store.setUI({ selectedTableId: store.project.schema[0]?.id || null }, 'data');
        store.notify('Deleted table');
        return;
      }

      const addColBtn = e.target.closest('[data-add-col]');
      if (addColBtn) {
        const tId = addColBtn.dataset.addCol;
        store.mutate((p) => {
          const tbl = p.schema.find((t) => t.id === tId);
          if (!tbl) return;
          tbl.columns.push({
            name: `column_${tbl.columns.length + 1}`,
            type: 'text',
            pk: false,
            nullable: true,
            unique: false,
            defaultVal: '',
            references: ''
          });
        }, 'data');
        return;
      }

      const delColBtn = e.target.closest('[data-del-col]');
      if (delColBtn) {
        const [tId, idxStr] = delColBtn.dataset.delCol.split(':');
        const idx = Number(idxStr);
        store.mutate((p) => {
          const tbl = p.schema.find((t) => t.id === tId);
          if (!tbl || tbl.columns.length <= 1) return;
          tbl.columns.splice(idx, 1);
        }, 'data');
        return;
      }

      const fmtBtn = e.target.closest('[data-preview-format]');
      if (fmtBtn) {
        this.previewFormat = fmtBtn.dataset.previewFormat;
        this.render();
        return;
      }

      const copyBtn = e.target.closest('[data-copy-schema]');
      if (copyBtn) {
        const { code } = this._generatePreviewOutput();
        navigator.clipboard?.writeText(code);
        store.notify('Copied generated schema to clipboard');
      }
    });

    this.mountEl.addEventListener('change', (e) => {
      const target = e.target;
      const tId = target.dataset.tableId;
      if (!tId) return;

      if (target.dataset.tableProp) {
        const prop = target.dataset.tableProp;
        const val = target.type === 'checkbox' ? target.checked : target.value.trim();
        store.mutate((p) => {
          const tbl = p.schema.find((t) => t.id === tId);
          if (!tbl) return;
          tbl[prop] = val;
        }, 'data');
        return;
      }

      if (target.dataset.colIdx !== undefined && target.dataset.colProp) {
        const idx = Number(target.dataset.colIdx);
        const prop = target.dataset.colProp;
        const val = target.type === 'checkbox' ? target.checked : target.value;
        store.mutate((p) => {
          const tbl = p.schema.find((t) => t.id === tId);
          if (!tbl || !tbl.columns[idx]) return;
          tbl.columns[idx][prop] = val;
        }, 'data');
      }
    });
  }

  _generatePreviewOutput() {
    const schema = store.project.schema || [];
    if (this.previewFormat === 'postgresql') {
      return { lang: 'sql', label: 'PostgreSQL DDL', code: generateSqlSchema(schema, 'postgresql', false) };
    }
    if (this.previewFormat === 'mysql') {
      return { lang: 'sql', label: 'MySQL 8 DDL', code: generateSqlSchema(schema, 'mysql', false) };
    }
    if (this.previewFormat === 'mariadb') {
      return { lang: 'sql', label: 'MariaDB 11 DDL', code: generateSqlSchema(schema, 'mariadb', false) };
    }
    if (this.previewFormat === 'pocketbase') {
      return { lang: 'json', label: 'PocketBase pb_schema.json', code: generatePocketBaseSchema(schema) };
    }
    if (this.previewFormat === 'firebase') {
      return { lang: 'js', label: 'Firebase firestore.rules', code: generateFirestoreRules(schema) };
    }
    return { lang: 'sql', label: 'Supabase SQL + RLS', code: generateSqlSchema(schema, 'supabase', true) };
  }

  render() {
    const tables = store.project.schema || [];
    let selected = tables.find((t) => t.id === store.ui.selectedTableId) || tables[0] || null;
    if (selected && store.ui.selectedTableId !== selected.id) {
      store.ui.selectedTableId = selected.id;
    }

    const fkTargets = [];
    for (const tbl of tables) {
      for (const col of tbl.columns || []) {
        if (col.pk || col.unique) {
          fkTargets.push(`${tbl.name}.${col.name}`);
        }
      }
    }

    const preview = this._generatePreviewOutput();

    this.mountEl.innerHTML = `
      <div class="data-layout">
        <aside class="data-sidebar">
          <div class="panel-header">
            <span>Tables (${tables.length})</span>
            <button type="button" class="mini-btn accent" data-add-table>+ Table</button>
          </div>
          <div class="data-table-list">
            ${tables
              .map(
                (t) => `
                <button type="button" class="data-table-item ${selected?.id === t.id ? 'is-active' : ''}" data-select-table="${escapeHtml(t.id)}">
                  <span class="data-table-name">${escapeHtml(t.name)}</span>
                  <span class="data-table-meta">${t.columns.length} cols${t.rls ? ' · RLS' : ''}</span>
                </button>`
              )
              .join('')}
          </div>
          <div class="data-presets">
            <div class="panel-subheader">Quick Presets</div>
            <div class="preset-chip-grid">
              ${Object.keys(TABLE_PRESETS)
                .map((k) => `<button type="button" class="mini-btn" data-preset-table="${k}">+ ${k}</button>`)
                .join('')}
            </div>
          </div>
        </aside>

        <section class="data-editor">
          ${selected ? `
          <div class="data-editor-head">
            <div class="data-editor-title-row">
              <label class="inline-field">
                <span>Table Name</span>
                <input type="text" data-table-id="${escapeHtml(selected.id)}" data-table-prop="name" value="${escapeHtml(selected.name)}" />
              </label>
              <label class="inline-check">
                <input type="checkbox" data-table-id="${escapeHtml(selected.id)}" data-table-prop="rls" ${selected.rls ? 'checked' : ''} />
                <span>Row-Level Security (RLS)</span>
              </label>
              <label class="inline-check">
                <input type="checkbox" data-table-id="${escapeHtml(selected.id)}" data-table-prop="timestamps" ${selected.timestamps ? 'checked' : ''} />
                <span>created_at / updated_at</span>
              </label>
            </div>
            <div class="data-editor-actions">
              <button type="button" class="mini-btn accent" data-add-col="${escapeHtml(selected.id)}">+ Add Column</button>
              <button type="button" class="mini-btn danger" data-delete-table="${escapeHtml(selected.id)}">Delete Table</button>
            </div>
          </div>

          <div class="data-grid-wrap">
            <table class="schema-table">
              <thead>
                <tr>
                  <th>Column</th>
                  <th>Type</th>
                  <th>PK</th>
                  <th>Null</th>
                  <th>Uniq</th>
                  <th>Default</th>
                  <th>Foreign Key Relation</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${(selected.columns || [])
                  .map(
                    (col, idx) => `
                    <tr>
                      <td><input type="text" data-table-id="${escapeHtml(selected.id)}" data-col-idx="${idx}" data-col-prop="name" value="${escapeHtml(col.name)}" /></td>
                      <td>
                        <select data-table-id="${escapeHtml(selected.id)}" data-col-idx="${idx}" data-col-prop="type">
                          ${COLUMN_TYPES.map((tp) => `<option value="${tp}" ${col.type === tp ? 'selected' : ''}>${tp}</option>`).join('')}
                        </select>
                      </td>
                      <td class="cell-center"><input type="checkbox" data-table-id="${escapeHtml(selected.id)}" data-col-idx="${idx}" data-col-prop="pk" ${col.pk ? 'checked' : ''} /></td>
                      <td class="cell-center"><input type="checkbox" data-table-id="${escapeHtml(selected.id)}" data-col-idx="${idx}" data-col-prop="nullable" ${col.nullable ? 'checked' : ''} /></td>
                      <td class="cell-center"><input type="checkbox" data-table-id="${escapeHtml(selected.id)}" data-col-idx="${idx}" data-col-prop="unique" ${col.unique ? 'checked' : ''} /></td>
                      <td><input type="text" data-table-id="${escapeHtml(selected.id)}" data-col-idx="${idx}" data-col-prop="defaultVal" value="${escapeHtml(col.defaultVal || '')}" placeholder="none" /></td>
                      <td>
                        <select data-table-id="${escapeHtml(selected.id)}" data-col-idx="${idx}" data-col-prop="references">
                          <option value="">— None —</option>
                          ${fkTargets
                            .filter((ref) => !ref.startsWith(`${selected.name}.`))
                            .map((ref) => `<option value="${escapeHtml(ref)}" ${col.references === ref ? 'selected' : ''}>${escapeHtml(ref)}</option>`)
                            .join('')}
                        </select>
                      </td>
                      <td class="cell-center"><button type="button" class="icon-mini" data-del-col="${escapeHtml(selected.id)}:${idx}" title="Remove column">✕</button></td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>

          <div class="er-strip">
            <div class="panel-subheader">Schema Overview &amp; Relations</div>
            <div class="er-cards">
              ${tables
                .map(
                  (t) => `
                  <div class="er-card ${t.id === selected.id ? 'is-active' : ''}" data-select-table="${escapeHtml(t.id)}">
                    <div class="er-card-head">
                      <strong>${escapeHtml(t.name)}</strong>
                      <span>${t.rls ? 'RLS ON' : 'PUBLIC'}</span>
                    </div>
                    <ul>
                      ${t.columns
                        .map(
                          (c) => `<li><span>${c.pk ? '<em class="pk-badge">PK</em> ' : ''}${escapeHtml(c.name)}</span><code>${escapeHtml(c.type)}${c.references ? ` → ${escapeHtml(c.references)}` : ''}</code></li>`
                        )
                        .join('')}
                    </ul>
                  </div>`
                )
                .join('')}
            </div>
          </div>
          ` : `<div class="empty-state">No tables defined yet. Click "+ Table" to begin designing your schema.</div>`}
        </section>

        <aside class="data-preview">
          <div class="panel-header">
            <span>Live DDL Output</span>
            <button type="button" class="mini-btn" data-copy-schema>Copy</button>
          </div>
          <div class="format-pills">
            ${[
              ['supabase', 'Supabase'],
              ['postgresql', 'PostgreSQL'],
              ['mysql', 'MySQL'],
              ['mariadb', 'MariaDB'],
              ['pocketbase', 'PocketBase'],
              ['firebase', 'Firebase']
            ]
              .map(
                ([id, label]) =>
                  `<button type="button" class="pill-btn ${this.previewFormat === id ? 'is-active' : ''}" data-preview-format="${id}">${label}</button>`
              )
              .join('')}
          </div>
          <pre class="code-viewer"><code>${highlightCode(preview.code, preview.lang)}</code></pre>
        </aside>
      </div>
    `;
  }
}
