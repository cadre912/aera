// Vero's server: keeps the AI key out of the app. Stores and logs nothing.
// Uses Groq if you add a key (npx wrangler secret put GROQ_API_KEY), otherwise Cloudflare's own free AI.
import PROMPT from '../../app/vero-prompt.txt';
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export function build(b) {
  if (!b || !Array.isArray(b.messages)) return null;
  const m = b.messages.slice(-12).filter(x => x && (x.role === 'user' || x.role === 'assistant') && typeof x.content === 'string').map(x => ({ role: x.role, content: x.content.slice(0, 2000) }));
  if (!m.length || m[m.length - 1].role !== 'user') return null;
  return [{ role: 'system', content: PROMPT }, { role: 'system', content: "The user's AERA data, for reference only:\n" + String(b.context || '').slice(0, 4000) }, ...m];
}
async function groq(env, messages) {
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { authorization: 'Bearer ' + env.GROQ_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ model: 'openai/gpt-oss-120b', messages, reasoning_effort: 'low', max_completion_tokens: 1500, response_format: { type: 'json_object' } }) });
  if (!r.ok) throw new Error('groq ' + r.status);
  return (await r.json()).choices[0].message.content;
}
async function cloudflare(env, messages) {
  const r = await env.AI.run('@cf/meta/llama-3.1-8b-instruct-fast', { messages, max_tokens: 700 });
  return typeof r.response === 'string' ? r.response : JSON.stringify(r.response);
}
export default {
  async fetch(q, env) {
    if (q.method !== 'POST') return json({ error: 'POST only' }, 405);
    if (!(await env.LIMIT.limit({ key: q.headers.get('cf-connecting-ip') || 'x' })).success) return json({ error: 'slow down' }, 429);
    const raw = await q.text(); if (raw.length > 40000) return json({ error: 'too long' }, 413);
    let m; try { m = build(JSON.parse(raw)); } catch { m = null; }
    if (!m) return json({ error: 'bad request' }, 400);
    for (const f of env.GROQ_API_KEY ? [groq, cloudflare] : [cloudflare]) try {
      const t = await f(env, m); try { return json(JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1))); } catch { return json({ reply: t.slice(0, 1500), actions: [] }); }
    } catch {}
    return json({ error: 'busy' }, 429);
  }
};
