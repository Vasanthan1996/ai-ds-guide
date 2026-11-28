import {useCallback, useEffect, useMemo, useState} from 'react';
import {useAllDocsData} from '@docusaurus/plugin-content-docs/client';
import {PARTS, docIdFor, pathFor} from '@site/src/data/curriculum';

/** Set of doc ids that exist in /docs (= modules that are written). */
export function useReadyDocIds() {
  const all = useAllDocsData();
  return useMemo(() => {
    const ids = new Set();
    Object.values(all).forEach((plugin) =>
      plugin.versions.forEach((v) => v.docs.forEach((d) => ids.add(d.id))),
    );
    return ids;
  }, [all]);
}

/** Curriculum enriched with `ready` + `path` for every module. */
export function useCurriculum() {
  const ready = useReadyDocIds();
  return useMemo(
    () =>
      PARTS.map((part) => {
        const modules = part.modules.map((mod) => ({
          ...mod,
          ready: ready.has(docIdFor(part, mod)),
          path: pathFor(part, mod),
        }));
        const readyCount = modules.filter((x) => x.ready).length;
        return {
          ...part,
          modules,
          readyCount,
          path: pathFor(part),
          hasIndex: ready.has(`${part.slug}/index`),
          status:
            readyCount === 0
              ? 'soon'
              : readyCount === modules.length
                ? 'ready'
                : 'progress',
        };
      }),
    [ready],
  );
}

const KEY = 'aids-progress-v1';
const EVENT = 'aids-progress-change';

function read() {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || '{}');
  } catch (e) {
    return {};
  }
}

/** Per-browser learning progress (module path → completion timestamp). */
export function useProgress() {
  const [done, setDone] = useState({});
  useEffect(() => {
    const sync = () => setDone(read());
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener(EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(EVENT, sync);
    };
  }, []);
  const toggle = useCallback((path) => {
    const next = read();
    if (next[path]) delete next[path];
    else next[path] = Date.now();
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch (e) {
      /* storage unavailable (private mode) — ignore */
    }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return {done, toggle};
}
