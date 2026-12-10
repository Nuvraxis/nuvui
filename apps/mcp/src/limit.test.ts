import type { IncomingMessage, ServerResponse } from "node:http";
import { describe, expect, test, vi } from "vitest";
import { callerOf, createLimiter, limitRequests } from "./limit";

const request = (address: string, forwarded?: string) =>
  ({
    socket: { remoteAddress: address },
    headers: forwarded === undefined ? {} : { "x-forwarded-for": forwarded },
  }) as unknown as IncomingMessage;

describe("who a request is from", () => {
  test("with no proxy in front, the connection's address, whatever the header says", () => {
    expect(callerOf(request("10.0.0.5", "1.1.1.1"), 0)).toBe("10.0.0.5");
  });

  test("behind one proxy, the address it saw, and not what the caller wrote before it", () => {
    expect(callerOf(request("10.0.0.5", "6.6.6.6, 203.0.113.9"), 1)).toBe(
      "203.0.113.9",
    );
  });

  test("behind two, the address the outer one saw", () => {
    expect(
      callerOf(request("10.0.0.5", "6.6.6.6, 203.0.113.9, 10.1.1.1"), 2),
    ).toBe("203.0.113.9");
  });

  test("a header shorter than the proxies in front gives its first address", () => {
    expect(callerOf(request("10.0.0.5", "203.0.113.9"), 3)).toBe("203.0.113.9");
    expect(callerOf(request("10.0.0.5"), 1)).toBe("10.0.0.5");
  });
});

describe("the limit", () => {
  test("lets a caller make so many requests a minute, then says how long to wait", () => {
    const onLimited = vi.fn();
    const limit = createLimiter({
      perMinute: 2,
      trustedProxies: 0,
      onLimited,
      now: () => 0,
    });

    expect(limit(request("a"))).toBeNull();
    expect(limit(request("a"))).toBeNull();
    expect(limit(request("a"))).toBe(60);
    expect(onLimited).toHaveBeenCalledTimes(1);
  });

  test("counts each caller on their own", () => {
    const limit = createLimiter({
      perMinute: 1,
      trustedProxies: 0,
      now: () => 0,
    });

    limit(request("a"));
    expect(limit(request("b"))).toBeNull();
    expect(limit(request("a"))).not.toBeNull();
  });

  test("starts again when the caller's minute is over, and says how long is left", () => {
    let time = 0;
    const limit = createLimiter({
      perMinute: 1,
      trustedProxies: 0,
      now: () => time,
    });

    limit(request("a"));
    time = 45_000;
    expect(limit(request("a"))).toBe(15);

    time = 60_000;
    expect(limit(request("a"))).toBeNull();
  });
});

describe("the middleware", () => {
  // What the middleware writes, kept to be read.
  function response() {
    const written: {
      status?: number;
      headers?: Record<string, string>;
      body?: string;
    } = {};
    const res = {
      writeHead(status: number, headers: Record<string, string>) {
        written.status = status;
        written.headers = headers;
        return res;
      },
      end(body: string) {
        written.body = body;
        return res;
      },
    };
    return { res: res as unknown as ServerResponse, written };
  }

  test("passes a request under the limit on", () => {
    const next = vi.fn();
    const { res, written } = response();
    limitRequests(createLimiter({ perMinute: 1, trustedProxies: 0 }))(
      request("a"),
      res,
      next,
    );

    expect(next).toHaveBeenCalledTimes(1);
    expect(written.status).toBeUndefined();
  });

  test("refuses one over it with a 429, a Retry-After and an error that says when", () => {
    const middleware = limitRequests(
      createLimiter({ perMinute: 1, trustedProxies: 0, now: () => 0 }),
    );
    middleware(request("a"), response().res, () => {});
    const next = vi.fn();
    const { res, written } = response();
    middleware(request("a"), res, next);

    expect(next).not.toHaveBeenCalled();
    expect(written.status).toBe(429);
    expect(written.headers).toMatchObject({ "Retry-After": "60" });
    expect(JSON.parse(written.body ?? "")).toMatchObject({
      jsonrpc: "2.0",
      error: { code: -32000, message: expect.stringContaining("60 seconds") },
    });
  });
});
