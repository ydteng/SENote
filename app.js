'use strict';

/* ==== Crypto (AES-256-GCM + PBKDF2) ==== */
const Crypto = {
  ITER: 100000,
  async deriveKey(pw, salt) {
    const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: this.ITER, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  },
  async encrypt(text, pw) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await this.deriveKey(pw, salt);
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text));
    return { s: this.b2s(salt), i: this.b2s(iv), d: this.b2s(new Uint8Array(ct)) };
  },
  async decrypt(enc, pw) {
    try {
      const key = await this.deriveKey(pw, this.s2b(enc.s));
      const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: this.s2b(enc.i) }, key, this.s2b(enc.d));
      return new TextDecoder().decode(pt);
    } catch { throw new Error('密码错误'); }
  },
  b2s(b) { return btoa(String.fromCharCode(...b)); },
  s2b(s) { const r = atob(s); const b = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) b[i] = r.charCodeAt(i); return b; }
};

/* ==== Storage ==== */
const Store = {
  K: 'senote_notes', AK: 'senote_active',
  all() { try { return JSON.parse(localStorage.getItem(this.K)) || []; } catch { return []; } },
  save(n) { localStorage.setItem(this.K, JSON.stringify(n)); },
  get(id) { return this.all().find(x => x.id === id); },
  put(note) { const a = this.all(); const i = a.findIndex(x => x.id === note.id); if (i >= 0) a[i] = note; else a.unshift(note); this.save(a); },
  del(id) { this.save(this.all().filter(x => x.id !== id)); },
  activeId() { return localStorage.getItem(this.AK); },
  setActive(id) { if (id) localStorage.setItem(this.AK, id); else localStorage.removeItem(this.AK); },
  newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
};

/* ==== Toast ==== */
const Toast = {
  el: null,
  init() { this.el = document.getElementById('toast-container'); },
  show(msg, type = 'info', ms = 3000) {
    const t = document.createElement('div');
    t.className = 'toast toast-' + type;
    const icons = { success: '✓', error: '✗', info: 'ℹ', warning: '⚠' };
    t.innerHTML = `<span class="toast-icon">${icons[type] || 'ℹ'}</span><span>${msg}</span>`;
    this.el.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, ms);
  }
};

/* ==== Modal ==== */
const Modal = {
  ov: null, body: null, title: null, footer: null, _res: null,
  init() {
    this.ov = document.getElementById('modal-overlay');
    this.body = document.getElementById('modal-body');
    this.title = document.getElementById('modal-title');
    this.footer = document.getElementById('modal-footer');
    document.getElementById('modal-close').onclick = () => this.close();
    this.ov.addEventListener('click', e => { if (e.target === this.ov) this.close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && this.ov.classList.contains('active')) this.close(); });
  },
  open() { this.ov.classList.add('active'); },
  close(v = null) { this.ov.classList.remove('active'); if (this._res) { this._res(v); this._res = null; } },

  promptEncrypt() {
    return new Promise(res => {
      this._res = res;
      this.title.textContent = '🔒 加密选中文本';
      this.body.innerHTML = `
        <p class="modal-desc">输入密码来加密选中的文本。解密时需要此密码。</p>
        <div class="form-group"><label>密码</label><input type="password" id="m-pw" class="input" placeholder="输入密码" autocomplete="off"></div>
        <div class="form-group"><label>确认密码</label><input type="password" id="m-pw2" class="input" placeholder="再次输入密码" autocomplete="off"></div>
        <p class="form-hint" id="m-err"></p>`;
      this.footer.innerHTML = `<button class="btn btn-ghost" id="m-cancel">取消</button><button class="btn btn-accent" id="m-ok">加密</button>`;
      this.open();
      const pw = document.getElementById('m-pw'), pw2 = document.getElementById('m-pw2'), err = document.getElementById('m-err');
      pw.focus();
      document.getElementById('m-cancel').onclick = () => this.close();
      document.getElementById('m-ok').onclick = () => {
        if (!pw.value) { err.textContent = '请输入密码'; err.className = 'form-hint error'; return; }
        if (pw.value !== pw2.value) { err.textContent = '两次密码不一致'; err.className = 'form-hint error'; return; }
        this.close(pw.value);
      };
      pw.onkeydown = e => { if (e.key === 'Enter') pw2.focus(); };
      pw2.onkeydown = e => { if (e.key === 'Enter') document.getElementById('m-ok').click(); };
    });
  },

  promptDecrypt() {
    return new Promise(res => {
      this._res = res;
      this.title.textContent = '🔓 解密';
      this.body.innerHTML = `
        <p class="modal-desc">输入密码查看加密内容。</p>
        <div class="form-group"><label>密码</label><input type="password" id="m-pw" class="input" placeholder="输入密码" autocomplete="off"></div>
        <p class="form-hint" id="m-err"></p>`;
      this.footer.innerHTML = `<button class="btn btn-ghost" id="m-cancel">取消</button><button class="btn btn-accent" id="m-ok">解密</button>`;
      this.open();
      const pw = document.getElementById('m-pw');
      pw.focus();
      document.getElementById('m-cancel').onclick = () => this.close();
      document.getElementById('m-ok').onclick = () => {
        if (!pw.value) { document.getElementById('m-err').textContent = '请输入密码'; document.getElementById('m-err').className = 'form-hint error'; return; }
        this.close(pw.value);
      };
      pw.onkeydown = e => { if (e.key === 'Enter') document.getElementById('m-ok').click(); };
    });
  },

  showDecrypted(text) {
    return new Promise(res => {
      this._res = res;
      this.title.textContent = '🔓 解密内容';
      const escaped = document.createElement('div'); escaped.textContent = text;
      this.body.innerHTML = `<div class="decrypted-display"><pre class="decrypted-text">${escaped.innerHTML}</pre></div>`;
      this.footer.innerHTML = `<button class="btn btn-ghost" id="m-copy">📋 复制</button><button class="btn btn-danger" id="m-remove">移除加密</button><button class="btn btn-accent" id="m-done">关闭</button>`;
      this.open();
      document.getElementById('m-copy').onclick = () => { navigator.clipboard.writeText(text); Toast.show('已复制到剪贴板', 'success'); };
      document.getElementById('m-remove').onclick = () => this.close({ action: 'remove', text });
      document.getElementById('m-done').onclick = () => this.close();
    });
  }
};

/* ==== Editor ==== */
const Editor = {
  el: null, titleEl: null, _timer: null,
  init() {
    this.el = document.getElementById('editor');
    this.titleEl = document.getElementById('note-title');
    this.el.addEventListener('input', () => { this._autoSave(); this.updateStatus(); });
    this.titleEl.addEventListener('input', () => this._autoSave());
    this.el.addEventListener('click', e => {
      const blk = e.target.closest('.enc-block');
      if (blk) { e.preventDefault(); this.onBlockClick(blk); }
    });
    this.updateStatus();
  },

  _autoSave() { clearTimeout(this._timer); this._timer = setTimeout(() => App.saveCurrent(), 500); },

  setContent(html) { this.el.innerHTML = html || ''; this.updateStatus(); },
  getContent() { return this.el.innerHTML; },
  setTitle(t) { this.titleEl.value = t || ''; },
  getTitle() { return this.titleEl.value.trim() || 'Untitled Note'; },

  updateStatus() {
    const text = this.el.innerText || '';
    document.getElementById('char-count').textContent = text.length + ' characters';
    document.getElementById('enc-count').textContent = this.el.querySelectorAll('.enc-block').length + ' encrypted blocks';
  },

  async encryptSelection() {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) { Toast.show('请先选中要加密的文本', 'warning'); return; }
    const range = sel.getRangeAt(0);
    if (!this.el.contains(range.commonAncestorContainer)) { Toast.show('请在编辑器内选择文本', 'warning'); return; }
    // Prevent selecting across existing encrypted blocks
    const frag = range.cloneContents();
    if (frag.querySelector('.enc-block')) { Toast.show('选中内容不能包含已加密的块', 'warning'); return; }
    const plaintext = sel.toString();
    if (!plaintext.trim()) { Toast.show('选中内容为空', 'warning'); return; }

    const pw = await Modal.promptEncrypt();
    if (!pw) return;

    try {
      const enc = await Crypto.encrypt(plaintext, pw);
      const span = document.createElement('span');
      span.className = 'enc-block';
      span.contentEditable = 'false';
      span.dataset.enc = JSON.stringify(enc);
      span.innerHTML = '<span class="enc-block-dots"></span>';
      span.title = '点击查看加密内容';
      range.deleteContents();
      range.insertNode(span);
      sel.removeAllRanges();
      this._autoSave();
      this.updateStatus();
      Toast.show('加密成功', 'success');
    } catch (e) {
      Toast.show('加密失败: ' + e.message, 'error');
    }
  },

  async onBlockClick(block) {
    const pw = await Modal.promptDecrypt();
    if (!pw) return;
    try {
      const enc = JSON.parse(block.dataset.enc);
      const text = await Crypto.decrypt(enc, pw);
      const result = await Modal.showDecrypted(text);
      if (result && result.action === 'remove') {
        const textNode = document.createTextNode(result.text);
        block.parentNode.replaceChild(textNode, block);
        this._autoSave();
        this.updateStatus();
        Toast.show('已移除加密', 'success');
      }
    } catch {
      Toast.show('密码错误，无法解密', 'error');
    }
  }
};

/* ==== App ==== */
const App = {
  currentId: null,

  init() {
    Toast.init(); Modal.init(); Editor.init();
    document.getElementById('btn-new-note').onclick = () => this.createNote();
    document.getElementById('btn-encrypt').onclick = () => Editor.encryptSelection();
    document.getElementById('btn-export').onclick = () => this.exportAll();
    document.getElementById('btn-import').onclick = () => document.getElementById('file-input').click();
    document.getElementById('btn-export-single').onclick = () => this.exportSingle();
    document.getElementById('file-input').onchange = e => this.importFile(e);

    const notes = Store.all();
    if (notes.length) {
      const activeId = Store.activeId() || notes[0].id;
      this.switchTo(activeId);
    }
    this.renderList();
  },

  createNote() {
    const note = { id: Store.newId(), title: 'Untitled Note', content: '', createdAt: Date.now(), updatedAt: Date.now() };
    Store.put(note);
    this.switchTo(note.id);
    this.renderList();
    Editor.titleEl.focus();
    Editor.titleEl.select();
  },

  switchTo(id) {
    const note = Store.get(id);
    if (!note) return;
    this.currentId = id;
    Store.setActive(id);
    Editor.setTitle(note.title);
    Editor.setContent(note.content);
    document.getElementById('editor-view').style.display = 'flex';
    document.getElementById('empty-state').style.display = 'none';
    document.getElementById('editor-meta').textContent = '上次保存: ' + new Date(note.updatedAt).toLocaleString('zh-CN');
    this.renderList();
  },

  saveCurrent() {
    if (!this.currentId) return;
    const note = Store.get(this.currentId);
    if (!note) return;
    note.title = Editor.getTitle();
    note.content = Editor.getContent();
    note.updatedAt = Date.now();
    Store.put(note);
    document.getElementById('editor-meta').textContent = '上次保存: ' + new Date(note.updatedAt).toLocaleString('zh-CN');
    this.renderList();
  },

  deleteNote(id) {
    if (!confirm('确定要删除这篇笔记吗？')) return;
    Store.del(id);
    if (this.currentId === id) {
      this.currentId = null;
      const notes = Store.all();
      if (notes.length) this.switchTo(notes[0].id);
      else {
        document.getElementById('editor-view').style.display = 'none';
        document.getElementById('empty-state').style.display = 'flex';
        Store.setActive(null);
      }
    }
    this.renderList();
    Toast.show('笔记已删除', 'info');
  },

  renderList() {
    const list = document.getElementById('note-list');
    const notes = Store.all();
    if (!notes.length) { list.innerHTML = '<div style="padding:20px;text-align:center;color:var(--text-tertiary);font-size:12px;">暂无笔记</div>'; return; }
    list.innerHTML = notes.map(n => `
      <div class="note-item ${n.id === this.currentId ? 'active' : ''}" data-id="${n.id}">
        <span class="note-item-icon">📄</span>
        <div class="note-item-content">
          <div class="note-item-title">${this._esc(n.title || 'Untitled')}</div>
          <div class="note-item-date">${new Date(n.updatedAt).toLocaleDateString('zh-CN')}</div>
        </div>
        <button class="note-item-delete" data-del="${n.id}" title="删除">✕</button>
      </div>`).join('');

    list.querySelectorAll('.note-item').forEach(el => {
      el.addEventListener('click', e => {
        if (e.target.closest('.note-item-delete')) return;
        this.saveCurrent();
        this.switchTo(el.dataset.id);
      });
    });
    list.querySelectorAll('.note-item-delete').forEach(el => {
      el.addEventListener('click', e => { e.stopPropagation(); this.deleteNote(el.dataset.del); });
    });
  },

  exportAll() {
    const notes = Store.all();
    if (!notes.length) { Toast.show('没有可导出的笔记', 'warning'); return; }
    this._download('senote_backup_' + Date.now() + '.json', JSON.stringify(notes, null, 2));
    Toast.show('导出成功', 'success');
  },

  exportSingle() {
    if (!this.currentId) return;
    this.saveCurrent();
    const note = Store.get(this.currentId);
    this._download(`${note.title || 'note'}.json`, JSON.stringify(note, null, 2));
    Toast.show('笔记已导出', 'success');
  },

  importFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        const notes = Array.isArray(data) ? data : [data];
        let count = 0;
        notes.forEach(n => {
          if (n.id && n.title !== undefined) {
            n.id = Store.newId(); // avoid collision
            Store.put(n);
            count++;
          }
        });
        this.renderList();
        if (count) { this.switchTo(Store.all()[0].id); Toast.show(`成功导入 ${count} 篇笔记`, 'success'); }
        else Toast.show('文件格式不正确', 'error');
      } catch { Toast.show('导入失败，文件格式错误', 'error'); }
    };
    reader.readAsText(file);
    e.target.value = '';
  },

  _download(name, content) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  },

  _esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
};

document.addEventListener('DOMContentLoaded', () => App.init());
