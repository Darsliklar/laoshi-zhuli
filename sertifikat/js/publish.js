/* publish.js — write certificates.json straight to the GitHub repo that hosts verify.html.
   Uses a fine-grained token that the user creates and keeps in this browser only (localStorage). */
(function () {
  'use strict';
  const CG = (window.CG = window.CG || {});
  const API = 'https://api.github.com';
  const DEFAULTS = { owner: 'Darsliklar', repo: 'laoshi-zhuli', branch: 'main', path: 'sertifikat/certificates.json' };
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  function config() {
    const c = { ...DEFAULTS, ...(CG.storage.pref('github', {}) || {}) };
    let token = '';
    try { token = localStorage.getItem('cg.ghToken') || ''; } catch (e) { /* ignore */ }
    return { ...c, token };
  }
  function saveConfig(c) {
    const { token, ...rest } = c;
    CG.storage.setPref('github', rest);
    try { if (token) localStorage.setItem('cg.ghToken', token.trim()); else localStorage.removeItem('cg.ghToken'); } catch (e) { /* ignore */ }
  }
  function ready() { const c = config(); return !!(c.token && c.owner && c.repo && c.path); }

  async function gh(c, url, opts) {
    let r;
    try {
      r = await fetch(API + url, { ...opts, cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + c.token, 'X-GitHub-Api-Version': '2022-11-28', ...((opts && opts.headers) || {}) } });
    } catch (e) { throw new CG.UserError('gh_err_network'); }
    if (r.status === 401) throw new CG.UserError('gh_err_token');
    if (r.status === 403) throw new CG.UserError('gh_err_forbidden');
    return r;
  }
  const fileUrl = (c) => '/repos/' + encodeURIComponent(c.owner) + '/' + encodeURIComponent(c.repo) + '/contents/' + c.path.split('/').map(encodeURIComponent).join('/');

  async function test() {
    const c = config();
    if (!c.token) throw new CG.UserError('gh_err_token');
    const r = await gh(c, '/repos/' + encodeURIComponent(c.owner) + '/' + encodeURIComponent(c.repo));
    if (r.status === 404) throw new CG.UserError('gh_err_repo');
    const j = await r.json();
    if (!j.permissions || !j.permissions.push) throw new CG.UserError('gh_err_forbidden');
    // The account may have push rights while the token itself is read-only: probe with a PUT
    // that can never succeed (wrong sha). Write access → 409/422, read-only token → 403.
    const probe = await fetch(API + fileUrl(c), { method: 'PUT', cache: 'no-store',
      headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + c.token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'probe', content: '', sha: '0000000000000000000000000000000000000000', branch: c.branch }) }).catch(() => null);
    if (probe && (probe.status === 403 || probe.status === 401 || probe.status === 404)) throw new CG.UserError('gh_err_forbidden');
    return j.full_name;
  }

  /** Read current certificates.json from the repo → {json|null, sha|null} */
  async function read(c) {
    const r = await gh(c, fileUrl(c) + '?ref=' + encodeURIComponent(c.branch));
    if (r.status === 404) return { json: null, sha: null };
    if (!r.ok) throw new CG.UserError('gh_err_http', { code: r.status });
    const j = await r.json();
    let text;
    if (j.content) text = dec.decode(CG.verify.fromB64(j.content.replace(/\s/g, '')));
    else {
      const raw = await gh(c, fileUrl(c) + '?ref=' + encodeURIComponent(c.branch), { headers: { Accept: 'application/vnd.github.raw' } });
      text = await raw.text();
    }
    let json = null;
    try { json = JSON.parse(text); } catch (e) { json = null; }
    return { json, sha: j.sha };
  }

  async function write(c, json, sha, message) {
    const body = { message, content: CG.verify.toB64(enc.encode(JSON.stringify(json))), branch: c.branch };
    if (sha) body.sha = sha;
    const r = await gh(c, fileUrl(c), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (r.status === 409 || r.status === 422) return false; // changed meanwhile → caller retries
    if (!r.ok) throw new CG.UserError('gh_err_http', { code: r.status });
    return true;
  }

  /** Read → change → write, retrying once if the file changed in between */
  async function update(change, message) {
    const c = config();
    if (!c.token) throw new CG.UserError('gh_err_token');
    for (let attempt = 0; attempt < 3; attempt++) {
      const { json, sha } = await read(c);
      const res = await change(json);
      if (await write(c, res.json, sha, message)) return res;
    }
    throw new CG.UserError('gh_err_conflict');
  }

  /** Add the project's certificates to the published database (existing ones are kept) */
  function publish(addJson, title) {
    return update(async (cur) => {
      const json = await CG.verify.merge(cur, addJson, title);
      return { json, added: addJson.count, total: json.count };
    }, 'Sertifikatlar qo‘shildi: ' + addJson.count + ' ta');
  }

  function revoke(id, on) {
    return update(async (cur) => {
      const r = await CG.verify.setRevoked(cur, id, on);
      if (!r.found) throw new CG.UserError('gh_err_not_found', { id });
      return r;
    }, (on ? 'Sertifikat bekor qilindi: ' : 'Sertifikat tiklandi: ') + id);
  }

  CG.publish = { config, saveConfig, ready, test, publish, revoke, DEFAULTS };
})();
