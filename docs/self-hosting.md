# Self-hosting

represent is one container that serves the app and its API on port 3008. It
keeps everything in one SQLite file under `/data`.

```sh
mkdir -p data && sudo chown 1000 data
docker run -p 127.0.0.1:3008:3008 -v "$PWD/data:/data" --env-file represent.env \
  ghcr.io/eetu/represent:main
```

The server runs as user 1000 and won't start if it can't open its database, so
that user needs write access to the directory. The published image is for
`linux/arm64`. The `main` tag follows the main branch. Each release also gets
its version (`1.2.3`), its version without the patch (`1.2`), and `latest`.

## Turn on sign-in

Everyone gets their own projects, so the server has to know who is asking. Pick
one of two ways, and generate a key for the session cookies either way:

```sh
SESSION_KEY=<the output of openssl rand -hex 64>
```

The server won't start without a key of at least 64 bytes, unless `DEV_AUTH=1`
is set.

### OpenID Connect

represent signs people in itself when all four of these are set:

```sh
OIDC_ISSUER=https://auth.example.com/oauth2/openid/represent
OIDC_CLIENT_ID=represent
OIDC_CLIENT_SECRET=…
OIDC_REDIRECT_URL=https://represent.example.com/auth/callback
```

If one is missing, none of them is used.

### A proxy that signs people in

Put represent behind a proxy that signs people in, such as oauth2-proxy, and
have it send `X-Auth-Request-User` and `X-Auth-Request-Email` with each request.
Both are needed. Leave the `OIDC_` variables unset.

### Keep other people out of the port

**The server believes those two headers on every request, even when OpenID
Connect is configured.** Anyone who can send them can read and change another
user's projects. Let only the proxy reach the port, and make it remove both
headers from incoming requests. A proxy that signs people in then adds its own.

`DEV_AUTH=1` is for development. It signs in anyone who asks, as any user they
name, so never set it on a server other people can reach.

## Use HTTPS

Serve the app over HTTPS from the proxy in front of it. Without `DEV_AUTH`, the
session cookie is only sent over HTTPS. Browsers also need it before they let
the app keep the screen on and open without a connection.

## Back it up

All projects are in `/data/represent.db`. Recent changes can be in
`represent.db-wal` beside it, so copying the first file alone can lose them.
While the server runs, let SQLite make the copy:

```sh
sqlite3 data/represent.db ".backup backup.db"
```

To move to another machine, stop the server and copy the whole directory.

## Import files

A directory of scripts can be loaded into one user's account at startup. Give it
one subdirectory per project, with the `.md` files in it. Files are ordered by
name unless the subdirectory has a `.order` file, as an unpacked `bundle` does.

```sh
REPRESENT_IMPORT_DIR=/import
REPRESENT_IMPORT_EMAIL=you@example.com
```

Projects that already exist are skipped. Unset the variables afterwards, because
a project you delete would be imported again on the next start.

## Settings

| Variable                                                                   | Default                                                      | Meaning                                                                                           |
| -------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| `REPRESENT_BIND`                                                           | `0.0.0.0:3008`                                               | Address and port to listen on                                                                     |
| `REPRESENT_DB_PATH`                                                        | `/data/represent.db` in the image, `represent.db` outside it | Database file                                                                                     |
| `SESSION_KEY`                                                              | none                                                         | Key that signs the session cookies, in hex. Without it, `DEV_AUTH=1` uses a new one on each start |
| `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `OIDC_REDIRECT_URL` | none                                                         | [OpenID Connect](#openid-connect) client                                                          |
| `DEV_AUTH`                                                                 | off                                                          | `1` signs anyone in. For development only                                                         |
| `REPRESENT_IMPORT_DIR`, `REPRESENT_IMPORT_EMAIL`                           | none                                                         | [Import](#import-files) at startup. Both are needed                                               |
| `STATIC_DIR`                                                               | `./dist`                                                     | Directory of the built frontend. The image sets it                                                |
| `RUST_LOG`                                                                 | `info,represent_backend=debug`                               | What is logged                                                                                    |

`GET /status` answers without signing in, so a health check can use it. The
[HTTP API](api.md) page shows what it returns.
