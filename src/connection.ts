// WebSocket dial-in to a tianshu server + reverse-MCP request handling.
//
// The bridge connects OUTBOUND (works behind NAT/firewall), authenticates
// with a Bearer token, registers its tools, then serves tools/call
// requests the server sends. Auto-reconnects with backoff.

import WebSocket from "ws";
import { MSG, textResult, type LocalTool, type RequestMsg, type ResponseMsg, type ProgressMsg, type RegisterMsg } from "./protocol.js";

export interface BridgeOptions {
  server: string; // wss://host/ws
  token?: string;
  deviceId: string;
  label?: string;
  tools: LocalTool[];
  log?: (msg: string) => void;
  /** Called when a tool starts/finishes executing. */
  onActivity?: (active: number) => void;
}

const RECONNECT_BASE_MS = 1000;
// Capped low so a server restart (down for a few seconds) reconnects
// promptly instead of getting stuck on a long backoff. The first
// retry after a drop is immediate (see the close handler).
const RECONNECT_MAX_MS = 10_000;

// Heartbeat = periodic re-registration. Every HEARTBEAT_MS we re-send
// `reverse_mcp_register` on the live socket so the server's in-memory
// tool catalogue stays current and self-heals after a server restart
// (see the block comment on startHeartbeat for why ping/pong isn't
// enough). If the link goes fully silent + idle past DEAD_AFTER_MS we
// terminate the socket to force a clean reconnect (covers half-open
// sockets that never fire `close`: Wi-Fi switch, sleep, NAT timeout).
const HEARTBEAT_MS = 20_000;
// Declared dead after this much total silence while idle. Comfortably
// above HEARTBEAT_MS so a couple of missed cycles don't nuke a healthy
// link, but low enough to recover from a wedged half-open socket.
const DEAD_AFTER_MS = 60_000;
// Maximum duration for a connection handshake (CONNECTING -> OPEN) before
// assuming the remote port/route is hung (e.g. sleep/wake or NAT timeout)
// and forcing a clean socket termination.
const CONNECT_TIMEOUT_MS = 15_000;

export class BridgeConnection {
  private ws: WebSocket | null = null;
  private closed = false;
  private attempt = 0;
  private readonly toolsByName = new Map<string, LocalTool>();
  private readonly log: (m: string) => void;
  // Liveness tracking. `lastActivityAt` bumps on any inbound frame,
  // pong, or successful send. `inFlight` counts tool calls currently
  // executing — a busy connection is by definition alive + must not be
  // torn down mid-task.
  private lastActivityAt = 0;
  private inFlight = 0;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private activityHeartbeat: ReturnType<typeof setInterval> | null = null;
  private static ACTIVITY_HEARTBEAT_MS = 2000;
  // Only log the 'registered device' line on the FIRST ack of a
  // connection; heartbeat re-registers ack every ~20s and would spam it.
  private announcedRegistration = false;
  private connectStartedAt = 0;
  private lastDisconnectAt = 0;
  private connectTimeout: ReturnType<typeof setTimeout> | null = null;
  private watchdogTimer: ReturnType<typeof setInterval> | null = null;
  private static WATCHDOG_INTERVAL_MS = 10_000;

  constructor(private readonly opts: BridgeOptions) {
    this.log = opts.log ?? ((m) => console.log(m));
    for (const t of opts.tools) this.toolsByName.set(t.descriptor.name, t);
  }

  start(): void {
    this.closed = false;
    this.startWatchdog();
    this.connect();
  }

  stop(): void {
    this.closed = true;
    this.stopWatchdog();
    this.clearConnectTimeout();
    this.stopHeartbeat();
    try {
      this.ws?.send(JSON.stringify({ type: MSG.unregister }));
    } catch {
      /* ignore */
    }
    this.ws?.close();
    this.ws = null;
  }

  /** Is this connection currently doing work? True while one or more
   *  tool calls are executing, or while there are bytes still queued
   *  to send (e.g. a large tool result mid-flight). Used by the
   *  heartbeat so we never tear down a busy socket. */
  isBusy(): boolean {
    return this.inFlight > 0 || (this.ws?.bufferedAmount ?? 0) > 0;
  }

  // ── heartbeat = periodic re-register ─────────────────────────
  //
  // We deliberately DON'T rely on WS ping/pong. The problem isn't
  // "is the socket alive" — it's "does the server still know my
  // tools". The server's tool registry is in-memory and keyed to the
  // live socket: after a server restart (or any dropped+re-formed
  // link) the registration is gone even if TCP looks fine, so the
  // agent sees `tool not found`. A pong wouldn't detect that.
  //
  // Instead we periodically re-send `reverse_mcp_register` on the
  // current socket. onRegister is idempotent server-side:
  //   - live socket the server knows  → refreshes the entry; pending
  //     calls are PRESERVED (same socket path), so in-flight tool
  //     calls are NOT interrupted.
  //   - server restarted (new process) → re-registers our tools, so
  //     they come back automatically.
  //   - half-open socket → the send eventually triggers a TCP reset
  //     → 'close' → reconnect (new socket re-registers on open).
  // A `registered` reply (or any inbound frame) bumps lastActivityAt;
  // if the link goes fully silent past DEAD_AFTER_MS while idle we
  // terminate it to force a clean reconnect.

  private clearConnectTimeout(): void {
    if (this.connectTimeout) {
      clearTimeout(this.connectTimeout);
      this.connectTimeout = null;
    }
  }

  private startWatchdog(): void {
    this.stopWatchdog();
    this.watchdogTimer = setInterval(() => {
      if (this.closed) return;
      const now = Date.now();

      // 1. Socket is connecting but hung past CONNECT_TIMEOUT_MS
      if (this.ws && this.ws.readyState === WebSocket.CONNECTING) {
        const connectingFor = now - this.connectStartedAt;
        if (connectingFor >= CONNECT_TIMEOUT_MS) {
          this.log(
            `watchdog: connection handshake hung for ${Math.round(connectingFor / 1000)}s; terminating socket to force retry`,
          );
          this.clearConnectTimeout();
          try {
            this.ws.terminate();
          } catch {
            /* ignore */
          }
        }
        return;
      }

      // 2. Socket is stuck in CLOSING state > 10s
      if (this.ws && this.ws.readyState === WebSocket.CLOSING) {
        this.log(`watchdog: socket stuck in CLOSING; terminating socket`);
        try {
          this.ws.terminate();
        } catch {
          /* ignore */
        }
        return;
      }

      // 3. Socket is closed or missing, but disconnected for > 25s without reconnecting
      if (!this.ws || this.ws.readyState === WebSocket.CLOSED) {
        const disconnectedFor = now - this.lastDisconnectAt;
        if (this.lastDisconnectAt > 0 && disconnectedFor >= RECONNECT_MAX_MS * 2.5 && !this.isBusy()) {
          this.log(
            `watchdog: disconnected for ${Math.round(disconnectedFor / 1000)}s with no active socket; forcing reconnect`,
          );
          this.lastDisconnectAt = now;
          this.connect();
        }
        return;
      }

      // 4. Socket is OPEN, check half-open silence
      if (this.ws.readyState === WebSocket.OPEN) {
        const silentFor = now - this.lastActivityAt;
        if (silentFor >= DEAD_AFTER_MS && !this.isBusy()) {
          this.log(
            `watchdog: no response for ${Math.round(silentFor / 1000)}s - assuming dead link, forcing reconnect`,
          );
          try {
            this.ws.terminate();
          } catch {
            /* ignore */
          }
        }
      }
    }, BridgeConnection.WATCHDOG_INTERVAL_MS);
    this.watchdogTimer.unref?.();
  }

  private stopWatchdog(): void {
    if (this.watchdogTimer) {
      clearInterval(this.watchdogTimer);
      this.watchdogTimer = null;
    }
  }

  private sendRegister(ws: WebSocket): void {
    const reg: RegisterMsg = {
      type: MSG.register,
      deviceId: this.opts.deviceId,
      label: this.opts.label,
      tools: this.opts.tools.map((t) => t.descriptor),
    };
    ws.send(JSON.stringify(reg));
  }

  private startHeartbeat(ws: WebSocket): void {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.ws !== ws || ws.readyState !== WebSocket.OPEN) return;
      const silentFor = Date.now() - this.lastActivityAt;
      // Fully silent + idle past the deadline → assume the link is
      // dead (half-open); terminate to trigger reconnect.
      if (silentFor >= DEAD_AFTER_MS && !this.isBusy()) {
        this.log(
          `no response for ${Math.round(silentFor / 1000)}s — assuming dead link, forcing reconnect`,
        );
        try {
          ws.terminate();
        } catch {
          /* ignore */
        }
        return;
      }
      // Otherwise re-assert our registration so the server's tool
      // catalogue stays current (and recovers after a restart).
      // No log on success — this fires every heartbeat and is pure noise.
      try {
        this.sendRegister(ws);
      } catch (err) {
        // Send failed → socket is broken; force reconnect now rather
        // than waiting out the silence deadline.
        this.log(
          `heartbeat: re-register failed (${err instanceof Error ? err.message : String(err)}), terminating`,
        );
        try {
          ws.terminate();
        } catch {
          /* ignore */
        }
      }
    }, HEARTBEAT_MS);
    // Don't let the heartbeat keep the process alive on its own.
    this.heartbeatTimer.unref?.();
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private connect(): void {
    this.connectStartedAt = Date.now();
    this.clearConnectTimeout();

    const headers: Record<string, string> = {};
    if (this.opts.token) headers.Authorization = `Bearer ${this.opts.token}`;
    const ws = new WebSocket(this.opts.server, { headers });
    this.ws = ws;

    this.connectTimeout = setTimeout(() => {
      if (this.ws === ws && ws.readyState === WebSocket.CONNECTING) {
        this.log(
          `connection handshake to ${this.opts.server} timed out (${CONNECT_TIMEOUT_MS / 1000}s); terminating to force retry`,
        );
        try {
          ws.terminate();
        } catch {
          /* ignore */
        }
      }
    }, CONNECT_TIMEOUT_MS);
    this.connectTimeout.unref?.();

    ws.on("open", () => {
      this.clearConnectTimeout();
      this.attempt = 0;
      this.lastActivityAt = Date.now();
      this.log(
        `connected to ${this.opts.server} (heartbeat ${HEARTBEAT_MS / 1000}s, dead-after ${DEAD_AFTER_MS / 1000}s)`,
      );
      this.sendRegister(ws);
      this.startHeartbeat(ws);
    });

    // Any pong (unsolicited server keepalive) counts as a sign of life.
    ws.on("pong", () => {
      this.lastActivityAt = Date.now();
    });

    ws.on("message", (raw) => {
      this.lastActivityAt = Date.now();
      let msg: { type?: string } & Record<string, unknown>;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }
      switch (msg.type) {
        case MSG.registered:
          if ((msg as { ok?: boolean }).ok) {
            if (!this.announcedRegistration) {
              this.announcedRegistration = true;
              this.log(`registered device "${this.opts.deviceId}" (${this.toolsByName.size} tools)`);
            }
          } else {
            this.log(`register rejected: ${(msg as { error?: string }).error ?? "unknown"}`);
          }
          break;
        case MSG.request:
          void this.handleRequest(msg as unknown as RequestMsg);
          break;
        default:
          // Ignore other chat-channel traffic on the shared /ws.
          break;
      }
    });

    ws.on("close", (code, reason) => {
      this.clearConnectTimeout();
      this.lastDisconnectAt = Date.now();
      this.stopHeartbeat();
      this.ws = null;
      // Re-announce the 'registered device' line on the next reconnect.
      this.announcedRegistration = false;
      const why = `code=${code}${reason?.length ? ` reason=${reason.toString()}` : ""}`;
      if (this.closed) {
        this.log(`socket closed after stop (${why})`);
        return;
      }
      // 4001 = server rejected us because another client from the same
      // device is already connected. Don't fight it — back off hard.
      if (code === 4001) {
        this.log(
          `rejected: another bridge client from this device is already connected. ` +
          `Will retry in 60s in case the other client disconnects.`,
        );
        const t = setTimeout(() => {
          if (!this.closed) this.connect();
        }, 60_000);
        t.unref?.();
        return;
      }
      // 4002 = user explicitly kicked this connection from the UI.
      // Exit permanently — do NOT reconnect.
      if (code === 4002) {
        this.log(
          `kicked by user from the tianshu UI. Exiting permanently.`,
        );
        this.closed = true;
        process.exit(0);
      }
      // First retry after a drop is immediate — a server restart is
      // usually back within a second, and waiting a full backoff step
      // feels like "it didn't reconnect". Subsequent retries back off.
      const delay =
        this.attempt === 0
          ? 0
          : Math.min(RECONNECT_BASE_MS * 2 ** this.attempt, RECONNECT_MAX_MS);
      this.attempt++;
      this.log(
        delay === 0
          ? `disconnected (${why}); reconnecting now`
          : `disconnected (${why}); reconnecting in ${Math.round(delay / 1000)}s`,
      );
      const t = setTimeout(() => {
        if (!this.closed) this.connect();
      }, delay);
      t.unref?.();
    });

    ws.on("error", (err) => {
      this.clearConnectTimeout();
      const e = err as NodeJS.ErrnoException & { message?: string };
      const detail =
        [e.code, e.message].filter(Boolean).join(" ") ||
        (err ? String(err) : "unknown (connection refused / handshake rejected?)");
      this.log(`socket error: ${detail}`);
    });

    // Surface non-101 handshake responses (auth/path problems), which
    // otherwise arrive as an opaque error.
    ws.on("unexpected-response", (_req, res) => {
      this.log(
        `server rejected the WebSocket upgrade: HTTP ${res.statusCode} ${res.statusMessage ?? ""} ` +
          `(check --server URL/path and --token). Expected /ws to accept an upgrade.`,
      );
    });
  }

  private send(msg: ResponseMsg | ProgressMsg): void {
    try {
      this.ws?.send(JSON.stringify(msg));
    } catch (err) {
      this.log(`failed to send response: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  /** In-flight abort controllers keyed by request id. */
  private inFlightAbort = new Map<string, AbortController>();

  private async handleRequest(req: RequestMsg): Promise<void> {
    // $/cancel: abort an in-flight tool call
    if (req.method === "$/cancel") {
      const requestId = (req.params as { requestId?: string })?.requestId;
      if (requestId) {
        const ctl = this.inFlightAbort.get(requestId);
        if (ctl) {
          ctl.abort();
          this.inFlightAbort.delete(requestId);
        }
      }
      this.send({ type: MSG.response, id: req.id, result: {} });
      return;
    }
    if (req.method !== "tools/call") {
      this.send({ type: MSG.response, id: req.id, error: { code: -32601, message: `unsupported method: ${req.method}` } });
      return;
    }
    const params = (req.params ?? {}) as { name?: string; arguments?: Record<string, unknown> };
    const tool = params.name ? this.toolsByName.get(params.name) : undefined;
    if (!tool) {
      this.send({ type: MSG.response, id: req.id, error: { code: -32602, message: `unknown tool: ${params.name}` } });
      return;
    }
    // Create an AbortController for this request so $/cancel can abort it.
    const ctl = new AbortController();
    this.inFlightAbort.set(req.id, ctl);
    // Mark the connection busy for the duration of the tool call so
    // the heartbeat never tears it down mid-task (a slow tool =
    // silence on the wire, but the link is fine).
    this.inFlight += 1;
    this.opts.onActivity?.(this.inFlight);
    this.ensureActivityHeartbeat();
    // Trace this tool call from start to finish. Motivation (Yu,
    // 2026-09-14 09:22): when the bridge<->server flow hangs, the
    // bridge log currently shows only `active:N` heartbeats — no
    // way to tell which tool + args ran, how long it took, whether
    // the response was 200 bytes or 20 MB, or whether an error
    // propagated to the server. `BRIDGE_LOG_LEVEL=debug` unlocks
    // this trace; without it these lines stay silent so `active:N`
    // heartbeats remain the info-level signal.
    const debugOn = shouldDebug();
    const startedAt = process.hrtime.bigint();
    if (debugOn) {
      this.log(
        `[debug] tool_start name=${params.name} id=${req.id} args=${summarizeArgs(params.arguments)}`,
      );
    }
    try {
      // Build a progress callback that sends streaming updates to the server.
      // Only wired up for tools that declared streaming=true.
      const onProgress = tool.descriptor.streaming ? (data: unknown) => {
        try {
          this.send({ type: MSG.progress, id: req.id, data });
        } catch { /* socket may be gone */ }
      } : undefined;
      const result = await tool.run(params.arguments ?? {}, ctl.signal, onProgress);
      this.send({ type: MSG.response, id: req.id, result });
      if (debugOn) {
        const durationMs = Number((process.hrtime.bigint() - startedAt) / 1_000_000n);
        this.log(
          `[debug] tool_end name=${params.name} id=${req.id} duration_ms=${durationMs} outcome=ok result_bytes=${estimateResultBytes(result)}`,
        );
      }
    } catch (err) {
      this.send({
        type: MSG.response,
        id: req.id,
        result: textResult(
          ctl.signal.aborted
            ? `tool "${params.name}" aborted by user`
            : `tool "${params.name}" failed: ${err instanceof Error ? err.message : String(err)}`,
          true,
        ),
      });
      // Always log tool failures at info level — they're rare
      // enough that noise isn't a concern, and losing one to a
      // silent BRIDGE_LOG_LEVEL=info would defeat the point of
      // having the log at all.
      const durationMs = Number((process.hrtime.bigint() - startedAt) / 1_000_000n);
      const outcome = ctl.signal.aborted ? "aborted" : "error";
      const detail = err instanceof Error ? err.message : String(err);
      this.log(
        `tool_end name=${params.name} id=${req.id} duration_ms=${durationMs} outcome=${outcome} error=${JSON.stringify(detail).slice(0, 300)}`,
      );
    } finally {
      this.inFlightAbort.delete(req.id);
      this.inFlight = Math.max(0, this.inFlight - 1);
      this.lastActivityAt = Date.now();
      this.opts.onActivity?.(this.inFlight);
      if (this.inFlight === 0) this.stopActivityHeartbeat();
    }
  }

  /** Periodic heartbeat while tools are in flight. Ensures the tray/desktop
   *  sees repeated active=N signals. If the process dies or gets stuck,
   *  the receiver's timeout (e.g. 4s) will auto-reset the icon. */
  private ensureActivityHeartbeat(): void {
    if (this.activityHeartbeat) return;
    this.activityHeartbeat = setInterval(() => {
      if (this.inFlight > 0) {
        this.opts.onActivity?.(this.inFlight);
      } else {
        this.stopActivityHeartbeat();
      }
    }, BridgeConnection.ACTIVITY_HEARTBEAT_MS);
    this.activityHeartbeat.unref?.();
  }

  private stopActivityHeartbeat(): void {
    if (this.activityHeartbeat) {
      clearInterval(this.activityHeartbeat);
      this.activityHeartbeat = null;
    }
  }
}

// ── Log helpers ──────────────────────────────────────────────
//
// Bridge is a small enough surface that a full leveled-logger
// module would be overkill. One env var + three tiny helpers
// gives us start/end/duration traces on demand without
// pulling in any logger dependency.
//
// BRIDGE_LOG_LEVEL is compared against the string "debug" or
// "trace" — anything else falls through to the current
// info-only behavior (tool errors always print).

function shouldDebug(): boolean {
  const lvl = String(process.env.BRIDGE_LOG_LEVEL ?? "").toLowerCase();
  return lvl === "debug" || lvl === "trace";
}

/**
 * Bounded JSON summary of tool args. Long values (file bodies,
 * huge cmd stdout etc.) get truncated so a single tool_start line
 * stays scannable. Never throws — an unserialisable arg becomes
 * a placeholder.
 */
function summarizeArgs(args: unknown, maxLen = 300): string {
  if (args === undefined || args === null) return "{}";
  let s: string;
  try {
    s = typeof args === "string" ? args : JSON.stringify(args);
  } catch {
    return "[unserializable]";
  }
  if (s.length <= maxLen) return s;
  return s.slice(0, maxLen) + `…(+${s.length - maxLen}b)`;
}

/**
 * Rough byte size of a tool result for logging. We want to know
 * when a bridge tool returned a huge blob without paying for a
 * full serialisation on every call — fall back to a length hint
 * or 0 on non-JSON values.
 */
function estimateResultBytes(result: unknown): number {
  if (result === undefined || result === null) return 0;
  if (typeof result === "string") return result.length;
  try {
    return JSON.stringify(result).length;
  } catch {
    return -1;
  }
}
