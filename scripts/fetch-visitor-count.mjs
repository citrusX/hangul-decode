import { writeFile } from "node:fs/promises";

const token = process.env.CLOUDFLARE_ANALYTICS_TOKEN;
const output = process.argv[2];
if (!token || !output) throw new Error("Analytics token and output path are required.");

const now = new Date();
const from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
const query = `{
  viewer {
    accounts(filter: { accountTag: "3980760792459622308ccf19cabc4019" }) {
      rumPageloadEventsAdaptiveGroups(limit: 1, filter: {
        datetime_geq: "${from.toISOString()}"
        datetime_leq: "${now.toISOString()}"
        requestHost: "citrusx.github.io"
        OR: [{requestPath: "/hangul-decode/"}, {requestPath: "/hangul-decode/index.html"}]
      }) {
        sum { visits }
      }
    }
  }
}`;

const response = await fetch("https://api.cloudflare.com/client/v4/graphql", {
  method: "POST",
  headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify({ query }),
  signal: AbortSignal.timeout(20000)
});
if (!response.ok) throw new Error(`Cloudflare Analytics returned HTTP ${response.status}.`);

const payload = await response.json();
const accounts = payload.data?.viewer?.accounts;
const groups = accounts?.[0]?.rumPageloadEventsAdaptiveGroups;
if (payload.errors?.length || accounts?.length !== 1 || !Array.isArray(groups) || groups.length > 1) {
  throw new Error("Cloudflare did not return one site's visits. Check account permissions and the Analytics query.");
}

const visits = groups.length ? groups[0].sum?.visits : 0;
if (!Number.isSafeInteger(visits) || visits < 0) throw new Error("Cloudflare returned an invalid visits total.");
await writeFile(output, JSON.stringify({ visits }) + "\n");
