const U = 'https://fyohvjcbxgbgtcovnzme.supabase.co';
const K = 'sb_publishable_8SVQnDWBGKkhRaEEsoUH1g_bF7ZQPdS';
let session = null;
export const setSession = (s) => { session = s; };

async function call(path, { method = 'GET', body, headers = {} } = {}) {
  const h = { apikey: K, 'Content-Type': 'application/json', ...headers };
  if (session && session.access_token) h.Authorization = 'Bearer ' + session.access_token;
  const r = await fetch(U + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  let j = null;
  try { j = txt ? JSON.parse(txt) : null; } catch (e) {}
  if (!r.ok) {
    const e = new Error((j && (j.msg || j.message || j.error_description || j.error)) || 'Error');
    e.status = r.status;
    throw e;
  }
  return j;
}

export const getBooks = () => call('/rest/v1/books?select=*&order=created_at.desc');
export const getStats = () => call('/rest/v1/book_stats?select=*');
export const getChapters = (id) => call('/rest/v1/chapters?select=id,idx,title&book_id=eq.' + id + '&order=idx.asc');
export const getChapter = (id) => call('/rest/v1/chapters?select=body&id=eq.' + id).then((r) => (r[0] && r[0].body) || '');
export const getReviews = (id) => call('/rest/v1/reviews?select=*&book_id=eq.' + id + '&order=created_at.desc&limit=30');
export const postReview = (r) => call('/rest/v1/reviews?on_conflict=book_id,user_id', { method: 'POST', body: r, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } });
export const signUp = (email, password, name) => call('/auth/v1/signup', { method: 'POST', body: { email, password, data: { name } } });
export const signIn = (email, password) => call('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } });
export const refresh = (rt) => call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: rt } });
export const updateUser = (data) => call('/auth/v1/user', { method: 'PUT', body: { data } });
