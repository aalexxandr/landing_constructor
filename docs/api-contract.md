# API Contract

Base URL: `http://localhost:4000/api`

Interactive docs (Swagger): `http://localhost:4000/api/docs`

---

## Endpoints

| Method | Path                          | Description                                                 |
| ------ | ----------------------------- | ----------------------------------------------------------- |
| GET    | `/api/landings`               | List all landings (without `blocks` field)                  |
| GET    | `/api/landings/:id`           | Full landing by id (includes `blocks`)                      |
| GET    | `/api/landings/by-slug/:slug` | Full landing by slug — only if `status=PUBLISHED`, else 404 |
| POST   | `/api/landings`               | Create landing                                              |
| PATCH  | `/api/landings/:id`           | Partial update (title, slug, blocks)                        |
| POST   | `/api/landings/:id/publish`   | Set `status=PUBLISHED`. Requires `blocks.length >= 1`.      |
| POST   | `/api/landings/:id/unpublish` | Set `status=DRAFT`.                                         |
| DELETE | `/api/landings/:id`           | Delete landing.                                             |

---

## Request / Response examples

### GET `/api/landings`

**Response 200:**

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "slug": "demo",
    "title": "Demo Landing",
    "status": "PUBLISHED",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  }
]
```

Note: `blocks` is omitted in the list response.

---

### GET `/api/landings/:id`

**Response 200:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "slug": "demo",
  "title": "Demo Landing",
  "status": "PUBLISHED",
  "blocks": [
    {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "type": "hero",
      "props": {
        "title": "Build something amazing",
        "subtitle": "A short subtitle.",
        "ctaLabel": "Get started",
        "ctaHref": "#"
      }
    }
  ],
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z"
}
```

**Errors:**

- `404 LANDING_NOT_FOUND` — no landing with this id

---

### GET `/api/landings/by-slug/:slug`

Same response shape as `GET /api/landings/:id`.

**Errors:**

- `404 LANDING_NOT_FOUND` — slug not found or landing is `DRAFT`

---

### POST `/api/landings`

**Request body:**

```json
{
  "title": "My Landing",
  "slug": "my-landing",
  "blocks": []
}
```

Field rules:

- `title`: string, 1–120 chars, required
- `slug`: string, 1–60 chars, pattern `^[a-z0-9]+(-[a-z0-9]+)*$`, required
- `blocks`: array of block objects, default `[]`

**Response 201:** Full landing object (same as `GET /api/landings/:id`).

**Errors:**

- `400 VALIDATION_FAILED` — body fails Zod validation
- `400 INVALID_SLUG_FORMAT` — slug doesn't match pattern
- `409 SLUG_TAKEN` — slug already exists

---

### PATCH `/api/landings/:id`

**Request body** (all fields optional):

```json
{
  "title": "Updated Title",
  "slug": "updated-slug",
  "blocks": [...]
}
```

**Response 200:** Updated full landing object.

**Errors:**

- `400 VALIDATION_FAILED`
- `404 LANDING_NOT_FOUND`
- `409 SLUG_TAKEN`

---

### POST `/api/landings/:id/publish`

No request body.

**Response 200:** Updated landing with `status: "PUBLISHED"`.

**Errors:**

- `404 LANDING_NOT_FOUND`
- `422 CANNOT_PUBLISH_EMPTY` — `blocks` array is empty

---

### POST `/api/landings/:id/unpublish`

No request body.

**Response 200:** Updated landing with `status: "DRAFT"`.

**Errors:**

- `404 LANDING_NOT_FOUND`

---

### DELETE `/api/landings/:id`

**Response 204:** No content.

**Errors:**

- `404 LANDING_NOT_FOUND`

---

## Error envelope

All errors return a consistent JSON structure:

```json
{
  "statusCode": 409,
  "error": "Conflict",
  "code": "SLUG_TAKEN",
  "message": "Slug \"hello\" is already taken",
  "path": "/api/landings",
  "timestamp": "2026-04-28T12:00:00.000Z"
}
```

For validation errors, a `details` field is added (output of `z.flatten()`):

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "code": "VALIDATION_FAILED",
  "message": "Validation failed",
  "path": "/api/landings",
  "timestamp": "2026-04-28T12:00:00.000Z",
  "details": {
    "fieldErrors": {
      "slug": ["Slug must be lowercase, numbers and hyphens only"]
    },
    "formErrors": []
  }
}
```

### Error codes

| Code                   | HTTP | Meaning                                     |
| ---------------------- | ---- | ------------------------------------------- |
| `VALIDATION_FAILED`    | 400  | Request body failed Zod validation          |
| `INVALID_SLUG_FORMAT`  | 400  | Slug doesn't match required pattern         |
| `LANDING_NOT_FOUND`    | 404  | No landing with given id or slug            |
| `SLUG_TAKEN`           | 409  | Another landing already uses this slug      |
| `CANNOT_PUBLISH_EMPTY` | 422  | Tried to publish a landing with zero blocks |

---

## Block structure

Every block in the `blocks` array follows this shape:

```json
{
  "id": "<uuid>",
  "type": "<block-type>",
  "props": { ... }
}
```

Valid `type` values: `header`, `hero`, `text`, `image`, `features`, `cta`, `footer`.

Each type's `props` schema is defined in `packages/shared/src/blocks/<type>.ts`.

---

## CORS

API allows requests from `http://localhost:3000` (Next.js dev server). Configured via `@nestjs/cors` in `main.ts`.
