import http, { IncomingMessage, Server, ServerResponse, RequestOptions } from 'http';
import type { Socket } from 'net';
import path from 'path';
import dotenv from 'dotenv';

// Load env from local .env and fall back to monorepo root .env
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../..', '.env') });

type Env = Partial<Record<
  | 'TARGET_HOST'
  | 'TARGET_PORT'
  | 'LISTEN_HOST'
  | 'LISTEN_PORT'
  | 'WEB_HOST'
  | 'WEB_PORT'
  | 'WEB_ENTRY_PATHS'
  | 'ALLOWED_HOSTS',
  string
>>;

const env = process.env as Env;

const TARGET_HOST = env.TARGET_HOST || '127.0.0.1';
const TARGET_PORT = Number(env.TARGET_PORT || 3333);
const LISTEN_HOST = env.LISTEN_HOST || '127.0.0.1';
const LISTEN_PORT = Number(env.LISTEN_PORT || 80);
const WEB_HOST = env.WEB_HOST || 'localhost';
const WEB_PORT = Number(env.WEB_PORT || 5173);
const WEB_ENTRY_PATHS: string[] = (env.WEB_ENTRY_PATHS || '/links')
  .split(',')
  .map((p) => p.trim().toLowerCase())
  .filter(Boolean);

const allowedHosts: string[] = (env.ALLOWED_HOSTS || 'go,go.local,golinks.local')
  .split(',')
  .map((h) => h.trim().toLowerCase())
  .filter(Boolean);

function toStringHeader(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value.join(',');
  return value ?? '';
}

const server: Server = http.createServer((req: IncomingMessage, res: ServerResponse) => {
  // Restrict by Host header so we only proxy intended names
  const hostHeader = toStringHeader(req.headers.host);
  const reqHost = hostHeader.split(':')[0].toLowerCase();
  if (allowedHosts.length && !allowedHosts.includes(reqHost)) {
    res.statusCode = 404;
    return res.end('Not Found');
  }

  // Path rewrite: map /<name> -> /go/<name> ONLY for HTML navigations.
  // Route selection: /api/* and /go/* -> server; everything else -> web.
  const originalUrl = req.url || '/';
  const lower = originalUrl.toLowerCase();

  let rewrittenPath = originalUrl;
  const isGo = lower === '/go' || lower.startsWith('/go/');
  const isApi = lower === '/api' || lower.startsWith('/api/');
  const accepts = toStringHeader(req.headers.accept);
  const wantsHtml = /(^|,|\s)text\/html(;|,|$)/i.test(accepts);
  // First segment without dot, optional nested segments (we only care about first)
  const firstSegmentMatch = originalUrl.match(/^\/([^\/.?#]+)(?:\/(.*))?(?:[?#].*)?$/);
  const hasFirstSegment = !!firstSegmentMatch;
  const isWebEntry = WEB_ENTRY_PATHS.some((p) => lower === p || lower.startsWith(p + '/'));

  if (!isGo && !isApi && !isWebEntry && wantsHtml && hasFirstSegment) {
    const name = firstSegmentMatch![1];
    const rest = firstSegmentMatch![2] ? `/${firstSegmentMatch![2]}` : '';
    rewrittenPath = `/go/${name}${rest}`;
  }

  // For UI entry paths, prefer a redirect straight to the web app (preserves query/hash)
  if (isWebEntry && wantsHtml) {
    const location = `http://${WEB_HOST}:${WEB_PORT}${originalUrl}`;
    res.writeHead(302, { Location: location });
    return res.end();
  }

  // Select upstream: /api/* and /go/* -> SERVER, everything else -> WEB
  const useWeb = isWebEntry || (!isApi && !isGo);
  const upstreamHost = useWeb ? WEB_HOST : TARGET_HOST;
  const upstreamPort = useWeb ? WEB_PORT : TARGET_PORT;

  const options: RequestOptions = {
    hostname: upstreamHost,
    port: upstreamPort,
    path: rewrittenPath,
    method: req.method,
    headers: {
      ...req.headers,
      // Ensure upstream sees a sane Host header (Vite often expects localhost:PORT)
      host: `${upstreamHost}:${upstreamPort}`,
    },
  };

  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
    proxyRes.pipe(res, { end: true });
  });

  proxyReq.on('error', (err: Error) => {
    console.error('[proxy] upstream error:', (err as Error).message, {
      upstream: `${upstreamHost}:${upstreamPort}`,
      path: rewrittenPath,
    });
    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'text/plain' });
    }
    res.end('Bad Gateway');
  });

  req.pipe(proxyReq, { end: true });
});

server.on('clientError', (err: Error, socket: Socket) => {
  console.error('[proxy] client error:', err.message);
  socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
});

server.listen(LISTEN_PORT, LISTEN_HOST, () => {
  console.log(`[proxy] listening on http://${LISTEN_HOST}:${LISTEN_PORT}`);
  console.log(`  routes: /links -> http://${WEB_HOST}:${WEB_PORT}`);
  console.log(`          (default) -> http://${TARGET_HOST}:${TARGET_PORT}`);
  if (LISTEN_PORT === 80) {
    console.log('[proxy] Note: binding to port 80 may require sudo');
  }
});

function shutdown(): void {
  console.log('\n[proxy] shutting down...');
  server.close((err?: Error) => {
    if (err) console.error('[proxy] close error:', err.message);
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
