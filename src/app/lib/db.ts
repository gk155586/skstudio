import fs from "fs";
import path from "path";

function resolveDataDir(): string {
  const candidates = [
    path.join(process.cwd(), "data"),
    path.join(process.cwd(), "..", "data"),
    path.resolve(process.cwd(), "data"),
    path.resolve("data"),
  ];

  for (const dir of candidates) {
    try {
      if (fs.existsSync(dir)) return dir;
    } catch {}
  }

  const defaultDir = path.join(process.cwd(), "data");
  try {
    if (!fs.existsSync(defaultDir)) {
      fs.mkdirSync(defaultDir, { recursive: true });
    }
  } catch {}
  return defaultDir;
}

interface CacheRecord {
  data: any;
  mtimeMs: number;
  lastChecked: number;
}

// Persistent hot in-memory store for ultra-fast <0.1ms reads with external mtime verification
const dbStore = new Map<string, CacheRecord>();
const indexStore = new Map<string, unknown>();
const STAT_CHECK_INTERVAL_MS = 2000;

// Per-file async write serialization queues so unrelated collections never block each other
const fileQueues = new Map<string, Promise<boolean>>();

function cloneValue<T>(val: T): T {
  if (val === null || val === undefined) return val;
  if (typeof val !== "object") return val;
  return structuredClone(val);
}

function invalidateDerivedIndexes(filename: string) {
  for (const key of indexStore.keys()) {
    if (key.startsWith(`${filename}:`)) {
      indexStore.delete(key);
    }
  }
}

export const atomicDb = {
  readJson<T = any>(filename: string, defaultVal: any = []): T {
    const dataDir = resolveDataDir();
    const filePath = path.join(dataDir, filename);
    const now = Date.now();

    const cached = dbStore.get(filename);
    if (cached) {
      // Fast path: serve immediately from RAM without touching disk within stat window
      if (now - cached.lastChecked < STAT_CHECK_INTERVAL_MS) {
        return cached.data as T;
      }

      try {
        const stat = fs.statSync(filePath);
        cached.lastChecked = now;
        if (stat.mtimeMs === cached.mtimeMs) {
          return cached.data as T;
        }
      } catch {
        return cached.data as T;
      }
    }

    try {
      if (fs.existsSync(filePath)) {
        const stat = fs.statSync(filePath);
        const raw = fs.readFileSync(filePath, "utf8");
        const parsed = raw.trim() ? JSON.parse(raw) : cloneValue(defaultVal);
        dbStore.set(filename, {
          data: parsed,
          mtimeMs: stat.mtimeMs,
          lastChecked: now,
        });
        invalidateDerivedIndexes(filename);
        return parsed as T;
      }
    } catch (error) {
      console.error(`[RealTimeDB] Failed to read "${filename}":`, error);
    }

    return cloneValue(defaultVal);
  },

  /**
   * Returns a cached derived index (e.g., sorted frames array, approved reviews, active packages)
   * computed once per data revision in memory for O(1) instant retrieval.
   */
  getIndexed<R>(filename: string, indexName: string, defaultVal: any, builder: (raw: any) => R): R {
    const raw = this.readJson(filename, defaultVal);
    const key = `${filename}:${indexName}`;
    if (indexStore.has(key)) {
      return indexStore.get(key) as R;
    }
    const built = builder(raw);
    indexStore.set(key, built);
    return built;
  },

  async writeJson(filename: string, content: any): Promise<boolean> {
    const prevQueue = fileQueues.get(filename) || Promise.resolve(true);

    const nextPromise = prevQueue
      .catch(() => true)
      .then(async () => {
        try {
          const dataDir = resolveDataDir();
          if (!fs.existsSync(dataDir)) {
            await fs.promises.mkdir(dataDir, { recursive: true });
          }

          const filePath = path.join(dataDir, filename);
          const tempPath = `${filePath}.tmp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
          const serialized = JSON.stringify(content, null, 2);

          // Non-blocking async disk write + atomic rename
          await fs.promises.writeFile(tempPath, serialized, "utf8");
          await fs.promises.rename(tempPath, filePath);

          const stat = await fs.promises.stat(filePath);
          dbStore.set(filename, {
            data: content,
            mtimeMs: stat.mtimeMs,
            lastChecked: Date.now(),
          });
          invalidateDerivedIndexes(filename);
          return true;
        } catch (error) {
          console.error(`[RealTimeDB] Write failed on "${filename}":`, error);
          return false;
        }
      });

    fileQueues.set(filename, nextPromise);
    return nextPromise;
  },
};
