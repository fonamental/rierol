const MANIFEST = {
  id: 'org.community.rierol',
  version: '1.0.1',
  name: 'Rierol',
  description: 'Agrega i prioritza reproduccions doblades o subtitulades en català (Torrentio, Comet i MediaFusion).',
  resources: ['stream'],
  types: ['movie', 'series'],
  idPrefixes: ['tt'],
  catalogs: [],
  behaviorHints: {
    configurable: true,
    configurationRequired: false
  },
  config: [
    {
      key: 'rdKey',
      type: 'text',
      title: 'Real-Debrid API Key (Opcional - obtén-la a real-debrid.com/apitoken)',
      required: false
    },
    {
      key: 'mode',
      type: 'select',
      title: 'Mode de filtratge',
      options: ['Només Català / Dual', 'Català primer + altres idiomes'],
      default: 'Només Català / Dual'
    }
  ]
};

const CONFIGURE_HTML = `<!DOCTYPE html>
<html lang="ca">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Rierol — Configuració</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #0f1115;
      --card: #181b22;
      --border: #2a2f3a;
      --text: #f3f4f6;
      --muted: #9ca3af;
      --accent: #e11d48;
      --accent-hover: #be123c;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 24px;
    }
    .card {
      width: 100%;
      max-width: 440px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 28px;
    }
    h1 { margin: 0 0 6px; font-size: 1.35rem; font-weight: 600; }
    p.subtitle { margin: 0 0 22px; color: var(--muted); font-size: 0.9rem; line-height: 1.45; }
    label { display: block; font-size: 0.85rem; font-weight: 500; margin-bottom: 6px; }
    input, select {
      width: 100%;
      padding: 10px 12px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      font-size: 0.92rem;
      margin-bottom: 18px;
    }
    input:focus, select:focus { outline: 2px solid var(--accent); border-color: transparent; }
    .hint { display: block; margin: -12px 0 18px; font-size: 0.78rem; color: var(--muted); }
    .hint a { color: #f43f5e; text-decoration: none; }
    .actions { display: flex; gap: 10px; margin-top: 6px; }
    button, a.btn {
      flex: 1;
      text-align: center;
      padding: 11px 14px;
      border-radius: 8px;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      border: none;
    }
    .btn-primary { background: var(--accent); color: #fff; }
    .btn-primary:hover { background: var(--accent-hover); }
    .btn-secondary { background: transparent; color: var(--text); border: 1px solid var(--border); }
    .btn-secondary:hover { background: #222630; }
    #status { margin-top: 12px; font-size: 0.8rem; color: #4ade80; min-height: 1.1em; text-align: center; }
  </style>
</head>
<body>
  <main class="card">
    <h1>Rierol</h1>
    <p class="subtitle">
      Agrega i prioritza fonts doblades o subtitulades en català des de Torrentio, Comet i MediaFusion.
    </p>

    <label for="rdKey">Real-Debrid API Key (opcional)</label>
    <input id="rdKey" type="text" placeholder="Enganxa la teva clau API..." autocomplete="off" />
    <span class="hint">
      Obtén-la a <a href="https://real-debrid.com/apitoken" target="_blank" rel="noopener">real-debrid.com/apitoken</a>. Si ho deixes buit, s'utilitzaran torrents P2P.
    </span>

    <label for="mode">Mode de filtratge</label>
    <select id="mode">
      <option value="Només Català / Dual">Només Català / Dual</option>
      <option value="Català primer + altres idiomes">Català primer + altres idiomes</option>
    </select>

    <div class="actions">
      <a id="installBtn" class="btn btn-primary" href="#">Instal·lar a Stremio</a>
      <button id="copyBtn" type="button" class="btn btn-secondary">Copiar enllaç</button>
    </div>
    <div id="status"></div>
  </main>

  <script>
    const rdInput = document.getElementById('rdKey');
    const modeSelect = document.getElementById('mode');
    const installBtn = document.getElementById('installBtn');
    const copyBtn = document.getElementById('copyBtn');
    const statusEl = document.getElementById('status');

    function buildManifestUrl(protocol) {
      const config = {
        rdKey: rdInput.value.trim(),
        mode: modeSelect.value
      };
      const encoded = encodeURIComponent(JSON.stringify(config));
      return protocol + '//' + window.location.host + '/' + encoded + '/manifest.json';
    }

    function updateLinks() {
      installBtn.href = buildManifestUrl('stremio:');
    }

    rdInput.addEventListener('input', updateLinks);
    modeSelect.addEventListener('change', updateLinks);
    updateLinks();

    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(buildManifestUrl(window.location.protocol));
        statusEl.textContent = 'Enllaç copiat al porta-retalls.';
        setTimeout(() => { statusEl.textContent = ''; }, 2500);
      } catch {
        statusEl.textContent = "No s'ha pogut copiar automàticament.";
      }
    });
  </script>
</body>
</html>`;

const PURE_CATALAN_REGEX = /\b(catal[aà]|catalan|vo[\s.-]?cat|cat[\s.-]?dub)\b/i;
const DUAL_CATALAN_REGEX = /\b(cat|dual[\s.-]?cat|cat[\s.-]?(esp|cast|eng|jap)|(?:esp|cast|eng|jap)[\s.-]?cat)\b/i;
const FALSE_POSITIVE_REGEX = /\b(catv|cat5|cat6)\b/i;

function scoreCatalanStream(stream) {
  const text = [
    stream.name,
    stream.title,
    stream.description,
    stream.behaviorHints?.filename
  ].filter(Boolean).join(' ');

  if (FALSE_POSITIVE_REGEX.test(text) && !PURE_CATALAN_REGEX.test(text)) return 0;
  if (PURE_CATALAN_REGEX.test(text)) return 2;
  if (DUAL_CATALAN_REGEX.test(text)) return 1;
  return 0;
}

function getTorrentioUrl(type, id, rdKey) {
  const encodedId = encodeURIComponent(id);
  if (rdKey) {
    return `https://torrentio.strem.fun/realdebrid=${encodeURIComponent(rdKey)}/stream/${type}/${encodedId}.json`;
  }
  return `https://torrentio.strem.fun/stream/${type}/${encodedId}.json`;
}

function getCometUrl(type, id, rdKey) {
  const encodedId = encodeURIComponent(id);
  const cometConfig = {
    maxResultsPerResolution: 0,
    maxSize: 0,
    cachedOnly: false,
    removeTrash: true,
    debridServices: rdKey ? [{ service: 'realdebrid', apiKey: rdKey }] : [],
    enableTorrent: !rdKey,
    scrapeDebridAccountTorrents: false,
    languages: { exclude: [], preferred: ['ca', 'es', 'en'] },
    resolutions: {},
    options: {
      remove_ranks_under: -10000000000,
      allow_english_in_languages: true,
      remove_unknown_languages: false
    }
  };
  const encodedConfig = Buffer.from(JSON.stringify(cometConfig)).toString('base64');
  return `https://comet.elfhosted.com/${encodedConfig}/stream/${type}/${encodedId}.json`;
}

const mediaFusionTokenCache = new Map();

async function getMediaFusionUrl(type, id, rdKey) {
  const encodedId = encodeURIComponent(id);
  const cacheKey = rdKey || 'p2p';

  if (!mediaFusionTokenCache.has(cacheKey)) {
    const mfConfig = rdKey
      ? {
          streaming_provider: {
            service: 'realdebrid',
            token: rdKey,
            only_show_cached_streams: false
          }
        }
      : {};

    const res = await fetch('https://mediafusion.elfhosted.com/encrypt-user-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mfConfig),
      signal: AbortSignal.timeout(4000)
    });

    if (!res.ok) throw new Error(`MediaFusion encrypt HTTP ${res.status}`);
    const data = await res.json();
    if (!data.encrypted_str) throw new Error('Missing encrypted_str');
    mediaFusionTokenCache.set(cacheKey, data.encrypted_str);
  }

  return `https://mediafusion.elfhosted.com/${mediaFusionTokenCache.get(cacheKey)}/stream/${type}/${encodedId}.json`;
}

async function fetchFromAllScrapers(type, id, rdKey) {
  const tasks = [
    fetch(getTorrentioUrl(type, id, rdKey), {
      signal: AbortSignal.timeout(7000),
      headers: { Accept: 'application/json' }
    }).then((r) => (r.ok ? r.json() : { streams: [] })),

    fetch(getCometUrl(type, id, rdKey), {
      signal: AbortSignal.timeout(7000),
      headers: { Accept: 'application/json' }
    }).then((r) => (r.ok ? r.json() : { streams: [] })),

    getMediaFusionUrl(type, id, rdKey)
      .then((url) =>
        fetch(url, {
          signal: AbortSignal.timeout(7000),
          headers: { Accept: 'application/json' }
        })
      )
      .then((r) => (r.ok ? r.json() : { streams: [] }))
  ];

  const results = await Promise.allSettled(tasks);
  const allStreams = results
    .filter((res) => res.status === 'fulfilled')
    .flatMap((res) => (Array.isArray(res.value.streams) ? res.value.streams : []));

  const seen = new Set();
  return allStreams.filter((stream) => {
    const key = (stream.infoHash || stream.url || '').toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.end(JSON.stringify(data));
}

function parseConfigFromSegment(segment) {
  if (!segment) return {};
  try {
    return JSON.parse(decodeURIComponent(segment));
  } catch {
    return {};
  }
}

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', '*');
    res.end();
    return;
  }

  const rawPath = (req.url || '/').split('?')[0];
  const segments = rawPath.split('/').filter(Boolean);

  if (segments.length === 0 || (segments.length === 1 && segments[0] === 'configure')) {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(CONFIGURE_HTML);
    return;
  }

  if (segments[segments.length - 1] === 'manifest.json') {
    return sendJson(res, 200, MANIFEST);
  }

  const streamIdx = segments.indexOf('stream');
  if (streamIdx !== -1 && segments.length >= streamIdx + 3) {
    const configSegment = streamIdx > 0 ? segments[streamIdx - 1] : null;
    const config = parseConfigFromSegment(configSegment);
    const type = segments[streamIdx + 1];
    const id = decodeURIComponent(segments[streamIdx + 2].replace(/\.json$/i, ''));

    try {
      const rdKey = (config.rdKey || '').trim();
      const rawStreams = await fetchFromAllScrapers(type, id, rdKey);
      const showAllFallback = config.mode === 'Català primer + altres idiomes';

      const scored = rawStreams
        .map((stream) => ({ stream, score: scoreCatalanStream(stream) }))
        .filter((item) => showAllFallback || item.score > 0)
        .sort((a, b) => b.score - a.score)
        .map(({ stream, score }) => {
          if (score === 0) return stream;
          const badge = score === 2 ? '[CATALÀ]' : '[CAT / DUAL]';
          return {
            ...stream,
            name: `${badge} ${stream.name || 'Stream'}`,
            behaviorHints: {
              ...stream.behaviorHints,
              bingeGroup: 'catalan-dub-group'
            }
          };
        });

      return sendJson(res, 200, { streams: scored });
    } catch (err) {
      console.error('Stream error:', err);
      return sendJson(res, 200, { streams: [] });
    }
  }

  sendJson(res, 404, { error: 'Not found' });
};
