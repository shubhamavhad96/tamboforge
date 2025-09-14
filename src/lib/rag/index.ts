import fs from "fs";
import path from "path";

type Chunk = {
  id: string;
  source: string;
  content: string;
  tokens: string[];
  tf: Record<string, number>;
  vec?: Record<string, number>;
};

let INDEX: { chunks: Chunk[]; idf: Record<string, number> } | null = null;

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9]+/g) || []).filter(t => t.length > 1);
}

function chunkify(md: string, source: string): Chunk[] {
  const parts = md.split(/\n\s*\n/g).map(p => p.trim()).filter(Boolean);
  return parts.map((p, i) => {
    const tokens = tokenize(p);
    const tf: Record<string, number> = {};
    for (const t of tokens) tf[t] = (tf[t] || 0) + 1;
    return { id: `${source}#${i}`, source, content: p, tokens, tf };
  });
}

function buildIndex(): { chunks: Chunk[]; idf: Record<string, number> } {
  const dir = path.join(process.cwd(), "docs");
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith(".md")) : [];
  const chunks: Chunk[] = [];
  for (const f of files) {
    const full = path.join(dir, f);
    const md = fs.readFileSync(full, "utf8");
    chunks.push(...chunkify(md, f));
  }
  // IDF
  const df: Record<string, number> = {};
  for (const c of chunks) {
    const seen = new Set<string>();
    for (const t of c.tokens) seen.add(t);
    for (const t of seen) df[t] = (df[t] || 0) + 1;
  }
  const N = Math.max(chunks.length, 1);
  const idf: Record<string, number> = {};
  for (const t in df) idf[t] = Math.log((N + 1) / (df[t] + 1)) + 1;

  // TF-IDF vectors
  for (const c of chunks) {
    const v: Record<string, number> = {};
    for (const t in c.tf) v[t] = (c.tf[t] / c.tokens.length) * (idf[t] || 0);
    c.vec = v;
  }
  return { chunks, idf };
}

function cosine(a: Record<string, number>, b: Record<string, number>): number {
  let dot = 0, na = 0, nb = 0;
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    const va = a[k] || 0, vb = b[k] || 0;
    dot += va * vb; na += va * va; nb += vb * vb;
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb) || 1;
  return dot / denom;
}

export function ragSearch(query: string, k = 5) {
  if (!INDEX) INDEX = buildIndex();
  const qTokens = tokenize(query);
  const qtf: Record<string, number> = {};
  for (const t of qTokens) qtf[t] = (qtf[t] || 0) + 1;

  const qvec: Record<string, number> = {};
  const idf = INDEX.idf;
  for (const t in qtf) qvec[t] = (qtf[t] / qTokens.length) * (idf[t] || 0);

  const scored = INDEX.chunks.map(c => ({
    id: c.id,
    source: c.source,
    content: c.content,
    score: cosine(qvec, c.vec || {})
  }));
  scored.sort((a,b)=>b.score-a.score);
  return scored.slice(0, k);
}
