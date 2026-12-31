# Created and joined rooms

[Study index](README.md) · [Running the app](PRODUCT.md)

Open `/inside` after signing in. Use the form on the left to create a room or join by name. Both actions open the canvas. Return to the dashboard to see the room on the right. On small screens the list sits below the form.

## Follow a room through the app

1. `components/dashboard/Rooms.tsx` sends the selected mode and room name to `lib/actions.ts`. The action validates the name. The API calls in `lib/api.ts` forward the session token from the server cookie.
2. In `apps/http-backend/src/route/room.route.ts`, the authentication middleware identifies the user before the controller runs. The browser never chooses whose rooms to list.
3. **Create** calls `POST /api/v1/room/create`. The room already stores its creator in `adminId`. This is enough to list every existing room for its owner.
4. **Join** calls `POST /api/v1/room/join` with `{"slug":"Design review"}`. The controller rejects blank names with 400. In `packages/db/src/rooms.ts`, `joinRoom` looks up the slug. A missing room returns 404. Owners keep their original role. For other users the composite key on user ID and room ID lets the database skip duplicates and keep the first join date.
5. The action invalidates `/inside` and opens the canvas. For a shared link, the room lookup returns `needsJoin`. The editor's `JoinFromLink.tsx` calls the join action only when the page mounts. Prefetching a link cannot create membership.
6. On the dashboard, `RoomList.tsx` requests `GET /api/v1/room` without caching. The database helper `listRooms` selects rooms owned by the user or linked to their membership. It sorts by creation or first join time, newest first. Both routes require a session and return 401 when signed out.

Example list response

```json
{
  "success": true,
  "data": {
    "rooms": [
      { "id": 12, "slug": "Design review", "role": "joined", "addedAt": "2026-12-31T10:00:00.000Z" },
      { "id": 8, "slug": "Ideas", "role": "created", "addedAt": "2026-12-30T09:00:00.000Z" }
    ]
  }
}
```

`RoomBrowser.tsx` filters this array locally for All, Created and Joined. Each row links to the encoded canvas URL. A failed request gives a retry link, while an empty result shows the empty state. Layout rules live in `styles/dashboard.css`.

## Data and verification

The Prisma migration `20261231235900_room_memberships` adds the membership table and indexes. On another installation, deploy migrations and regenerate Prisma Client from `packages/db` using `prisma7.config.ts`. Earlier versions only checked room existence. Reopen an old shared link or join once to record it. Room history follows your account. Drawings still use the browser's per-room local storage.

Run the integration test from `packages/db` with the configured database available in PowerShell.

```powershell
$env:TEST_ROOM_DB = "1"
node --test room-membership.test.mjs
```

The test creates an owner, a member and an unrelated user inside a transaction, checks their lists and repeated joins, then rolls back. To check the UI, create a room with one account, join it twice with another, and refresh both dashboards. The first account should see one Created entry and the second one Joined entry. Selecting either entry should reopen the same room.
