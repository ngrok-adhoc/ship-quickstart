// The ngrok Ship quickstart app: one file, no dependencies.
const http = require("node:http");

// Change this line, push, and reload the page to see a new release.
const headline = "It shipped.";

const env = process.env;
const port = Number(env.PORT) || 8080;

// Ship sets NGROK=1 and the NGROK_* variables below on every replica.
const onShip = env.NGROK === "1";
const appName = env.NGROK_APP_NAME;
const commit = env.NGROK_GIT_COMMIT_SHA;
const branch = env.NGROK_GIT_BRANCH;

const deploy = [
	["App", appName],
	["Environment", env.NGROK_ENVIRONMENT_NAME],
	["URL", env.NGROK_ENVIRONMENT_URL],
	["Release", env.NGROK_RELEASE_SEQUENCE_NUMBER && `#${env.NGROK_RELEASE_SEQUENCE_NUMBER}`],
	["Commit", commit && (branch ? `${commit.slice(0, 12)} on ${branch}` : commit.slice(0, 12))],
	["Image tag", !commit && env.NGROK_IMAGE_TAG],
	["Replica", env.NGROK_REPLICA_ID],
	["Replica index", env.NGROK_REPLICA_INDEX],
	["Replicas in this deployment", env.NGROK_DEPLOYMENT_REPLICA_COUNT],
	// Only whether it is set. The value is a credential and is never shown.
	["DATABASE_URL", env.DATABASE_URL ? "set" : "not set"],
].filter(([, value]) => value);

const app = appName ? `the Ship app "${appName}"` : "this Ship app";
const prompts = [`Show me the latest logs for ${app}.`, `Show me the release history for ${app}.`];

const escapeHtml = (text) =>
	String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const row = ([label, value]) =>
	`<tr><th scope="row">${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`;

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(headline)}</title>
<style>
	:root { color-scheme: light dark; --muted: #5f6368; --line: #d9dce1; --code: #f1f3f5; }
	@media (prefers-color-scheme: dark) { :root { --muted: #a3a8b0; --line: #3a3f47; --code: #24282e; } }
	body { font: 16px/1.5 system-ui, sans-serif; max-width: 40rem; margin: 0 auto; padding: 3rem 1.25rem; }
	h1 { font-size: 2.5rem; line-height: 1.1; margin: 0 0 .5rem; }
	h2 { font-size: 1.125rem; margin: 2.5rem 0 .75rem; }
	p { margin: 0 0 1rem; }
	.lead { color: var(--muted); }
	table { border-collapse: collapse; width: 100%; }
	th, td { text-align: left; vertical-align: top; padding: .5rem 0; border-top: 1px solid var(--line); }
	th { font-weight: 400; color: var(--muted); width: 45%; padding-right: 1rem; }
	td { font-family: ui-monospace, monospace; font-size: .875rem; overflow-wrap: anywhere; }
	ol { padding-left: 1.25rem; margin: 0; }
	li { margin-bottom: 1rem; }
	code { font-family: ui-monospace, monospace; font-size: .875rem; background: var(--code); padding: .125rem .375rem; border-radius: .25rem; }
	pre { background: var(--code); padding: .75rem 1rem; border-radius: .375rem; margin: .5rem 0 0; white-space: pre-wrap; }
	pre code { padding: 0; background: none; }
</style>
</head>
<body>
<h1>${escapeHtml(headline)}</h1>
${
	onShip
		? `<p class="lead">ngrok Ship built this app from your repository, started it on your compute pool, and put it behind this URL.</p>
<h2>This deploy</h2>
<table>${deploy.map(row).join("")}</table>
<h2>Try next</h2>
<ol>
<li>Change the <code>headline</code> line in <code>server.js</code>, push, and reload this page. The release number goes up and the commit changes.</li>
${prompts.map((prompt) => `<li>Ask your AI agent:<pre><code>${escapeHtml(prompt)}</code></pre></li>`).join("\n")}
</ol>`
		: `<p class="lead">This copy isn't running on ngrok Ship, so there is no deploy to show. Deploy it with Ship to see its release, commit, and replica here.</p>`
}
</body>
</html>
`;

const server = http.createServer((req, res) => {
	const pathname = req.url.split("?")[0];
	if (req.method !== "GET" && req.method !== "HEAD") {
		res.writeHead(405, { allow: "GET, HEAD", "content-type": "text/plain" }).end("Method not allowed\n");
	} else if (pathname === "/") {
		res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }).end(page);
	} else if (pathname === "/healthz") {
		// For a Ship health check: any 2xx passes.
		res.writeHead(200, { "content-type": "text/plain" }).end("ok\n");
	} else {
		res.writeHead(404, { "content-type": "text/plain" }).end("Not found\n");
	}
});

server.listen(port, () => console.log(`Listening on port ${port}`));

// Node runs as PID 1 in the container and ignores SIGTERM unless it is handled.
process.on("SIGTERM", () => {
	console.log("SIGTERM received, shutting down");
	server.close(() => process.exit(0));
	server.closeIdleConnections();
});
