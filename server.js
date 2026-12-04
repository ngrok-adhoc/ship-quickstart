// The ngrok Ship quickstart app: one file, no dependencies.
const http = require("node:http");

// Change this line, push, and reload the page to see a new release.
const headline = "You just shipped the thing.";

const env = process.env;
const port = Number(env.PORT) || 8080;

// Ship sets NGROK=1 and the NGROK_* variables below on every replica.
const onShip = env.NGROK === "1";
const appName = env.NGROK_APP_NAME;
const environment = env.NGROK_ENVIRONMENT_NAME;
const release = env.NGROK_RELEASE_SEQUENCE_NUMBER;
const commit = env.NGROK_GIT_COMMIT_SHA;
const branch = env.NGROK_GIT_BRANCH;

const deploy = [
	["App", appName],
	["Environment", environment],
	["URL", env.NGROK_ENVIRONMENT_URL],
	["Release", release && `#${release}`],
	["Commit", commit && (branch ? `${commit.slice(0, 12)} on ${branch}` : commit.slice(0, 12))],
	["Image tag", !commit && env.NGROK_IMAGE_TAG],
	["Replica", env.NGROK_REPLICA_ID],
	["Replica index", env.NGROK_REPLICA_INDEX],
	["Replicas in this deployment", env.NGROK_DEPLOYMENT_REPLICA_COUNT],
	// Only whether it is set. The value is a credential and is never shown.
	["DATABASE_URL", env.DATABASE_URL ? "set" : "not set"],
].filter(([, value]) => value);

const app = appName ? `the Ship app "${appName}"` : "this Ship app";
const prompts = [
	["Latest logs", `Show me the latest logs for ${app}.`],
	["Release history", `Show me the release history for ${app}.`],
];

const quickstartUrl = "https://ngrok.com/docs/ship/quickstart";

const escapeHtml = (text) =>
	String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Icons are from Phosphor (https://phosphoricons.com), MIT license.
const icon = (path) =>
	`<svg class="icon" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;
const icons = {
	sparkle: icon(
		"M197.58,129.06,146,110l-19-51.62a15.92,15.92,0,0,0-29.88,0L78,110l-51.62,19a15.92,15.92,0,0,0,0,29.88L78,178l19,51.62a15.92,15.92,0,0,0,29.88,0L146,178l51.62-19a15.92,15.92,0,0,0,0-29.88ZM137,164.22a8,8,0,0,0-4.74,4.74L112,223.85,91.78,169A8,8,0,0,0,87,164.22L32.15,144,87,123.78A8,8,0,0,0,91.78,119L112,64.15,132.22,119a8,8,0,0,0,4.74,4.74L191.85,144ZM144,40a8,8,0,0,1,8-8h16V16a8,8,0,0,1,16,0V32h16a8,8,0,0,1,0,16H184V64a8,8,0,0,1-16,0V48H152A8,8,0,0,1,144,40ZM248,88a8,8,0,0,1-8,8h-8v8a8,8,0,0,1-16,0V96h-8a8,8,0,0,1,0-16h8V72a8,8,0,0,1,16,0v8h8A8,8,0,0,1,248,88Z",
	),
	copy: icon(
		"M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Zm48-48H176V88a8,8,0,0,0-8-8H96V48H208Z",
	),
	check: icon(
		"M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z",
	),
	arrow: icon(
		"M200,64V168a8,8,0,0,1-16,0V83.31L69.66,197.66a8,8,0,0,1-11.32-11.32L172.69,72H88a8,8,0,0,1,0-16H192A8,8,0,0,1,200,64Z",
	),
	pencil: icon(
		"M227.32,73.37,182.63,28.69a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H216a8,8,0,0,0,0-16H115.32l112-112A16,16,0,0,0,227.32,73.37ZM92.69,208H48V163.31l88-88L180.69,120ZM192,108.69,147.32,64l24-24L216,84.69Z",
	),
};

const wordmark = `<svg class="wordmark" viewBox="0 0 684 256" fill="currentColor" aria-hidden="true"><path d="M233.646 87.242c-9.513-10.65-21.28-16.012-35.264-16.012-8.619 0-16.558 1.678-23.854 5.07s-13.591 7.988-18.92 13.86c-5.293 5.908-9.477 12.765-12.553 20.716-3.075 7.915-4.613 16.486-4.613 25.75 0 9.081 1.43 17.36 4.256 24.837 2.861 7.441 6.831 13.823 11.981 19.148q7.725 7.988 18.347 12.474t23.282 4.486c3.827 0 7.367-.292 10.586-.839a41.5 41.5 0 0 0 9.227-2.699c2.933-1.276 5.794-2.881 8.655-4.814 2.826-1.97 5.794-4.45 8.87-7.404v31.622h-.036v3.063h-39.054l-29.363 33.701V256h110.19V74.549h-41.737zm-.107 57.955c-1.467 3.355-3.398 6.309-5.758 8.826-2.397 2.517-5.222 4.45-8.512 5.872s-6.796 2.115-10.479 2.115c-3.863 0-7.439-.693-10.729-2.115-3.291-1.422-6.152-3.355-8.548-5.872s-4.256-5.471-5.651-8.826-2.074-7.04-2.074-10.942c0-3.757.715-7.295 2.181-10.577s3.398-6.128 5.902-8.571c2.467-2.444 5.293-4.377 8.511-5.872 3.219-1.496 6.688-2.225 10.372-2.225 3.541 0 6.938.693 10.264 2.115a26.35 26.35 0 0 1 8.655 5.872c2.468 2.517 4.399 5.398 5.901 8.681 1.467 3.282 2.182 6.893 2.182 10.832-.036 3.757-.751 7.331-2.217 10.687M117.199 89.212c-2.217-2.663-4.721-4.96-7.403-7.003-2.396-1.787-4.935-3.355-7.689-4.632-1.324-.62-2.718-1.13-4.185-1.605-2.11-.693-4.399-1.167-6.76-1.568H61.408l-19.67 22.868V74.878H0V195.53h41.737v-81.407h39.197l3.255-.073v81.443h41.737v-75.461q0-9.628-1.824-17.179c-1.216-4.996-3.505-9.519-6.903-13.64M398.124 74.55h-45.528l-18.097 20.789v-20.79h-41.772V195.2h41.844l.036-80.75h30.364l33.153-38.223zM623.657 130.28l57.08-53.688V74.55h-55.005l-43.776 43.511V0h-41.737v195.164h41.737v-49.128l45.886 49.128H684v-2.298zM507.6 88.3c-6.366-5.727-13.912-10.176-22.603-13.386S466.9 70.1 456.743 70.1c-10.3 0-19.813 1.641-28.468 4.924-8.691 3.282-16.166 7.805-22.496 13.495-6.294 5.726-11.23 12.473-14.771 20.242-3.54 7.768-5.293 16.121-5.293 25.056 0 9.884 1.753 18.857 5.293 26.917s8.405 14.99 14.664 20.789c6.223 5.799 13.626 10.286 22.245 13.422s17.989 4.705 28.147 4.705c10.3 0 19.849-1.568 28.718-4.705 8.834-3.136 16.416-7.55 22.71-13.312 6.295-5.726 11.266-12.547 14.878-20.461 3.613-7.915 5.437-16.632 5.437-26.224 0-9.556-1.789-18.309-5.294-26.224-3.576-7.878-8.547-14.698-14.913-20.424m-26.072 57.116c-1.467 3.355-3.398 6.309-5.758 8.826-2.397 2.516-5.222 4.45-8.512 5.872-3.326 1.422-6.795 2.115-10.479 2.115s-7.189-.693-10.515-2.115c-3.29-1.422-6.151-3.356-8.512-5.872-2.396-2.517-4.291-5.471-5.758-8.826s-2.181-7.076-2.181-11.161c0-3.757.715-7.295 2.181-10.577s3.362-6.164 5.758-8.68a25.05 25.05 0 0 1 8.512-5.873c3.326-1.422 6.795-2.115 10.515-2.115 3.684 0 7.188.693 10.479 2.115 3.29 1.386 6.151 3.356 8.512 5.873 2.396 2.516 4.291 5.47 5.758 8.826 1.466 3.355 2.181 6.93 2.181 10.686 0 3.903-.715 7.55-2.181 10.906"/></svg>`;

const styles = `
	/* The ngrok brand font, with the system font behind it while it loads or if it can't. */
	@font-face {
		font-family: Roobert;
		src: url("https://assets.ngrok.com/fonts/roobert/roobert-proportional-vf.woff2") format("woff2");
		font-weight: 300 800;
		font-display: swap;
	}
	:root {
		color-scheme: light dark;
		--bg: #f5f5f5;
		--strong: #171717;
		--body: #404040;
		--muted: #737373;
		--line: rgb(0 0 0 / 0.08);
		--rows: rgb(0 0 0 / 0.015);
		--card: #fff;
		--card-shadow: 0 1px 2px rgb(0 0 0 / 0.04), 0 10px 28px rgb(0 0 0 / 0.07);
		--card-radius: 1.25rem;
		--edge: rgb(0 0 0 / 0.2);
		--edge-soft: rgb(0 0 0 / 0.04);
		--edge-glint: rgb(0 0 0 / 0.18);
		--shine: linear-gradient(115deg, transparent 40%, rgb(0 0 0 / 0.28) 46%, #fff 50%, rgb(0 0 0 / 0.28) 54%, transparent 60%);
		--well: oklch(0.965 0 0);
		--well-radius: 0.625rem;
		--tab: #fff;
		--code: rgb(0 0 0 / 0.06);
		--button: #171717;
		--button-text: #fafafa;
		--live: #15803d;
		--live-bg: rgb(22 163 74 / 0.12);
		--sans: Roobert, system-ui, -apple-system, "Segoe UI", sans-serif;
		--mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
	}
	@media (prefers-color-scheme: dark) {
		:root {
			--bg: #121212;
			--strong: #f5f5f5;
			--body: #bdbdbd;
			--muted: #8c8c8c;
			--line: rgb(255 255 255 / 0.08);
			--rows: rgb(255 255 255 / 0.03);
			--card: oklch(0.195 0 0);
			--card-shadow: 0 24px 56px rgb(0 0 0 / 0.6), inset 0 1px 0 rgb(255 255 255 / 0.12);
			--card-radius: 1rem;
			--edge: rgb(255 255 255 / 0.42);
			--edge-soft: rgb(255 255 255 / 0.06);
			--edge-glint: rgb(255 255 255 / 0.3);
			--shine: linear-gradient(115deg, transparent 42%, rgb(255 255 255 / 0.55) 50%, transparent 58%);
			--well: oklch(0.16 0 0);
			--well-radius: 0.375rem;
			--tab: oklch(0.27 0 0);
			--code: rgb(255 255 255 / 0.08);
			--button: #f2f2f2;
			--button-text: #171717;
			--live: #4ade80;
			--live-bg: rgb(34 197 94 / 0.14);
		}
		/* A wide light behind the prompt card. */
		.spotlight::before {
			content: "";
			position: absolute;
			inset: -9.25rem auto;
			left: 50%;
			width: 60rem;
			translate: -50% 0;
			z-index: -1;
			pointer-events: none;
			background: radial-gradient(closest-side, rgb(255 255 255 / 0.09) 30%, rgb(255 255 255 / 0.03) 60%, transparent 85%);
		}
	}
	* { box-sizing: border-box; }
	/* Both clip: the body's own clip moves to the viewport unless the root has one too. */
	html { overflow-x: clip; }
	body { margin: 0; min-height: 100dvh; overflow-x: clip; isolation: isolate; background: var(--bg); color: var(--body); font: 1rem/1.6 var(--sans); -webkit-font-smoothing: antialiased; }
	.page { max-width: 37.5rem; margin: 0 auto; padding: 2rem 1rem 2.5rem; }
	@media (min-width: 40rem) { .page { padding-inline: 0; } }
	.wordmark { display: block; width: 3.5rem; height: auto; color: var(--strong); }
	main { padding-top: 2.5rem; }
	p { margin: 0; }
	a { color: var(--strong); text-underline-offset: 3px; }
	:focus-visible { outline: 2px solid var(--strong); outline-offset: 2px; }
	.icon { width: 1rem; height: 1rem; flex: none; }
	code, .badge, td { font-family: var(--mono); }
	code { font-size: 0.8125em; background: var(--code); padding: 0.125rem 0.375rem; border-radius: 0.25rem; }

	.badge { display: inline-block; margin-bottom: 1rem; padding: 0.125rem 0.5rem; border-radius: 0.375rem; background: var(--live-bg); color: var(--live); font-size: 0.75rem; line-height: 1.25rem; }
	h1 { margin: 0; font-size: 2rem; line-height: 1.12; font-weight: 500; letter-spacing: -0.8px; overflow-wrap: break-word; }
	h1 span { display: block; color: var(--strong); text-wrap: balance; }
	h1 .status { color: var(--muted); font-weight: 400; }
	@media (min-width: 40rem) { main { padding-top: 3rem; } h1 { font-size: 2.75rem; letter-spacing: -1.2px; } }
	.lead { margin-top: 1rem; }
	h2 { margin: 3.75rem 0 0.75rem; color: var(--strong); font-size: 1rem; font-weight: 500; }
	h3 { margin: 2.5rem 0 0.75rem; color: var(--muted); font-size: 0.875rem; font-weight: 400; }

	/* The deploy details and the option list share one bordered, divided box. */
	table, .options { width: 100%; margin: 0; padding: 0; list-style: none; border: 1px solid var(--line); border-radius: 0.5rem; background: var(--rows); border-spacing: 0; font-size: 0.875rem; line-height: 1.25rem; }
	th, td { padding: 0.75rem 1rem; text-align: left; vertical-align: top; }
	tr + tr > *, .options li + li { border-top: 1px solid var(--line); }
	th { width: 38%; color: var(--muted); font-weight: 400; }
	td { color: var(--strong); font-size: 0.8125rem; overflow-wrap: anywhere; }
	.options li { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0.375rem 0.875rem; padding: 1rem; }
	.options .icon { width: 1.25rem; height: 1.25rem; color: var(--muted); }
	.options .title { color: var(--strong); font-weight: 500; }
	.options li > :last-child { grid-column: 2; }

	/* The prompt card: a gradient edge, and a band of light that travels it every 22 seconds. */
	.spotlight { position: relative; }
	.card { position: relative; display: flex; flex-direction: column; gap: 0.75rem; padding: 0.625rem; border: 1px solid transparent; border-radius: var(--card-radius); background: var(--card) padding-box; box-shadow: var(--card-shadow); }
	.card::before, .card::after { content: ""; position: absolute; inset: -1px; padding: 1px; border-radius: inherit; pointer-events: none; mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }
	.card::before { background: linear-gradient(150deg, var(--edge) 0%, var(--edge-soft) 35%, var(--edge-soft) 60%, var(--edge-glint) 85%, var(--edge-soft) 100%); }
	.card::after { background: var(--shine) 100% 0 / 300% 100% no-repeat; opacity: 0; animation: shine 22s cubic-bezier(0.45, 0.05, 0.25, 1) 0.4s infinite both; }
	@keyframes shine {
		0% { background-position: 100% 0; opacity: 0; }
		4%, 34% { opacity: 1; }
		38%, 100% { background-position: 0% 0; opacity: 0; }
	}
	@media (prefers-reduced-motion: reduce) { .card::after { animation: none; } }
	.card-label { display: flex; align-items: center; gap: 0.5rem; padding: 0.375rem 0.625rem 0; color: var(--muted); font-size: 0.875rem; line-height: 1.25rem; }

	/* Two radio buttons that look like a segmented control and pick the prompt. */
	.tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 0.125rem; margin: 0; padding: 0.1875rem; border: 0; border-radius: var(--well-radius); background: var(--well); }
	.tabs label { padding: 0.375rem 0.75rem; border-radius: calc(var(--well-radius) - 0.125rem); color: var(--muted); font-size: 0.875rem; line-height: 1.25rem; text-align: center; cursor: pointer; }
	.tabs input { position: absolute; opacity: 0; pointer-events: none; }
	.tabs label:has(:checked) { background: var(--tab); color: var(--strong); box-shadow: 0 1px 2px rgb(0 0 0 / 0.12); }
	.tabs label:has(:focus-visible) { outline: 2px solid var(--strong); outline-offset: 2px; }
	.well { padding: 1rem 1.125rem; border-radius: var(--well-radius); background: var(--well); font-size: 0.875rem; }
	.card:has([value="0"]:checked) [data-prompt="1"], .card:has([value="1"]:checked) [data-prompt="0"] { display: none; }

	.button { display: flex; align-items: center; justify-content: center; gap: 0.5rem; width: 100%; height: 3rem; border: 0; border-radius: 0.625rem; background: var(--button); color: var(--button-text); font: 500 0.9375rem/1 var(--sans); cursor: pointer; }
	.button:hover { opacity: 0.9; }
	.button .icon { width: 1.125rem; height: 1.125rem; }
	.button .check, .button[data-copied] .copy { display: none; }
	.button[data-copied] .check { display: block; }

	footer { padding-top: 3.5rem; text-align: center; }
	footer a { color: var(--muted); font-size: 0.8125rem; text-decoration: none; }
	footer a:hover { color: var(--strong); }
	.more { display: inline-flex; align-items: center; gap: 0.125rem; }
	.more .icon { width: 0.875rem; height: 0.875rem; }
`;

// Copies the prompt that the segmented control shows, and confirms for two seconds.
const script = `
	const button = document.querySelector("[data-copy]");
	const label = button && button.querySelector("[data-label]");
	button && button.addEventListener("click", async () => {
		const picked = document.querySelector("input[name=prompt]:checked").value;
		const prompt = document.querySelector('[data-prompt="' + picked + '"]');
		try {
			await navigator.clipboard.writeText(prompt.textContent);
			button.dataset.copied = "";
			label.textContent = "Copied. Go hand it to your agent.";
		} catch {
			// The clipboard is blocked: select the prompt so it can be copied by hand.
			getSelection().selectAllChildren(prompt);
			label.textContent = "Press Ctrl+C or Cmd+C to copy";
		}
		setTimeout(() => {
			delete button.dataset.copied;
			label.textContent = "Copy prompt for my agent";
		}, 2000);
	});
`;

const row = ([label, value]) =>
	`<tr><th scope="row">${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`;

const badge = [appName, environment].filter(Boolean).join(" / ");

const shipped = `${badge ? `<p class="badge">${escapeHtml(badge)}</p>` : ""}
<h1><span>${escapeHtml(headline)}</span><span class="status">${release ? `Release #${escapeHtml(release)} is live.` : "It's live."}</span></h1>
<p class="lead">ngrok Ship built this app from your repository, started it on your compute pool, and put it behind this URL. You get to take the credit.</p>
<h2 id="deploy">The receipts</h2>
<table aria-labelledby="deploy">${deploy.map(row).join("")}</table>
<h2>Now poke at it</h2>
<div class="spotlight">
<section class="card" aria-labelledby="prompt-label">
<p class="card-label" id="prompt-label">${icons.sparkle}Prompt for your coding agent</p>
<fieldset class="tabs" aria-label="Prompt">
${prompts.map(([label], i) => `<label><input type="radio" name="prompt" value="${i}"${i === 0 ? " checked" : ""}>${escapeHtml(label)}</label>`).join("\n")}
</fieldset>
<div class="well">
${prompts.map(([, prompt], i) => `<p data-prompt="${i}">${escapeHtml(prompt)}</p>`).join("\n")}
</div>
<button class="button" type="button" data-copy><span class="copy">${icons.copy}</span><span class="check">${icons.check}</span><span data-label aria-live="polite">Copy prompt for my agent</span></button>
</section>
</div>
<h3>In your repository</h3>
<ul class="options">
<li>${icons.pencil}<p class="title">Ship it again</p><p>Change the <code>headline</code> line in <code>server.js</code> to something more you, push, and reload this page. The release number goes up and the commit changes.</p></li>
</ul>`;

// The headline claims a deploy, so this state doesn't show it.
const notShipped = `<h1><span>You haven't shipped the thing.</span><span class="status">Yet.</span></h1>
<p class="lead">This copy isn't running on ngrok Ship, so there's no deploy to show off. Deploy it with Ship, and this page fills in with its release, commit, and replica. <a class="more" href="${quickstartUrl}">Ship quickstart${icons.arrow}</a></p>`;

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${onShip ? escapeHtml(headline) : "Not shipped yet"}</title>
<style>${styles}</style>
</head>
<body>
<div class="page">
<header><a href="https://ngrok.com" aria-label="ngrok">${wordmark}</a></header>
<main>
${onShip ? shipped : notShipped}
</main>
<footer><a href="${quickstartUrl}">What is ngrok Ship?</a></footer>
</div>
<script>${script}</script>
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
