// Lazy chunks are same-origin, build-generated code evaluated in this shared
// module scope. Registration hooks retain their closures after evaluation.
const LAZY_PROMISES = new Map();

async function loadPeyvandChunk(descriptor) {
  if (LAZY_PROMISES.has(descriptor.key)) return LAZY_PROMISES.get(descriptor.key);
  const promise = (async () => {
    const response = await fetch(descriptor.url, { credentials: 'same-origin' });
    if (!response.ok) throw new Error(`Lazy chunk ${descriptor.key} failed with HTTP ${response.status}`);
    const source = await response.text();
    eval(source);
  })().catch(error => {
    LAZY_PROMISES.delete(descriptor.key);
    throw error;
  });
  LAZY_PROMISES.set(descriptor.key, promise);
  return promise;
}

async function ensurePeyvandModule(id) {
  const registered = getPeyvandModule(id);
  if (registered) return registered;
  const descriptor = PV_MODULE_META[id]?.lazy;
  if (!descriptor) return null;
  await loadPeyvandChunk(descriptor);
  return getPeyvandModule(id);
}

function prefetchPeyvandModule(id) {
  if (!PV_MODULE_META[id]?.lazy) return Promise.resolve();
  return ensurePeyvandModule(id).catch(error => console.warn(`Module prefetch failed: ${id}`, error));
}

// Warm chunks on intent and during idle time without mounting their views.
document.addEventListener('pointerover', event => {
  const nav = event.target.closest('.pv-nav-item[data-view]');
  if (nav) prefetchPeyvandModule(nav.dataset.view);
}, { passive: true });
document.addEventListener('focusin', event => {
  const nav = event.target.closest('.pv-nav-item[data-view]');
  if (nav) prefetchPeyvandModule(nav.dataset.view);
});
if (!window.__pvDisableIdlePrefetch) {
  const prefetchAll = () => Object.values(PV_MODULE_META).forEach(module => {
    if (module.lazy) prefetchPeyvandModule(module.id);
  });
  if (window.requestIdleCallback) window.requestIdleCallback(prefetchAll, { timeout: 2500 });
  else setTimeout(prefetchAll, 2500);
}
