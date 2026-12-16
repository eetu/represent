# represent

Read, time and edit markdown demo scripts from your phone. Write the script in
any editor and upload its `.md` files. At the table, swipe through them in order
while each one counts down its time. When the plan changes five minutes before
the talk, highlight a line, strike one out or add a note in the script itself.

## Give a demo

A project holds the files of one demo. Drag them into the order you will show
them in, and start the demo from the first one. Swipe or press ← and → to move
between files. The screen stays on until you are done.

To give a file a time, start it with a short header:

```markdown
---
title: Kickoff
timer: 1:30
---

# The new dashboard

…
```

The timer counts down from a minute and a half. It never turns the page for you.

## Change the script at the table

Select some text and choose `mark`, `strike` or `note`. The change is saved in
the file as plain markdown, so the script still opens in other tools:

```markdown
Show the ==new chart== first, and skip ~~the settings page~~.

> **note:** ask about the old report
```

Tap a highlight or a strike and a ✕ appears that removes it. A note always shows
its own. For bigger changes, `source` opens the file as text. `bundle` downloads
the whole project as a zip with your changes in it.

## When the connection drops

Opening a file copies its whole project to the phone. If the server goes away in
the middle of a talk, the demo carries on from that copy. Changes to the text
wait on the phone and are sent when the server is back.

## Run it

Try it on your own machine, without signing in:

```sh
docker run --tmpfs /data -p 127.0.0.1:3008:3008 -e DEV_AUTH=1 ghcr.io/eetu/represent:main
```

Then open http://localhost:3008. What you add is gone when the container stops,
and `DEV_AUTH=1` lets in anyone who can reach the port.

The image is for arm64, such as a Raspberry Pi or an Apple silicon Mac.
Elsewhere, clone this repository and build it with `docker build -t represent .`
first.

- [Self-hosting](docs/self-hosting.md) covers keeping the data, signing in and
  HTTPS. Read it before anyone else can reach the server.
- [HTTP API](docs/api.md) lists the server's routes.
- [SECURITY.md](SECURITY.md) explains who is trusted with what.

## Develop

You need Rust, [bacon](https://dystroy.org/bacon/), Node (the version is in
[`frontend/.node-version`](frontend/.node-version)) and Yarn.

```sh
./install-hooks.sh                            # once
cd backend && cp .env.example .env && bacon   # the server on :3008, without sign-in
cd frontend && yarn install && yarn dev       # the app on http://localhost:5173
```

[CLAUDE.md](CLAUDE.md) describes how the code is organised and how to run the
tests.
