import { loadData, loadSnapshots } from "./data";
import { createLimiter } from "./limit";
import { createCounts } from "./metrics";
import { createHttpServer, serveStdio } from "./server";

// A whole number from the environment, or the default when it isn't set.
function whole(name: string, fallback: number, min: number) {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min) {
    throw new Error(
      `${name} has to be a whole number of at least ${min}, not "${raw}"`,
    );
  }
  return value;
}

const data = loadData();
const snapshots = loadSnapshots();

if (process.argv.includes("--stdio")) {
  // On one machine, for one agent: nothing to limit and nothing to count.
  await serveStdio(data, { snapshots });
} else {
  const endpoint = process.env.OTLP_ENDPOINT?.trim();
  const counts = endpoint
    ? createCounts({
        endpoint,
        resource: {
          "service.name": "nuvui-mcp",
          "service.version":
            process.env.SERVICE_VERSION?.trim() || data.version,
        },
      })
    : undefined;

  const app = await createHttpServer(data, {
    snapshots,
    record: counts?.call,
    limit: createLimiter({
      perMinute: whole("RATE_LIMIT_PER_MINUTE", 120, 1),
      trustedProxies: whole("TRUSTED_PROXIES", 0, 0),
      onLimited: counts?.limited,
    }),
  });
  // Every address, and not only localhost, which nothing outside a
  // container can reach.
  await app.listen(
    whole("PORT", 8080, 1),
    process.env.HOST?.trim() || "0.0.0.0",
  );

  // Kubernetes sends this before it stops a pod. What's being answered is
  // finished, and the last counts are sent.
  const stop = async () => {
    await app.close();
    await counts?.stop();
    process.exit(0);
  };
  process.once("SIGTERM", () => void stop());
  process.once("SIGINT", () => void stop());
}
