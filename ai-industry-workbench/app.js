(function () {
  'use strict';
  const data = window.INDUSTRY_DATA;
  const core = window.IndustryCore;
  const storageKey = 'jiale-ai-industry-workspace-v1';
  const layerById = new Map(data.layers.map(x => [x.id, x]));
  const sourceById = new Map(data.sources.map(x => [x.id, x]));
  const $ = id => document.getElementById(id);
  let workspace = core.emptyWorkspace(), view = 'map', kind = '', savedOnly = false, toastTimer;
  let initialMessage = '';
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) workspace = core.validateWorkspace(JSON.parse(raw), data);
  } catch { initialMessage = '本地笔记暂未载入，请保留已有备份并检查浏览器存储权限。'; }
  function element(tag, text, className) {
    const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (className) el.className = className; return el;
  }
  function toast(message) { $('toast').textContent = message; $('toast').classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 4500); }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(workspace)); return true; }
    catch { toast('浏览器存储不可用，请立即导出笔记以保存本次修改。'); return false; }
  }
  function records() { return [...data.records, ...workspace.custom]; }
  function currentFilters() { return { query: $('search').value, layer: $('layer-filter').value, market: $('market-filter').value, savedOnly, bookmarks: workspace.bookmarks }; }
  function openLink(text, url, className = 'source-link') {
    const safe = core.safeURL(url);
    if (!safe) return element('span', `${text}（来源链接待核）`);
    const a = element('a', text, className); a.href = safe; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a;
  }
  function card(record, compact = false) {
    const layer = layerById.get(record.layer);
    const node = element('button', undefined, compact ? 'company-card' : 'knowledge-card'); node.type = 'button';
    node.style.setProperty('--accent', layer.color); node.dataset.record = record.id;
    const saved = workspace.bookmarks.includes(record.id);
    if (compact) {
      node.append(element('strong', `${record.name}${saved ? ' · 已收藏' : ''}`), element('small', [record.ticker, record.tags[0] || core.kindsCN[record.kind]].filter(Boolean).join(' / ')));
    } else {
      const kicker = element('div', undefined, 'card-kicker'); kicker.append(element('span', `${core.kindsCN[record.kind]} / ${layer.name}`), element('span', saved ? '已收藏' : record.date || record.ticker || ''));
      node.append(kicker, element('h3', record.name), element('p', record.summary));
    }
    node.onclick = () => showRecord(record.id); return node;
  }
  function renderMap() {
    const filters = currentFilters();
    const companies = core.search(records(), { ...filters, kind: 'company' });
    $('chain').replaceChildren();
    const layers = data.layers.filter(l => !filters.layer || l.id === filters.layer);
    for (const layer of layers) {
      const matching = companies.filter(r => r.layer === layer.id);
      if ((filters.query || filters.market || savedOnly) && !matching.length) continue;
      const col = element('section', undefined, 'chain-column'); col.style.setProperty('--accent', layer.color);
      const heading = element('div', undefined, 'chain-heading'); heading.append(element('span', layer.short, 'short'), element('h3', layer.name), element('p', layer.question)); col.append(heading);
      matching.forEach(r => col.append(card(r, true)));
      const metrics = element('div', undefined, 'layer-metrics'); layer.metrics.forEach(m => metrics.append(element('span', m))); col.append(metrics);
      const button = element('button', '查看环节知识', 'layer-link'); button.onclick = () => { $('layer-filter').value = layer.id; kind = ''; location.hash = 'library'; render(); }; col.append(button);
      $('chain').append(col);
    }
    $('map-count').textContent = `${companies.length} 家公司 / ${data.layers.length} 个研究环节`;
    $('empty-state').hidden = companies.length > 0;
  }
  function renderLibrary() {
    const filtered = core.search(records(), { ...currentFilters(), kind });
    $('library-grid').replaceChildren(...filtered.map(r => card(r)));
    $('library-count').textContent = `${filtered.length} 个${kind ? core.kindsCN[kind] : '知识'}条目`;
    $('kind-tabs').replaceChildren();
    for (const [value, label] of [['', '全部'], ...core.kinds.map(k => [k, core.kindsCN[k]])]) {
      const count = core.search(records(), { ...currentFilters(), kind: value }).length;
      const b = element('button', `${label} ${count}`); b.setAttribute('aria-pressed', String(kind === value));
      b.onclick = () => { kind = value; renderLibrary(); }; $('kind-tabs').append(b);
    }
    $('empty-state').hidden = filtered.length > 0;
  }
  function render() {
    ['map', 'compute', 'library'].forEach(v => { $(`${v}-view`).hidden = view !== v; });
    document.querySelectorAll('[data-view]').forEach(a => { if (a.dataset.view === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const texts = { map: ['沿着算力，理解 AI 产业。', '从基础设施到应用，把公司、技术与研究问题放在同一张地图上。'], compute: ['打开机架，观察算力的组成。', '旋转、拆解与逐层阅读，连接工程结构和产业研究。'], library: ['把资料，积累成自己的判断。', '检索原始来源，关联知识，并保留持续更新的研究笔记。'] };
    [$('page-title').textContent, $('page-subtitle').textContent] = texts[view];
    $('market-filter').disabled = view === 'compute'; $('layer-filter').disabled = view === 'compute'; $('search').disabled = view === 'compute'; $('saved-filter').disabled = view === 'compute';
    document.querySelector('.toolbar').hidden = view === 'compute';
    $('saved-filter').setAttribute('aria-pressed', String(savedOnly)); $('empty-state').hidden = true;
    if (view === 'map') renderMap();
    if (view === 'library') renderLibrary();
    if (view === 'compute') window.ComputeScene.refresh();
  }
  function showRecord(id) {
    const record = records().find(r => r.id === id); if (!record) return;
    const body = $('detail-body'); body.replaceChildren();
    const layer = layerById.get(record.layer);
    $('detail-kind').textContent = `${core.kindsCN[record.kind]} / ${layer.name}`;
    body.append(element('h2', record.name));
    if (record.ticker || record.date) body.append(element('p', record.ticker || record.date, 'footnote'));
    body.append(element('p', record.summary));
    const tags = element('div'); record.tags.forEach(t => tags.append(element('span', t, 'tag'))); body.append(tags);
    const bookmark = element('button', workspace.bookmarks.includes(id) ? '已收藏 · 取消收藏' : '收藏条目');
    bookmark.setAttribute('aria-pressed', String(workspace.bookmarks.includes(id)));
    bookmark.onclick = () => {
      workspace.bookmarks = workspace.bookmarks.includes(id) ? workspace.bookmarks.filter(x => x !== id) : [...workspace.bookmarks, id];
      save(); render(); bookmark.textContent = workspace.bookmarks.includes(id) ? '已收藏 · 取消收藏' : '收藏条目'; bookmark.setAttribute('aria-pressed', String(workspace.bookmarks.includes(id)));
    }; body.append(bookmark);
    if (record.questions.length) {
      body.append(element('h3', '研究时关注')); const list = element('ul'); record.questions.forEach(q => list.append(element('li', q))); body.append(list);
    }
    body.append(element('h3', '原始资料'));
    const list = element('ul', undefined, 'source-list');
    record.sources.forEach(id => {
      const s = sourceById.get(id); const li = element('li'); li.append(openLink(s.title, s.url), element('small', `原始资料 · 核对 ${s.accessed}`)); list.append(li);
    });
    if (record.sourceURL) { const li = element('li'); li.append(openLink('自建条目来源', record.sourceURL)); list.append(li); } body.append(list);
    if (record.related.length) {
      body.append(element('h3', '关联知识')); const links = element('div', undefined, 'related-links');
      record.related.forEach(id => { const r = records().find(x => x.id === id); if (!r) return; const b = element('button', r.name); b.onclick = () => showRecord(id); links.append(b); }); body.append(links);
    }
    body.append(element('h3', '我的研究笔记'));
    const label = element('label', '记录观点、依据、反方证据和后续跟踪项'); const textarea = element('textarea'); textarea.rows = 6; textarea.maxLength = 30000; textarea.id = 'research-note'; textarea.value = workspace.notes[id] || ''; label.append(textarea); body.append(label);
    const status = element('p', '笔记保存在当前浏览器，可在知识库导出备份。'); status.id = 'note-status';
    textarea.oninput = () => {
      workspace.notes[id] = textarea.value;
      status.textContent = save() ? '已保存到本机浏览器' : '当前修改保留在页面内，请导出备份。';
    }; body.append(status);
    if (id.startsWith('custom-')) {
      const remove = element('button', '删除自建条目');
      remove.onclick = () => {
        if (!confirm('删除该自建条目及其笔记？可以先导出备份。')) return;
        workspace.custom = workspace.custom.filter(r => r.id !== id); delete workspace.notes[id]; workspace.bookmarks = workspace.bookmarks.filter(x => x !== id); save(); $('detail').close(); render();
      }; body.append(remove);
    }
    if (!$('detail').open) $('detail').showModal(); else $('detail').scrollTop = 0;
  }
  data.layers.forEach(l => { $('layer-filter').append(new Option(l.name, l.id)); $('custom-layer').append(new Option(l.name, l.id)); });
  core.kinds.forEach(k => $('custom-kind').append(new Option(core.kindsCN[k], k)));
  function route() { const target = location.hash.slice(1); view = ['map', 'compute', 'library'].includes(target) ? target : 'map'; render(); }
  window.addEventListener('hashchange', route);
  $('search').oninput = render; $('layer-filter').onchange = render; $('market-filter').onchange = render;
  $('saved-filter').onclick = () => { savedOnly = !savedOnly; render(); };
  $('clear-filters').onclick = () => { $('search').value = ''; $('layer-filter').value = ''; $('market-filter').value = ''; savedOnly = false; kind = ''; render(); };
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) && !document.querySelector('dialog[open]') && view !== 'compute') { e.preventDefault(); $('search').focus(); }
  });
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => $(b.dataset.close).close());
  ['about-open', 'sources-open'].forEach(id => $(id).onclick = () => $('about').showModal());
  $('reference').append(openLink(data.reference.title, data.reference.url), element('span', `。${data.reference.note}`));
  data.sources.forEach(s => { const li = element('li'); li.append(openLink(s.title, s.url), element('small', `核对日期 ${s.accessed}`)); $('source-list').append(li); });
  $('export-workspace').onclick = () => {
    const blob = new Blob([JSON.stringify({ ...workspace, exportedAt: new Date().toISOString() }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const a = element('a'); a.href = url; a.download = 'jiale-ai-research-workspace.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); toast('笔记和自建条目已导出。');
  };
  $('import-workspace').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('请选择小于 5 MB 的工作区文件。');
      const incoming = core.validateWorkspace(JSON.parse(await file.text()), data);
      const mergedCustom = new Map(workspace.custom.map(r => [r.id, r]));
      for (const item of incoming.custom) {
        if (mergedCustom.has(item.id) && JSON.stringify(mergedCustom.get(item.id)) !== JSON.stringify(item)) throw new Error('自建条目版本冲突，请保留两个导出文件后再核对。');
        mergedCustom.set(item.id, item);
      }
      for (const [id, text] of Object.entries(incoming.notes)) {
        if (workspace.notes[id] && text && workspace.notes[id] !== text) throw new Error('存在不同版本的同一条笔记，请先保留备份并核对。');
      }
      const mergedNotes = { ...workspace.notes };
      for (const [id, text] of Object.entries(incoming.notes)) if (text || !mergedNotes[id]) mergedNotes[id] = text;
      workspace = core.validateWorkspace({ schemaVersion: 1, notes: mergedNotes, bookmarks: [...workspace.bookmarks, ...incoming.bookmarks], custom: [...mergedCustom.values()] }, data);
      const persisted = save(); render(); toast(persisted ? '已合并导入笔记、收藏和自建条目。' : '已在当前页面合并，请立即导出备份。');
    } catch (error) { toast(error instanceof SyntaxError ? '文件无法解析，请选择有效的 JSON 工作区。' : error.message); }
    finally { e.target.value = ''; }
  };
  $('custom-open').onclick = () => $('custom-dialog').showModal();
  $('custom-form').onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target); const url = core.safeURL(f.get('sourceURL'));
    if (!url) { toast('来源须为 http 或 https 链接。'); return; }
    const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const item = { id, kind: f.get('kind'), name: f.get('name').trim(), layer: f.get('layer'), summary: f.get('summary').trim(), sourceURL: url, sources: [], tags: [], related: [], questions: [], market: '自建' };
    try {
      workspace = core.validateWorkspace({ ...workspace, custom: [...workspace.custom, item] }, data); save();
      $('custom-dialog').close(); e.target.reset(); $('search').value = ''; $('layer-filter').value = ''; $('market-filter').value = ''; kind = ''; savedOnly = false;
      location.hash = 'library'; view = 'library'; render(); showRecord(id);
    } catch (error) { toast(error.message); }
  };
  window.ComputeScene.setOnSelect(showRecord);
  route(); if (initialMessage) toast(initialMessage);
})();
