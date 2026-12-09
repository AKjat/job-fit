// Runs a small sentence-embedding model entirely in the visitor's browser (no server, no API key).
// Loaded as a module worker so the ~23 MB model download and inference never block the page.
// Library: Transformers.js (Apache-2.0), pinned and served from the jsDelivr CDN.
import {
  pipeline,
  env,
} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.0/dist/transformers.min.js';

const MODEL = 'Xenova/all-MiniLM-L6-v2';

env.allowLocalModels = false; // always fetch from the Hugging Face hub; the browser caches it

let extractorPromise = null;

function getExtractor() {
  extractorPromise ??= pipeline('feature-extraction', MODEL, {
    dtype: 'q8',
    progress_callback: (p) => {
      if (p.status === 'progress' && typeof p.total === 'number') {
        self.postMessage({ type: 'progress', file: p.file, loaded: p.loaded, total: p.total });
      }
    },
  }).catch((err) => {
    extractorPromise = null; // allow a retry after a network failure
    throw err;
  });
  return extractorPromise;
}

self.addEventListener('message', async (event) => {
  const { id, texts } = event.data ?? {};
  if (!Array.isArray(texts)) return;
  try {
    const extractor = await getExtractor();
    self.postMessage({ type: 'ready' });
    const output = await extractor(texts, { pooling: 'mean', normalize: true });
    self.postMessage({ type: 'result', id, vectors: output.tolist() });
  } catch (err) {
    self.postMessage({
      type: 'error',
      id,
      message: err instanceof Error ? err.message : String(err),
    });
  }
});
