type WorkerMessage =
  | { type: 'progress'; file: string; loaded: number; total: number }
  | { type: 'ready' }
  | { type: 'result'; id: number; vectors: number[][] }
  | { type: 'error'; id: number; message: string };

export type Progress = { loaded: number; total: number };

let worker: Worker | null = null;
let nextId = 0;

function getWorker(): Worker {
  // Plain module worker from /public, so the model library never enters the app bundle.
  worker ??= new Worker('/embed-worker.js', { type: 'module' });
  return worker;
}

/**
 * Embed sentences with a model running in a Web Worker in this browser.
 * The first call downloads the model (cached by the browser afterwards).
 */
export function embed(texts: string[], onProgress?: (p: Progress) => void): Promise<number[][]> {
  const w = getWorker();
  const id = ++nextId;
  // Several files download in parallel; report their combined progress.
  const files = new Map<string, Progress>();

  return new Promise((resolve, reject) => {
    function onMessage(event: MessageEvent<WorkerMessage>) {
      const msg = event.data;
      if (msg.type === 'progress') {
        files.set(msg.file, { loaded: msg.loaded, total: msg.total });
        let loaded = 0;
        let total = 0;
        for (const f of files.values()) {
          loaded += f.loaded;
          total += f.total;
        }
        onProgress?.({ loaded, total });
        return;
      }
      if (msg.type === 'ready' || msg.id !== id) return;
      cleanup();
      if (msg.type === 'result') resolve(msg.vectors);
      else reject(new Error(msg.message));
    }
    function onError() {
      cleanup();
      worker?.terminate();
      worker = null;
      reject(new Error('The in-browser model could not start.'));
    }
    function cleanup() {
      w.removeEventListener('message', onMessage);
      w.removeEventListener('error', onError);
    }
    w.addEventListener('message', onMessage);
    w.addEventListener('error', onError);
    w.postMessage({ id, texts });
  });
}
