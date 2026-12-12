import { getPublicCaseSummaries } from '@veil/game-core';
import { VeilRoomDO } from './VeilRoomDO.js';

export { VeilRoomDO };

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateRoomCode(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += ROOM_CODE_ALPHABET[bytes[i]! % ROOM_CODE_ALPHABET.length];
  }
  return code;
}

function normalizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

function corsHeaders(env: Env, request: Request): Record<string, string> {
  const origin = request.headers.get('Origin') ?? '*';
  const allowed = env.ALLOWED_ORIGIN === '*' ? origin : env.ALLOWED_ORIGIN;
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Vary': 'Origin',
  };
}

function withCors(
  response: Response,
  env: Env,
  request: Request
): Response {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(corsHeaders(env, request))) {
    headers.set(k, v);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(env, request),
      });
    }

    if (url.pathname === '/health' && request.method === 'GET') {
      return withCors(
        Response.json({
          status: 'ok',
          service: 'veil-realtime',
          architecture: 'cloudflare-durable-objects-ephemeral',
          blindSelection: true,
          ts: Date.now(),
        }),
        env,
        request
      );
    }

    // GET /cases — Strictly spoiler-free PublicCaseSummary catalog (ZERO Hidden Truth or categories)
    if (url.pathname === '/cases' && request.method === 'GET') {
      return withCors(
        Response.json({
          cases: getPublicCaseSummaries(),
        }),
        env,
        request
      );
    }

    // POST /rooms — create a new isolated Durable Object room
    if (url.pathname === '/rooms' && request.method === 'POST') {
      const body = (await request.json().catch(() => ({}))) as {
        hostName?: string;
        selectionMode?: 'MANUAL' | 'RANDOM';
        scenarioId?: string | null;
        locale?: 'th' | 'en';
      };

      for (let attempt = 0; attempt < 4; attempt++) {
        const roomCode = generateRoomCode();
        const stub = env.VEIL_ROOM.getByName(roomCode);
        const res = await stub.fetch('https://veil-do/internal/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            roomCode,
            hostName: body.hostName ?? 'Host',
            selectionMode: body.selectionMode ?? (body.scenarioId === 'RANDOM' ? 'RANDOM' : 'MANUAL'),
            scenarioId: body.scenarioId ?? 'case-001',
            locale: body.locale ?? 'th',
          }),
        });
        if (res.status !== 409) {
          return withCors(res, env, request);
        }
      }

      return withCors(
        Response.json(
          { error: 'CODE_COLLISION', message: 'Could not allocate room code' },
          { status: 503 }
        ),
        env,
        request
      );
    }

    // /rooms/:code/(join|info|ws)
    const match = url.pathname.match(/^\/rooms\/([A-Za-z0-9]{4,8})\/(join|info|ws)$/);
    if (match) {
      const roomCode = normalizeRoomCode(match[1]!);
      const action = match[2]!;
      const stub = env.VEIL_ROOM.getByName(roomCode);

      if (action === 'ws') {
        const wsUrl = new URL('https://veil-do/internal/ws');
        wsUrl.search = url.search;
        return stub.fetch(
          new Request(wsUrl.toString(), {
            headers: request.headers,
          })
        );
      }

      if (action === 'join' && request.method === 'POST') {
        const bodyText = await request.text();
        const res = await stub.fetch('https://veil-do/internal/join', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: bodyText,
        });
        return withCors(res, env, request);
      }

      if (action === 'info' && request.method === 'GET') {
        const res = await stub.fetch('https://veil-do/internal/info', {
          method: 'GET',
        });
        return withCors(res, env, request);
      }
    }

    return withCors(
      Response.json({ error: 'NOT_FOUND', message: 'Route not found' }, { status: 404 }),
      env,
      request
    );
  },
} satisfies ExportedHandler<Env>;
