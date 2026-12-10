# Dev-only framework integration / 開發環境專用接線

Read this only when the user wants to inspect their own running app and the bundled `rwd-preview.html` workspace cannot read it (a different port is a different origin). Every option below must stay out of production builds.

**Status: untested in a real Next.js or Vite project.** The snippets follow the official Next.js and Vite environment-variable docs and the way `assets/rwd-preview.js` loads `assets/inspector.js` (one `<script src>` tag). Verify in the actual project before relying on them, and report the result as tested or untested.

## How the inspector loads

`assets/inspector.js` is self-contained (locales are embedded). Loading it with one `<script>` tag starts the overlay. It refuses to run unless the page is `localhost`, `127.0.0.1`, `[::1]` or a `file:` page. Optional: set `window.DesignWorkflowInspectorOptions = { aiLanguage: 'zh-TW' }` before loading. Stop it with Escape, Close or `window.DesignWorkflowInspector.stop()`.

Serve the file from the toolkit with the foreground helper, so nothing is copied into the project:

```sh
python ui-element-inspector/scripts/preview_server.py --port 4321
```

The script URL is then `http://127.0.0.1:4321/inspector.js`. `4321` is an example; use the URL the helper prints. Native screenshot buttons will not work from the app page (the helper only accepts its own origin); use the manual capture shortcut instead.

## Option A, preferred: no project change

With the user's approval, open the app on localhost, open the browser console and paste:

```js
const s = document.createElement('script');
s.src = 'http://127.0.0.1:4321/inspector.js';
document.head.append(s);
```

Reload the page to remove it. Nothing in the repository changes, so there is nothing to clean up.

## Option B: Next.js (App Router)

Use only when the user approves a temporary source change. Two guards: `NODE_ENV` must be `development` (Next.js sets it for `next dev`), and an opt-in variable must be set, so teammates do not get the overlay by default.

`.env.development.local` (only loaded in development; `.env*.local` is git-ignored by the default `create-next-app` template, check yours):

```txt
NEXT_PUBLIC_UI_INSPECTOR_URL=http://127.0.0.1:4321/inspector.js
```

`app/layout.tsx`:

```tsx
import Script from 'next/script'

const inspectorUrl =
  process.env.NODE_ENV === 'development' ? process.env.NEXT_PUBLIC_UI_INSPECTOR_URL : undefined

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        {inspectorUrl ? <Script src={inspectorUrl} strategy="afterInteractive" /> : null}
      </body>
    </html>
  )
}
```

Keep the project's existing layout; add only the `inspectorUrl` constant and the `<Script>` line.

## Option C: Vite (React, Vue, Svelte and others)

`.env.development.local` (Vite loads `.env.[mode].local` only in that mode and treats it as git-ignored; confirm `*.local` is in `.gitignore`):

```txt
VITE_UI_INSPECTOR_URL=http://127.0.0.1:4321/inspector.js
```

In the client entry file, for example `src/main.tsx` or `src/main.ts`:

```ts
if (import.meta.env.DEV && import.meta.env.VITE_UI_INSPECTOR_URL) {
  const s = document.createElement('script')
  s.src = import.meta.env.VITE_UI_INSPECTOR_URL
  document.head.append(s)
}
```

Vite replaces `import.meta.env.DEV` at build time and tree-shakes the block from production builds.

## Blocked or mixed content

- If the app sends a Content-Security-Policy that blocks the script, stop. Do not weaken CSP; use Option A in a profile without that policy, or ask the project owner.
- An `https://localhost` dev server will block an `http://127.0.0.1` script as mixed content. Do not change certificates or security settings to work around it; ask the user.

## Remove and prove it is not shipped

1. Delete the added lines and the `.env.development.local` entry when the task ends, unless the user explicitly keeps them.
2. Run the project's production build (`next build` or `vite build`).
3. Search the build output (`.next/` or `dist/`) for `inspector.js` and `UI_INSPECTOR`. Expect zero matches; report the actual count.
4. Never put `inspector.js` in `public/`, a CDN or any deployed folder.

## 繁體中文摘要

只有在使用者要檢查自己的本機 app、而 `rwd-preview.html` 因不同 port（不同來源）讀不到 DOM 時才讀這份。**尚未在真實 Next.js 或 Vite 專案實測**，寫法依官方環境變數文件與本 repo 載入 `inspector.js` 的方式整理，請在實際專案驗證並回報已測或未測。

- 用 `preview_server.py` 提供 `inspector.js`，不把檔案複製進專案。網址以終端機印出的為準，`4321` 只是範例。
- **A（優先）不改專案**：經使用者同意，在本機 app 的瀏覽器 Console 貼上三行程式載入 script，重新整理就移除。
- **B Next.js App Router**：`NODE_ENV === 'development'` 加上 `.env.development.local` 的 `NEXT_PUBLIC_UI_INSPECTOR_URL` 兩道條件，才在 `app/layout.tsx` 用 `next/script` 載入。
- **C Vite**：`import.meta.env.DEV` 加上 `VITE_UI_INSPECTOR_URL` 兩道條件，在 client 入口檔動態加 script；正式 build 會被移除。
- CSP 擋住或 https 混合內容時停手，不放寬安全設定。
- 結束時刪掉新增的程式與設定，跑正式 build，在 `.next/` 或 `dist/` 搜尋 `inspector.js`、`UI_INSPECTOR`，回報實際筆數（應為 0）。不要放進 `public/` 或任何會部署的資料夾。

[Operator runbook](operator-runbook.md) · [Usage and limitations](usage.md) · [回到 skill 規則 / Skill instructions](../SKILL.md)
