const fs = require('fs');
const path = require('path');
const { addonBuilder, getRouter } = require('stremio-addon-sdk');

const manifest = {
    id: 'org.community.catalan.streams',
    version: '1.0.0',
    name: 'Català Streams',
    description: 'Agrega i prioritza reproduccions doblades o subtitulades en català (Torrentio, Comet     description: 'Agrega i rces: ['stream'],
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
            title: 'Real-Debrid API Key (Opcional - obtén-la a [real-debrid.com/apitoken](https://real-debrid.com/apitoken))',
            required: false
        },
        {
            key: 'mode',
            type: 'select',
            title: 'Mode de filtratge',
            options: ['Només Català / Dual', 'Català primer + altres idiomes'],
            default: 'Només Català / Dual'
            default: 'Not builder = new addonBuilder(manifest);

const PURE_CATALAN_REGEX = /\b(catal[aà]|catalan|vo[\s.-]const PURE_CATALAb)const PURE_CATALAN_REGEX = /\b(catal[a�t|dual[\s.-]?cat|cat[\s.-]?(esp|cast|eng|jap)|(?:esp|const PURE_CATALAN_REGEX = /\b(catal[aà]|catalan|vo[\s.-]const PURE_CATALAb)const PURE_CATALAN_REGEX = /\b(catal[a�t|dual[\s.-]?cat|cat[\s.-]?(esp   stream.name,
        stream.title,
        stream.description,
        stream.behaviorHints?.f        stream.behaviorHinan        stream.behaviorHints?.f    E_REGEX.test(text) && !PURE_CATAL        stream.behaviorH       return 0;
    }
    i    i    i    i    i    i    i    i    i    i    i    i    i    i    i    i    i    i    i    i    i    i    i    i    i    i    return 0;
}

function getTofunction l(type, id, function getTofunction dedId = encodeURIComponent(id)function getTofunction l(type, id, funtps://torrentio.strem.fun/realdebrid=$](https://torrentio.strem.fun/realdebrid=$){encodeURIComponent(rdKey)}/stream/${type}/${encodedId}.json`;
    }
    return `[https://torrentio.strem.fun/stream/$](https://torrentio.strem.fun/stream/$){type}/${encodedId}.json`;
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
        optio        optio        optio        optio        optio        optio        optio        optio        optio        optio        optio        opti        }
    };
    const encodedConfig = Buffer.from(JSON.stringify(cometConfig)).toString('base64');
    return `[https://comet.elfhosted.com/$](https://comet.elfhosted.com/$){encodedConfig}/stream/${type}/${encodedId}.json`;
}

const mediaFusionTokenCache = new Map();

async fasync fasync fasync fasync fasync fasync fasync fasync fasync fasync fasync fasync fasync fasync fasync fasync frdKey || 'p2p';

    if (!mediaFusionTokenCach    if (!mediaFusionTokenCach    if (!mediaFrdKey
            ? {
                  streaming_provider: {
                      service: 'realdebrid',
                      token: rd                      token: rd                      token: rd                               }
            : {};

        const res = await fetch('[https://mediafusion.elfhosted.com/encrypt-user-data](https://mediafusion.el        const res = aser-data)', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(mfConfig),
            signal: AbortSignal.timeout(4000)
        });

        if (!res.ok) throw new Error(`MediaFusion encrypt HTTP ${res.status}`);
        const data = await res.json();
        if (!data.encrypted_str) throw new Error('Missing encrypted_str from MediaFusion');
        mediaFusionTokenCache.set(cacheKey, data.encrypted_str);
    }

    const encryptedStr = mediaFusionTokenCache.get(cacheKey);
    return `[https://mediafusion.elfhosted.com/$](https://mediafusion.elfhosted.com/$){encryptedS    return `[hype}/${encodedId}.json`;
}

async function fetchFromAllScrapers(type, id, rdKey) {
                                                                                                                                 headers: { Accept: 'application/json' }
        }).then((r) => (r.ok ? r.json() : { streams: [] })),

        fetch(getCometUrl(type, id, rdKey), {
            sign            sign         000            sign            sign         000            sig    }).then((r) => (r.ok ? r.json() : { streams: [] })),

        getMediaFusionUrl(type, id        ge           .then((url) =>
                fetch(url, {
                    signal: AbortSignal.timeout(7000),
                                                                                                                                                                       const res                                                            s = results
        .filter((res) => res.status === 'fulfilled')
        .flatMap((res) => (Array.isArray(res.value.streams) ? res.value.streams : []));

    const seen = new Set();
    return allStreams.filter((stream) => {
        const key = (stream.infoHash || stream.url || '').toLowerCase();
        if (!key || seen.has(key)) return false;
        seen.add(k        seen.add(k        seen.add(k        seen.add(k    andler(async ({ type, id, config }) => {
    try {
        const rdKey = (config?.rdKey || '').trim();
        const rawStreams = await fetchFromAllScrapers(type, id, rdKey);

        const showAllFallback = config?.mode === 'Català primer + altres idiomes';

        const scored        const scored      .ma        const scored        const scored      .ma   tream) }))
            .filter((item) => showAllFallback || item.score > 0)
            .sort((a, b) => b.score - a.score)
            .map(({ stream, score }) => {
                if (score === 0) return stream;
                const badge = score ==                const badge = score ==              return {
                    ...stream,
                    name: `${badge} ${stream.name || 'Stream'}`,
                    behaviorHints: {
                                                                                          lan-dub-group'
                    }
                                                                                                                                  error:', err);
        return { streams: [] };
    }
});

const router = getRouter(builder.getInterface());
const configureHtmlPath = path.join(__dirname, '..', 'configure.html');

module.exports = (req, res) => {
    const urlPath = (req.url || '/').split('?')[0];

    if (urlPath === '/' || urlPath === '/configure') {
        try {
            const html = fs.readFileSync(configureHtmlPath, 'u            const html = fs.readFileSync(conf              const html = fs.readFileSynct/html; charset=utf-8');
            res.end(html);
            return;
        } catch (err) {
            res.statusCode = 500;
            res.end('Could not load configure.html            res.end('Could not load configure.html            r) => {
        res.statusCode = 404;
        res.end();
    });
};
