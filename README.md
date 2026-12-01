# ngrok Ship quickstart app

A small web app to deploy with [ngrok Ship](https://ngrok.com/docs/ship/quickstart).
Once deployed, its page shows the release, commit, and replica that Ship is running.

To deploy it, follow the [Ship quickstart](https://ngrok.com/docs/ship/quickstart).

## What's in here

- `server.js`: the whole app. It has no dependencies. It listens on the port in `PORT`, serves the page at `/`, and answers `ok` at `/healthz`.
- `Dockerfile`: the image that Ship builds in your GitHub Actions.

## Run it locally

```bash
node server.js
```

Then open `http://localhost:8080`. Outside Ship, the page has no deploy to show.
