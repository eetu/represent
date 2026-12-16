# HTTP API

The app uses these routes. Each needs a signed-in user unless the table says
otherwise, and a user reaches only their own projects. See
[Self-hosting](self-hosting.md#turn-on-sign-in) for how users are recognised.

| Route                                     | Does                                                                                      |
| ----------------------------------------- | ----------------------------------------------------------------------------------------- |
| `GET /status`                             | Health, without signing in: `{service, version, db_healthy, project_count, oidc_healthy}` |
| `GET /auth/login`                         | Starts signing in                                                                         |
| `GET /auth/callback`                      | Finishes signing in with OpenID Connect                                                   |
| `POST /auth/logout`                       | Ends the session                                                                          |
| `GET /api/me`                             | Returns the user's `{email}`                                                              |
| `GET /api/projects`                       | Lists the user's projects                                                                 |
| `POST /api/projects`                      | Creates a project                                                                         |
| `DELETE /api/projects/{p}`                | Deletes a project                                                                         |
| `GET /api/projects/{p}/files`             | Lists the files in demo order                                                             |
| `GET /api/projects/{p}/files/{f}`         | Reads a file                                                                              |
| `PUT /api/projects/{p}/files/{f}`         | Creates or replaces a file                                                                |
| `DELETE /api/projects/{p}/files/{f}`      | Deletes a file                                                                            |
| `POST /api/projects/{p}/files/{f}/rename` | Renames a file, which keeps its place in the order                                        |
| `POST /api/projects/{p}/reorder`          | Saves a new demo order                                                                    |
| `GET /api/projects/{p}/bundle`            | Downloads the project as a zip                                                            |

`oidc_healthy` is null when OpenID Connect isn't configured. A new file goes
last in the order.
