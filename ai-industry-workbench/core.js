(function (root) {
  'use strict';
  const kinds = ['company', 'concept', 'sector', 'event', 'person'];
  const kindsCN = { company: '公司', concept: '概念', sector: '子行业', event: '事件', person: '人物' };
  function safeURL(value) {
    try { const u = new URL(value); return ['https:', 'http:'].includes(u.protocol) ? u.href : null; }
    catch { return null; }
  }
  function search(records, { query = '', layer = '', kind = '', market = '', savedOnly = false, bookmarks = [] } = {}) {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return records.filter(r => (!layer || r.layer === layer) && (!kind || r.kind === kind) && (!market || r.market === market)
      && (!savedOnly || bookmarks.includes(r.id)) && tokens.every(t => `${r.name} ${r.ticker || ''} ${r.summary} ${r.tags.join(' ')}`.toLowerCase().includes(t)));
  }
  function emptyWorkspace() { return { schemaVersion: 1, notes: {}, bookmarks: [], custom: [] }; }
  function validateWorkspace(input, base) {
    if (!input || input.schemaVersion !== 1 || typeof input.notes !== 'object' || Array.isArray(input.notes) || input.notes === null
      || !Array.isArray(input.bookmarks) || !Array.isArray(input.custom) || input.custom.length > 1000) throw new Error('工作区格式不正确，请选择本应用导出的 JSON。');
    const ids = new Set(base.records.map(r => r.id));
    const layers = new Set(base.layers.map(l => l.id));
    const custom = input.custom.map(r => {
      if (!r || typeof r.id !== 'string' || !/^custom-[a-zA-Z0-9-]+$/.test(r.id) || ids.has(r.id) || !kinds.includes(r.kind)
        || !layers.has(r.layer) || typeof r.name !== 'string' || !r.name.trim() || r.name.length > 120 || typeof r.summary !== 'string'
        || !r.summary.trim() || r.summary.length > 20000 || !safeURL(r.sourceURL)) throw new Error('自建条目含有重复编号、缺失字段或无效来源链接。');
      ids.add(r.id);
      return { id: r.id, name: r.name, kind: r.kind, layer: r.layer, summary: r.summary, sourceURL: safeURL(r.sourceURL), sources: [], tags: [], related: [], questions: [], market: '自建' };
    });
    const notes = Object.create(null);
    for (const [id, text] of Object.entries(input.notes)) {
      if (!ids.has(id) || typeof text !== 'string' || text.length > 30000) throw new Error('笔记引用了未知条目，或内容超出长度限制。');
      notes[id] = text;
    }
    if (!input.bookmarks.every(id => typeof id === 'string' && ids.has(id))) throw new Error('收藏中有未知条目。');
    return { schemaVersion: 1, notes, bookmarks: [...new Set(input.bookmarks)], custom };
  }
  const api = { kinds, kindsCN, safeURL, search, emptyWorkspace, validateWorkspace };
  root.IndustryCore = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
