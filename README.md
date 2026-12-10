# rust-is-not-hard.com

A Laravel Rust app with an episode index at `/`, episode pages at `/episodes/{slug}`,
and a health check at `/up`.
It does not require a database, cache service, or queue worker.

The static catalog in `src/http/handlers/episodes.rs` is listed newest first
and uses the [Rust Is Not Hard YouTube playlist](https://www.youtube.com/playlist?list=PLD6_Ws4KvMXY).

## Run locally

Use [Rustup](https://rustup.rs/) for the toolchain pinned in `rust-toolchain.toml`
and Node.js 24 LTS (24.11 or later).

```sh
cp .env.example .env
npm ci
npm run build
cargo run --locked -- key:generate
cargo run --locked
```

Open `http://localhost:8000`. Keep `.env` and its generated application key
local. With the frontend assets built, run the HTTP feature test with
`cargo test --locked`.

## Deploy

Build the frontend assets before compiling the release binary:

```sh
npm ci --audit false
npm run build
cargo build --release --locked
```

Run `rust-is-not-hard` from the application directory with `public/` and
`resources/views/` present. On Laravel Cloud, use the detected start command
and generated `APP_KEY`. Set the health check path to `/up` and leave migrations
and additional services disabled.

The official Laravel scaffold is available under the [MIT license](LICENSE.md).
