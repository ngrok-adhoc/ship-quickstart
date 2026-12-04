# ngrok Ship quickstart app

A small web app to deploy with [ngrok Ship](https://ngrok.com/docs/ship/quickstart).
Once deployed, its page shows the release, commit, and replica that Ship is running.

## Deploy it

1. On GitHub, select **Use this template**, then **Create a new repository**, and create the copy under your own account.
2. Follow the [Ship quickstart](https://ngrok.com/docs/ship/quickstart) with your copy.

## What's in here

- `server.js`: the whole app. It has no dependencies. It listens on the port in `PORT`, serves the page at `/`, and answers `ok` at `/healthz`.
- `Dockerfile`: the image that Ship builds in your GitHub Actions.

## Run it locally

```bash
node server.js
```

Then open `http://localhost:8080`. Outside Ship, the page has no deploy to show.

## License

[MIT](LICENSE)
