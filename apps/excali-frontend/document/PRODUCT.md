# Inklet product and integration guide

[Study index](README.md) · [Light homepage](screenshots/home.jpg) · [Dark homepage](screenshots/dark.jpg) · [Mobile](screenshots/mobile.jpg) · [Registration](screenshots/signup.jpg) · [Earlier dashboard](screenshots/dashboard.jpg) · [Editor](screenshots/editor.jpg)

## Start the product

Use the installed workspace dependencies, existing Prisma client, database configuration and shared backend configuration. In two terminals from the monorepo root run these commands.

~~~sh
cd apps/http-backend
npm run dev
~~~

~~~sh
cd apps/excali-frontend
pnpm dev
~~~

Open the frontend URL printed by Next.js, normally http://localhost:3000. Next contacts Express from the server at http://localhost:8000. Set HTTP_BACKEND_URL in the frontend server environment if the Express host differs. Use the origin without a trailing slash or API prefix. The frontend does not need the database URL or JWT secret. Use HTTPS in production.

## Follow an invitation

1. The homepage at / is public. The two entry points are /signup and /signin. An already signed-in visitor to either form continues to /inside or a validated room destination.
2. /inside is the room dashboard. /dashboard forwards there. A legacy /room/[slug] link forwards to /canvas/[roomId]. The room parameter is the Express slug, including spaces. The route helpers decode it once before building an encoded backend lookup.
3. The dashboard and canvas are server pages. requireUser asks Express to authenticate the token. If absent or rejected, visitors go to sign-in with a safe return path. The room route checks the slug with the protected room API before rendering the editor. An unavailable service shows a retry message. An unknown slug offers a return to the dashboard.
4. AuthForm uses a server action. Express validates the credentials using the existing shared validators, hashes or compares passwords and issues its normal JWT. The action checks both HTTP status and the JSON success flag because some failures use HTTP 200. It stores the returned token in the existing token cookie for one hour, with HttpOnly, SameSite Lax and Secure in production. The UI never needs the JWT value.
5. A single read-only GET /api/v1/user/session handler was added to the existing HTTP user router. Its existing protect middleware verifies the JWT and loads the user. Only the user ID and name are returned. The frontend uses the existing Bearer header support. No new authentication provider, user table or signing logic was introduced.
6. The form posts to /api/v1/room/create or /api/v1/room/join. The [dashboard guide](DASHBOARD.md) explains how GET /api/v1/room lists the signed-in user’s created and joined rooms.
7. SessionWatch checks the protected status endpoint on focus, page restoration and every minute while visible. HTTP 401 returns to sign-in. A network failure leaves a mounted local drawing alone. Logout calls POST /api/v1/user/logout and clears the browser cookie. The backend's existing JWT issuance and revocation policies remain unchanged.

## Product source map

This lists the redesigned files by responsibility. The existing drawing modules are described in the [drawing index](README.md).

~~~text
apps/
  http-backend/src/route/
    user.route.ts                       Added protected session lookup
  excali-frontend/
    next.config.ts                      Hide the dev badge over canvas controls
    app/
      layout.tsx                        Inter, metadata and initial theme
      globals.css                       Tokens, shared buttons, focus, motion, fonts
      loading.tsx                       Route Suspense fallback
      page.tsx                          Homepage composition and editorial sections
      signin/page.tsx                   Sign-in entry
      signup/page.tsx                   Registration entry
      inside/page.tsx                   Protected dashboard
      dashboard/page.tsx                Dashboard alias
      room/[slug]/page.tsx              Invitation alias
      canvas/[roomId]/page.tsx         Protected room lookup
      api/session/route.ts              Status-only browser session check
    components/
      marketing/
        Navbar.tsx                      Navigation and small-screen menu
        Hero.tsx                        Headline, underline and actions
        Sketch.tsx                      Plane and spark artwork
        Artist.tsx                      Original SVG character
        Mascot.tsx                      Pointer handling and animation state
        Preview.tsx                     Static illustrated whiteboard concept
      auth/
        AuthPage.tsx                    Shared server page and redirects
        AuthForm.tsx                    Fields, visibility and action errors
      dashboard/Rooms.tsx               Create and join modes
      dashboard/RoomList.tsx            Server fetch and retry
      dashboard/RoomBrowser.tsx         Room filters and links
      editor/JoinFromLink.tsx           Record a shared-link visit
      editor/
        RoomEditor.tsx                  Existing client editor moved from the page
        RoomMenu.tsx                    Dashboard link, room URL and account
      shared/
        Account.tsx                     Account disclosure and sign-out
        AppLoader.tsx                   Full-page and inline loading
        Brand.tsx                       Original mark and link to homepage
        SessionWatch.tsx                Session rechecks and event cleanup
        Submit.tsx                      Pending state shared by forms
        Unavailable.tsx                 Service and missing room states
    lib/
      api.ts                            Server-only Express requests
      actions.ts                        Authentication, logout and rooms
      rooms.ts                          Slugs and return destinations
      rooms.test.mjs                    Redirect and encoding regression tests
    draw/
      canvas.css                        Compact floating controls
      components/ThemeToggle.tsx        Provider, saved choice and shared toggle
      components/ZoomControls.tsx       Position clear of the canvas edge
    styles/
      product.css                       Imports the product stylesheets
      marketing.css                     Navigation, typography and artist motion
      preview.css                       Illustrated board
      sections.css                      Feature, roadmap, steps and footer
      account.css                       Authentication and account menu
      dashboard.css                     Dashboard layout and room list
      responsive.css                    Narrow layouts and theme adjustments
    public/
      fonts/inter/Inter.ttf             Local variable interface font
      fonts/inter/OFL.txt               Inter license
      inklet.svg                        Product icon
    document/
      README.md                         Guide entry point
      PRODUCT.md                        This file
      screenshots/                      Six browser screenshots linked above
~~~

## Design, motion and loading

The brief supplies the palette and proportions. [STYLING.md](STYLING.md) describes the original canvas controls. Inklet uses locally served Inter, black editorial headlines, blue actions, warm neutral sections, thin borders and restrained shadows. Caveat remains the handwritten drawing font. The homepage combines a centered hero, a lightweight SVG board, features, three steps, a clearly labeled collaboration roadmap, a warm closing section and footer links.

The artist is an SVG with separate eyes, head, arm and legs. Pointer capture keeps a drag active outside the character. A five-pixel threshold separates dragging from waving. Bounds use the hero dimensions. Resize and cancellation restore position. The reset button is keyboard accessible. CSS handles breathing, blinking and arm motion. Reduced-motion settings suppress animation and pointer tracking. No character appears over the real canvas.

The layout reads the existing canvas-theme preference before paint. The client provider follows system preference until the user chooses a mode. Both themes use the same markup. Theme changes affect controls and drawing defaults. Stored ink colors are preserved, so a light stroke may need a contrasting background.

The root loading file provides Next's route fallback. AppLoader also covers font preparation and lazy canvas loading. Submit uses form pending state for a small busy indicator. The marketing preview has no Konva Stage, socket, camera or microphone.

## Drawing and collaboration boundary

The original hooks, Konva nodes, shape types, transformations, styling, undo and room autosave remain in the drawing module. RoomEditor receives the verified slug. The editor toolbar uses 32 px desktop buttons, 3 px gaps, larger coarse-pointer targets and horizontal overflow on small screens. The properties panel is 214 px wide on desktop.

Room links identify a backend room. Drawings remain in localStorage per room and browser origin. A shared browser profile can retain earlier drawings across logins. A previously local-only room must exist in Express under the same name to open through the protected route. Nothing migrates to the server. The separate apps/web chat implementation and apps/ws-backend are untouched. No live shape synchronization, participant presence, messaging, audio, video or screen sharing is connected to Inklet.

## Verification

Run from apps/excali-frontend with Node 24 and the installed dependencies.

~~~sh
pnpm exec tsc --noEmit --incremental false
pnpm exec eslint .
node --test draw/utils/*.test.mjs lib/*.test.mjs
pnpm exec next build
~~~

Browser checks covered public navigation, light and dark mode, mascot drag and reset, protected redirects, real sign-up and sign-in, account logout, room creation, invalid room feedback, joining a room with spaces, drawing, arrow bending, multiple selection, duplication, undo, handwriting, styling and persistence on refresh. Homepage width checks covered 1280, 1366, 1440, 1920, 768 and 390 CSS pixels. The editor was also checked at laptop and mobile sizes. The approved test account and room remain in the configured database. The test session was signed out.

The tests did not wait for an hour-long cookie expiry or use physical touch hardware. Viewport emulation checks layout only. The drawings and room history do not synchronize between devices.
