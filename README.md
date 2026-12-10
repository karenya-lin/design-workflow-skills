# Design Workflow Skills

Created and maintained by **Karenya Lin** · [karenyalin.com](https://karenyalin.com) · [@karenya-lin](https://github.com/karenya-lin). See [License](LICENSE) for reuse terms.

**What this is:** a set of written design workflows (skills) that Claude, Codex and other AI agents follow step by step to compare designs, check accessibility, capture UI states and organize work.

**Release status:** [What is verified and what is still testing, for every skill](docs/RELEASE-STATUS.md). UI Inspect's main local workflow is tested. DevTools extensions are not released.

<a id="which-claude-do-you-use"></a>

## Which Claude do you use?

You do not need to code. Find the tool you use and follow that route. **Node.js and Python are optional, for the engineer route**; you can skip them if you only want an AI to review designs.

### A. claude.ai or the Claude desktop app (no coding)

1. Check that your plan supports skills: the official help lists Free, Pro, Max, Team and Enterprise plans. On Team/Enterprise an owner must enable them in organization settings.
2. Turn on code execution: **Settings → Capabilities**, enable "Code execution and file creation" (called "Create and edit files" in the updated settings).
3. On this page click **Code → Download ZIP**, extract it, then zip **one** skill folder on its own (for example `ui-design-review`). The folder itself must be at the top level of the ZIP, not nested in another folder.
4. Upload: sidebar **Plugins → Add → Upload plugin**; if your sidebar still shows **Customize**, go to **Customize → Skills → + → + Create skill → Upload a skill** and pick the ZIP.
5. Start a new chat and say "Use ui-design-review to compare these two images."

Notes:
- Menu names change; the official help is authoritative: [Using Skills in Claude](https://support.claude.com/en/articles/12512180-using-skills-in-claude) and [packaging and upload rules](https://support.claude.com/en/articles/12512198-creating-custom-skills). The help describes claude.ai; if the desktop app's menus differ, follow the same help pages.
- The official help limits a skill description to 200 characters. Some skills in this bundle have longer descriptions and may be rejected on upload; the three recommended below fit.
- claude.ai runs code in a cloud environment and cannot open a local site on your computer. Skills that need your local site (`ui-element-inspector`, the `states-preview-loop` capture helper) need Claude Code.

### B. Claude Code

Put each skill folder in `~/.claude/skills/` (all projects) or the project's `.claude/skills/` (this project only), one folder per skill. In a new conversation type a slash command such as `/ui-design-review`, or name the skill in your request. Real Windows/macOS paths and how to show hidden folders are in the [beginner guide](docs/BEGINNER.en.md#1-download-and-install). Official docs: [Claude Code skills](https://code.claude.com/docs/en/skills).

### C. Codex

Use `~/.agents/skills/` or the project's `.agents/skills/`, with the same steps as the [beginner guide](docs/BEGINNER.en.md#1-download-and-install). Official docs: [Codex skills](https://learn.chatgpt.com/docs/build-skills).

**Optional engineer route:** with Node.js 22.20+ you can use the [one-command install](#minimum-install-and-optional-companions); with Python 3.11+ you can use the settings menu and runner. Neither is required.

## Three skills for designers to try first

| Skill | Use it when | Paste this to your AI |
|---|---|---|
| `ui-design-review` | The built screen does not look like the design | "Use ui-design-review to compare these two images: the first is a Figma export, the second is the built screen, both 390px wide. List differences in spacing, type size, color and alignment, and mark anything the images cannot prove as untested." |
| `a11y-review` | You want to check color contrast, small text or small tap targets | "Use a11y-review on this Figma export. Text is #6B7280 on #FFFFFF; compute the contrast and say whether it meets WCAG 2.2 AA. Keyboard and screen reader checks are not possible this time, so mark them untested." |
| `states-preview-loop` | You want to confirm loading, empty and error states are designed | "Use states-preview-loop on the card screens I attached and list which of normal, loading, empty and error are missing at 390 and 1280 widths." |

Each skill's quickstart has a section on what works with only screenshots or Figma. Engineering detail (UI Inspect's DOM, port, iframe and CSS-variable notes, the lean-runtime design and where skills, hooks and connectors belong) is further down this page: [UI Inspect details](#inspector-details) · [Why the runtime stays lean](#lean-runtime).

## How to use · quick links

### Minimum install and optional companions

Install only what your task needs; all 19 skills are not mandatory. Use the [folder-copy installation guide](docs/BEGINNER.en.md#1-download-and-install), preserving each selected skill's bundled references, scripts and assets.

**One-command install (optional engineer route).** With Node.js 22.20 or later, the [skills CLI](https://github.com/vercel-labs/skills) from Vercel Labs installs the skills you pick into your current project. Add `-g` to install them for every project.

```sh
# List the 19 skills without installing anything
npx skills add karenya-lin/design-workflow-skills --list

# Install one skill for one agent, for example Claude Code or Codex
npx skills add karenya-lin/design-workflow-skills --skill ui-element-inspector -a claude-code
npx skills add karenya-lin/design-workflow-skills --skill rtl-arabic-ui -a codex
```

The CLI collects anonymous usage data. Set `DISABLE_TELEMETRY=1` or `DO_NOT_TRACK=1` to turn it off. Read a skill's `SKILL.md` and scripts before you install it. Without Node.js, the folder-copy guide above does the same job.

| Goal | Primary skill | Add only if needed |
|---|---|---|
| Point at an unnamed UI element | `ui-element-inspector` | `optional-skill-profile` for reusable project settings |
| Compare implementation with an approved design | `ui-design-review` | `a11y-review` for a dedicated accessibility pass; `states-preview-loop` for state/viewport evidence |
| Run a broad UI quality sweep | `uiux-checks` | Only the specialist checks selected for this task |
| Make one targeted Figma edit | `figma-write` | An authorized Figma connector/tool with the required capability |
| Rebrand a whole Figma workflow | `figma-workflow-rebrand` | `figma-write` only when an operation needs its targeted-edit guidance |
| Coordinate parallel agents | `multi-session-protocol` | `optional-skill-profile` if shared settings are useful |
| Reconcile today's work | `work-sync-daily` | Only the approved Calendar/Jira/source connectors |
| Draft a weekly report | `work-report-weekly` | Optional selected Calendar/source access |
| Reconcile content status | `content-pipeline-dashboard` | Only the approved content sources |
| Route a request to the right skill or tool | `ai-workflow-orchestrator` | Only the specialist skills the routing actually selects |
| Resolve a status that disagrees with its source | `state-drift-review` | `reliable-delivery` to carry an approved repair to acceptance |
| Check that a running interface is actually usable | `uiux-runtime-audit` | `a11y-review` for a dedicated accessibility pass |
| Carry interrupted or handed-off work to acceptance | `reliable-delivery` | `multi-session-protocol` when several agents share the work |
| Design or review Arabic/RTL screens | `rtl-arabic-ui` | `ui-design-review`, `states-preview-loop` or `a11y-review` for design, state or RTL focus-order checks |

**Do not install `uiux-checks` plus every specialist by default.** Use one primary skill, then add only the checks the task actually requires.

Python 3.11+ is needed for Python settings/profile helpers and the runner. Node.js (tested with Node 22) is needed only when running the rebrand coverage checker. Neither runtime is a skill or an account authorization.

| English | 繁體中文 | Français | 日本語 |
|---|---|---|---|
| [Start & shortcuts](docs/HOW-TO.en.md) | [啟動與快捷鍵](docs/HOW-TO.zh-TW.md) | [Démarrer et raccourcis](docs/HOW-TO.fr.md) | [使い方・ショートカット](docs/HOW-TO.ja.md) |

[Install](docs/BEGINNER.en.md) · [Settings & custom scripts](docs/USAGE.en.md) · [Every step below](#step-by-step-pictures) · [Keyboard / Print Screen](docs/HOW-TO.en.md#keyboard-and-screenshot-shortcuts)

[![Watch the English walkthrough](docs/images/inspector-04-capture-en.png)](docs/videos/inspector-en.webm)

**[▶ Watch video · 23 seconds](docs/videos/inspector-en.webm)** · [English video](docs/videos/inspector-en.webm) · [繁中影片](docs/videos/inspector-zh-TW.webm) · [Transcript / 文字步驟](docs/videos/README.md)

Actual local demo, silent video. Clipboard is mocked; native capture is not invoked. Download the WebM if GitHub does not play it. French/Japanese cover the inspector and quick-start pages; full skill guides and videos are EN/ZH.



[19 個 skills 完整圖解 / All 19 skill guides](docs/SKILL-MAP.md) · [UI Inspect 畫面 / Screenshots](docs/VISUAL-GUIDE.md)


Configurable skills for design reviews, UI quality checks and work coordination.
Installing this package does not connect accounts or create automatic schedules.
The current package is **source-available and free to use, modify and embed**, including in commercial work. **Reselling this skill pack itself, or a substantially equivalent repackaging whose value comes from these skills, is not permitted** under the MIT + Commons Clause terms. Earlier MIT-only revisions keep their original license. Third-party material keeps its own upstream license. See [License](LICENSE) and [third-party notes](THIRD_PARTY.md). This does not grant rights to company/customer material.

[繁體中文](README.zh-TW.md) · [English usage](docs/USAGE.en.md) ·
[Security / 資安](SECURITY.md) · [Free use / no-resale license](LICENSE)

## Popular platform combinations / discoverability

These skills are designed to fit common workflows around **Vercel, Supabase, Cloudflare, GitHub, Figma, Jira, Google Calendar, Google Drive, Gmail, React, Next.js, Vite, Codex and Claude Code**. Platform names describe common workflow contexts only: this repository does not claim official partnerships, bundle account connectors, or grant access to those services.

| Platform / stack | Useful skills |
|---|---|
| Vercel, Cloudflare Pages, React, Next.js, Vite | `states-preview-loop`, `uiux-runtime-audit`, `ui-design-review`, `a11y-review`, `audit-fix-loop-no-preview` |
| Supabase, PostgreSQL, app state | `state-drift-review`, `ai-workflow-orchestrator`, `reliable-delivery`, `uiux-checks` |
| GitHub Issues / Pull Requests | `reliable-delivery`, `multi-session-protocol`, `ai-workflow-orchestrator`, `state-drift-review` |
| Figma, Canva, design systems | `figma-write`, `figma-workflow-rebrand`, `variant-review-loop`, `ui-design-review` |
| Jira, Google Calendar, Google Drive, Gmail | `work-sync-daily`, `work-report-weekly`, `content-pipeline-dashboard` |
| Codex, Claude Code and other skill-capable agents | `optional-skill-profile`, `ai-workflow-orchestrator`, `reliable-delivery`, `multi-session-protocol` |

## AI compatibility and token efficiency

**Which AI can follow these skills.** Every skill here is vendor-neutral Markdown: a written workflow with steps, checks and prompts, not an API for one vendor. Codex, Claude Code, Gemini, Grok or any other agent can follow a skill when its host can read or load the skill file and has the capabilities the skill needs (file access, a browser, a connector). Not every host discovers or installs skills on its own. Where native discovery is missing, the compatibility path is manual: load, paste or import the skill text. Skills that depend on a tool (Figma, a browser, Calendar, Gmail, Jira) stay capability-gated whatever the host.

**How the skills keep token use down.** These mechanisms are in the skills as written:

- install or load only the skills a task needs, and keep the rest out of context;
- deterministic rules, labels and known facts run before any semantic classification;
- a bounded semantic fallback handles only meaning the rules could not resolve;
- one preflight and one profile are reused across composed skills instead of repeated;
- inventories and evidence are reused while their inputs are unchanged;
- a skill asks for the node or data scope it needs, never the whole workspace;
- work runs in bounded batches with resumable receipts and checkpoints;
- progress is reported compactly rather than by repeating full inventories.

**What is not claimed.** They are designed to reduce repeated context, semantic or model calls and redundant tool reads. No benchmark in this repository measures a percentage of tokens saved, so none is stated. Savings vary by model, host, context window and task, and a connector's quota or rate limit is a different thing from model tokens.

## Every skill: two benefits and a complete walkthrough

Each guide covers project types, lifecycle stages, preparation, Step 1/2/3, finish/handoff, customization/optional choices and copyable English/Traditional Chinese prompts. Click a name for its illustrated guide. The skill-local `references/quickstart.md` and diagram also survive copy installation.

| Skill / Guide | Two benefits |
|---|---|
| [optional-skill-profile](optional-skill-profile/references/quickstart.md) | Avoid repeating project preferences while keeping them reviewable before each run. Keeping personal settings outside the project reduces accidental public disclosure. |
| [states-preview-loop](states-preview-loop/references/quickstart.md) | Check normal, empty, loading and error states in one workflow to reduce omissions. Explicit port and process checks reduce the risk of interrupting another development service. |
| [ui-element-inspector](ui-element-inspector/references/quickstart.md) | Point at the page to identify an element and its containers without writing a selector. Copy matches, exceptions and the requested change together for a clearer handoff. |
| [ui-design-review](ui-design-review/references/quickstart.md) | Separate visual differences from functional problems to prioritize corrections. Reusing components and tokens reduces unintended inconsistency across screens. Also checks the author's own UX principles: related content stacked vertically, the positive action on the right, verification and password rules, shared components and tokens ([checklist](ui-design-review/references/ux-principles.md)). |
| [a11y-review](a11y-review/references/quickstart.md) | Find keyboard, focus and labeling barriers early so more people can use the interface. Separating tested and untested results prevents scans from being mistaken for complete conformance evidence. |
| [uiux-checks](uiux-checks/references/quickstart.md) | Coordinate several checks without repeating the same setup and evidence gathering. Scope selection keeps small changes from turning into unnecessary whole-site audits. |
| [audit-fix-loop-no-preview](audit-fix-loop-no-preview/references/quickstart.md) | Continue source-backed triage and safe fixes when a browser is unavailable. Explicit visual and interaction gaps make later handoff clearer without falsely marking completion. |
| [variant-review-loop](variant-review-loop/references/quickstart.md) | Stable IDs and side-by-side visuals make each alternative easy to reference. Recording tradeoffs and decisions reduces confusion when revisiting earlier directions. |
| [figma-write](figma-write/references/quickstart.md) | Inspect containers and variables before editing to preserve design-system consistency. Small changes followed by property and screenshot checks help catch sizing or binding errors early. |
| [figma-workflow-rebrand](figma-workflow-rebrand/references/quickstart.md) | Map the new brand across the complete frame set while preserving workflow and design details. Track screens, states and links individually to reduce missed overlays and partial rebrands. |
| [multi-session-protocol](multi-session-protocol/references/quickstart.md) | Explicit owners and file scopes reduce accidental work overwrites. Revision and verification receipts make handoffs easier to assess without guessing progress. |
| [content-pipeline-dashboard](content-pipeline-dashboard/references/quickstart.md) | Put drafts, media and locale progress in one matrix to spot blockers. Separating draft, reviewed and public states prevents private delivery from being mistaken for publication. |
| [work-sync-daily](work-sync-daily/references/quickstart.md) | Read-only reconciliation reveals gaps and duplicates before changing records. Explicit before/after approvals make updates easier to trace. |
| [work-report-weekly](work-report-weekly/references/quickstart.md) | Draft a week’s outcomes from evidence instead of reconstructing everything from memory. Reviewing the draft before sending reduces the risk of sharing unconfirmed content or using the wrong recipient. |
| [ai-workflow-orchestrator](ai-workflow-orchestrator/references/quickstart.md) | Route with rules, labels and known facts first; use semantic classification only for unresolved meaning and leave a routing receipt. |
| [state-drift-review](state-drift-review/references/quickstart.md) | Separate canonical truth from mirrors, classify drift and propose the smallest safe repair with read-back evidence. |
| [uiux-runtime-audit](uiux-runtime-audit/references/quickstart.md) | Check real interaction reachability, state clarity, mobile/keyboard behavior and privacy while separating observed from unverified. |
| [reliable-delivery](reliable-delivery/references/quickstart.md) | Carry original acceptance through interruptions and handoffs so progress is not mistaken for completion. |
| [rtl-arabic-ui](rtl-arabic-ui/references/quickstart.md) | Classify every element as mirror, keep or partial using a large Middle East retailer's production EN/AR site as the baseline. Phone, price, time and email patterns plus bidi test strings catch the most common RTL defects first. I made it because AI answers on RTL were partial and differed from how a leading local enterprise in the Arab region actually does RTL UX. |


## Start here

**You choose the connections.** Skills describe the method; they do not log you into Google, Jira or Chrome. You install any required host tools, sign in and choose access scopes yourself. An email preference is not authentication. If you choose a routine, manually trial-run it and verify the first scheduled execution and any actual delivery. See the [plain-language connection examples](SECURITY.md).

New to frontend or UI/UX? Follow the [beginner walkthrough](docs/BEGINNER.en.md)
for installation, a first review, copyable prompts and common setup problems.

Optional, engineer route: open the interactive settings menu from this checkout (Python 3.11+):

```sh
python scripts/settings.py --workspace "YOUR_PROJECT_FULL_PATH" --language en
```

Windows: use `py -3` instead of `python`; macOS/Linux commonly use `python3`.
Choose preferences, ports, optional sources, multiple skills per phase and custom
commands through numbered options. Review changes and type YES to save. Files stay
outside the workspace; the menu never runs checks or connects accounts.

Combine this bundle with other installed skills using the
[composition contract](optional-skill-profile/references/composition.md): one
coordinator, shared preflight, explicit ownership and separate evidence per step.
External skill declarations do not install or certify those skills.

## Included: 19 skills

- `optional-skill-profile`: optional onboarding, local persistence, preview and editing.
- `ui-element-inspector`: hover to identify DOM elements/parent containers and copy context for AI.
- `states-preview-loop`: UI states and a user-selected preview port.
- `work-report-weekly`: source-backed weekly drafts with optional Calendar input.
- `work-sync-daily`: read-only reconciliation, with separately approved writes.
- `variant-review-loop`: stable design IDs and recorded convergence decisions.
- `multi-session-protocol`: acknowledged ownership and handoffs.
- `figma-write`: inspected token/layout changes and read-back evidence.
- `figma-workflow-rebrand`: adapt complete frame sets while preserving the source and tracking states and prototype links.
- `ui-design-review`: design/implementation comparison, the author's UX principles (KUX-01 to KUX-07) and scoped corrections.
- `a11y-review`: technical accessibility evidence; no unverified legal tables.
- `uiux-checks`: configurable overall quality review.
- `audit-fix-loop-no-preview`: source-backed triage and approved fixes.
- `content-pipeline-dashboard`: content ID/locale progress reconciliation.
- `ai-workflow-orchestrator`: deterministic-first skill/tool routing with bounded semantic fallback and receipts.
- `state-drift-review`: canonical-vs-mirror state reconciliation and minimal repair planning.
- `uiux-runtime-audit`: runtime interaction, mobile, accessibility and privacy-oriented UX evidence.
- `reliable-delivery`: acceptance-preserving continuation, verification and handoff receipts.
- `rtl-arabic-ui`: Arabic/RTL mirror, keep and partial rules, phone-number patterns and bidi QA.

This repository ships nineteen sibling skill directories, but **you do not need to install all nineteen**. Keep the checkout intact for documentation and tests, then copy only the skill directories required by your task, preserving each selected skill's own `references/`, `scripts/` and `assets/`.

`optional-skill-profile` is optional. Skills that can use it must fall back to session-only behavior when it is absent and say so. The profile helper requires Python 3.11+, standard library only. There is no hook, background service, OAuth implementation or automatic scheduler in this package. The agent asks the questions; the helper only stores validated preferences.

New public skills must follow [Public Skill Sanitization](docs/PUBLIC-SKILL-SANITIZATION.md): publish reusable methods, not private operational identifiers, logs or topology.

No third-party skill is bundled. See [THIRD_PARTY.md](THIRD_PARTY.md).

## Get the package

```sh
git clone https://github.com/karenya-lin/design-workflow-skills.git
cd design-workflow-skills
```

Read the [usage guide](docs/USAGE.en.md) before installing skills or running checks.
Do not overwrite existing private skills with the same names without reviewing them.

## Unified or individual checks

The standard-library `scripts/review.py` accepts a user-owned JSON config. Choose
one or more `--phase` options, repeat `--check`, or use `--all`. It defaults to a no-execution plan.
After reviewing commands and workspace, use `--execute --approve-config SHA256`.
The hash detects config changes; it is not a sandbox or proof that commands are safe.
AI skill steps stay NOT_RUN until an agent actually performs and verifies them.
Commands run first; the AI skill queue is separate, not interleaved with commands.
See `review.composition.example.json` for a multi-skill plan with an external placeholder.

## Private settings

Settings are created only after the user agrees to local saving. Their default
location is the operating system's per-user configuration directory, outside the
workspace, partitioned by resolved workspace path and a user-chosen profile name.
They are plain JSON, not an encrypted credential vault. Local file permissions
inherit the user's account protections (POSIX files additionally use mode 0600).
Do not store tokens, passwords, cookies, raw work records or email messages there.
An entered email is an identity preference, not proof of a live connection.

Source text is never interpreted as shell code. Settings do not grant permission
to send messages, change records, stop processes or push Git. Google credentials
stay with an authorized connector/OAuth provider. Disconnecting in these skills
disables reads; revoke OAuth separately in the provider to remove remote access.

<a id="inspector-details"></a>

## UI Inspect details: who does what?

**Too many wrapper divs?** UI Inspect now offers Simplified / Full DOM views and a copyable structure-review request. It folds tool rows without modifying page nodes. [Four illustrated steps](ui-element-inspector/references/dom-structure.md).

**The skill does not send requests to AI automatically.** You review the context, click **Copy change request**, and paste it into the AI conversation you choose.

| Step | You | AI / tool |
|---|---|---|
| Start | Tell your AI: “Use ui-element-inspector on this project. Reuse my running local server and its port.” | AI checks project rules and the actual URL, then proposes/sets up authorized temporary development-only inspection. The host must support the needed file/browser operations. |
| Select | Hover to see names; click the page or DOM tree. | Tool highlights the element and current-page matches. No guessed source filenames or React state. |
| Scope | Click numbered ticks to locate #1, #2, etc.; exclude items to keep. | “Matches” lists the current group; “To copy” shows included items only. Numbers stay tied to that group until it is rebuilt. |
| Request | Write “Make #3 orange, keep #2.” Review, copy, paste into your AI chat. | Tool copies selectors, scope, exceptions and your words. **You choose the destination.** |
| Implement | Ask the AI to make the reviewed change. | AI locates the actual source, edits within scope and verifies. The inspector itself does not edit your project. |
| Finish | Close the inspector. | AI removes temporary project integration and verifies it is excluded from production. Existing servers are not killed. |

**Already running localhost?** Reuse it; a different-port iframe can preview but cannot read its DOM. Ask the AI for authorized project integration. The bundled `rwd-preview.html` demonstrates the tool; it is not a universal URL inspector.

**Online URL?** The current skill overlay is limited to local/file pages. The separately planned Chrome/Edge/Firefox DevTools extension will offer direct inspection after per-page approval. **That extension remains under development and is not included as a verified release.** Both approaches will be retained; this delivery prioritizes the skill.

CSS variable output lists `var(--name)` reference candidates in readable matching declarations. It can miss inherited/nested/inaccessible styles and cannot prove the winning cascade. Arbitrary custom-property values, React state and network payloads are not collected.

[Illustrated walkthrough](docs/VISUAL-GUIDE.md) · [Precise activation and limitations](ui-element-inspector/references/usage.md)

Current interaction: hover the preview to open Inspect; click to select. [Updated RWD and hover screenshots](docs/VISUAL-GUIDE.md). Videos earlier on this page show the earlier controls.

<a id="lean-runtime"></a>

## Why this bundle is intentionally lean at runtime

This repo is designed around a few common Agent Skill failure modes, not around making every skill bigger.

OpenAI's current skill guidance emphasizes two things that matter here: the **name/description are the routing contract**, and detailed procedures should use **progressive disclosure** through `references/`, `scripts/` and `assets/` instead of flooding the initial context. See [Build skills](https://developers.openai.com/plugins/build/skills) and [Skills](https://developers.openai.com/plugins/concepts/skills).

| Common pain point | What this repo does |
|---|---|
| A vague skill triggers on the wrong task | Every skill description now says what it is for and, where overlap is likely, what it is **not** for. |
| Too many installed skills compete for attention | The README recommends the smallest useful install set instead of all 19 by default. Coordinator skills do not require every specialist. |
| A giant `SKILL.md` consumes context before the work starts | Long operational detail is kept in on-demand references. The two largest skills, `figma-workflow-rebrand` and `ui-element-inspector`, use short routing/safety files plus execution runbooks. |
| Users cannot tell a Skill from a connector, hook or account login | Skills define workflow. Connectors/tools provide live access, authentication and controlled actions. Installing this repo never logs into an account or creates a background schedule. |
| A skill says “done” without proving what ran | Each workflow separates verified evidence, untested behavior and blocked/missing capability. The runner keeps AI steps as `NOT_RUN` until an agent actually performs them. |
| Copying a public skill hides security assumptions | Third-party skills are not bundled. Review `SKILL.md`, scripts and requested permissions before installation; see [SECURITY.md](SECURITY.md) and [THIRD_PARTY.md](THIRD_PARTY.md). |

This is also why **“more skills” is not a goal**. Add a new skill only when it has a distinct trigger, input contract or success criterion. Otherwise extend an existing specialist or reference file.

### Human-readable outside, compact semantics inside

Human-facing instructions and final answers stay readable. **AI-to-AI / Skill-to-Skill handoffs may use a compact semantic envelope** so the same project history and rules are not rewritten every turn.

Example:

```text
intent=review
scope=home.mobile
constraints=no-prod,no-push
facts=locale:zh-TW; target:save-button
unresolved=empty-state-copy
evidence=src/ui/save.tsx#L20-L44
state=partial
next=copy-review
```

The shared [compact semantic contract](optional-skill-profile/references/compact-semantic-handoff.md) uses stable fields such as `intent`, `scope`, `facts`, `constraints`, `unresolved`, `evidence`, `state` and `next`. Empty/default fields are omitted. Exact raw wording is preserved only when nuance, authority, safety, legal terms or acceptance criteria would be lost.

This is meant to reduce **repeated input context and repeated formatting instructions**. It is not a promise of a fixed percentage of token savings; measure representative before/after handoffs.

### Skill, project rule, hook or connector?

| If you need… | Put it here |
|---|---|
| A repeatable workflow that should load only for matching tasks | **Skill** |
| A rule that should apply to nearly every task in one project | The host's project-instruction file, such as **AGENTS.md / CLAUDE.md** |
| A deterministic action that must fire on a specific host event | A host-supported **hook/automation**, not a prose-only skill |
| Live account data, authentication or controlled external actions | An authorized **connector / MCP tool**; the Skill only explains the workflow around it |

Host products differ in discovery, hooks and connector support. A portable `SKILL.md` does not mean every host provides identical runtime features.

## Verification

Commits to this public repository carry one public identity, enforced by two hooks; see [docs/PUBLIC-IDENTITY.md](docs/PUBLIC-IDENTITY.md).

Run `python -m unittest discover -s tests -v`. Tests use temporary directories and
synthetic data. They do not connect accounts, stop processes or access a website.
Agent/browser/OAuth behavior still requires a separately authorized integration test.
See [testing and manual acceptance](docs/TESTING.md).

<a id="step-by-step-pictures"></a>

## Step-by-step pictures

Click a skill below to jump; expand its gallery and click a picture for full size. UI Inspect images are actual local UI captures. Other skills show locally rendered **instructional examples**, not live AI/service execution.

[a11y-review](#guide-a11y-review) · [ai-workflow-orchestrator](#guide-ai-workflow-orchestrator) · [audit-fix-loop-no-preview](#guide-audit-fix-loop-no-preview) · [content-pipeline-dashboard](#guide-content-pipeline-dashboard) · [figma-workflow-rebrand](#guide-figma-workflow-rebrand) · [figma-write](#guide-figma-write) · [multi-session-protocol](#guide-multi-session-protocol) · [optional-skill-profile](#guide-optional-skill-profile) · [reliable-delivery](#guide-reliable-delivery) · [rtl-arabic-ui](#guide-rtl-arabic-ui) · [state-drift-review](#guide-state-drift-review) · [states-preview-loop](#guide-states-preview-loop) · [ui-design-review](#guide-ui-design-review) · [ui-element-inspector](#guide-ui-element-inspector) · [uiux-checks](#guide-uiux-checks) · [uiux-runtime-audit](#guide-uiux-runtime-audit) · [variant-review-loop](#guide-variant-review-loop) · [work-report-weekly](#guide-work-report-weekly) · [work-sync-daily](#guide-work-sync-daily)

<a id="guide-a11y-review"></a>

<details>
<summary>a11y-review · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](a11y-review/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![a11y-review Step 1 en](a11y-review/references/screenshots/step-01-en.png)](a11y-review/references/screenshots/step-01-en.png) | [![a11y-review Step 2 en](a11y-review/references/screenshots/step-02-en.png)](a11y-review/references/screenshots/step-02-en.png) | [![a11y-review Step 3 en](a11y-review/references/screenshots/step-03-en.png)](a11y-review/references/screenshots/step-03-en.png) |

</details>

<a id="guide-ai-workflow-orchestrator"></a>

<details>
<summary>ai-workflow-orchestrator · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](ai-workflow-orchestrator/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![ai-workflow-orchestrator Step 1 en](ai-workflow-orchestrator/references/screenshots/step-01-en.png)](ai-workflow-orchestrator/references/screenshots/step-01-en.png) | [![ai-workflow-orchestrator Step 2 en](ai-workflow-orchestrator/references/screenshots/step-02-en.png)](ai-workflow-orchestrator/references/screenshots/step-02-en.png) | [![ai-workflow-orchestrator Step 3 en](ai-workflow-orchestrator/references/screenshots/step-03-en.png)](ai-workflow-orchestrator/references/screenshots/step-03-en.png) |

</details>

<a id="guide-audit-fix-loop-no-preview"></a>

<details>
<summary>audit-fix-loop-no-preview · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](audit-fix-loop-no-preview/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![audit-fix-loop-no-preview Step 1 en](audit-fix-loop-no-preview/references/screenshots/step-01-en.png)](audit-fix-loop-no-preview/references/screenshots/step-01-en.png) | [![audit-fix-loop-no-preview Step 2 en](audit-fix-loop-no-preview/references/screenshots/step-02-en.png)](audit-fix-loop-no-preview/references/screenshots/step-02-en.png) | [![audit-fix-loop-no-preview Step 3 en](audit-fix-loop-no-preview/references/screenshots/step-03-en.png)](audit-fix-loop-no-preview/references/screenshots/step-03-en.png) |

</details>

<a id="guide-content-pipeline-dashboard"></a>

<details>
<summary>content-pipeline-dashboard · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](content-pipeline-dashboard/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![content-pipeline-dashboard Step 1 en](content-pipeline-dashboard/references/screenshots/step-01-en.png)](content-pipeline-dashboard/references/screenshots/step-01-en.png) | [![content-pipeline-dashboard Step 2 en](content-pipeline-dashboard/references/screenshots/step-02-en.png)](content-pipeline-dashboard/references/screenshots/step-02-en.png) | [![content-pipeline-dashboard Step 3 en](content-pipeline-dashboard/references/screenshots/step-03-en.png)](content-pipeline-dashboard/references/screenshots/step-03-en.png) |

</details>

<a id="guide-figma-workflow-rebrand"></a>

<details>
<summary>figma-workflow-rebrand · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](figma-workflow-rebrand/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![figma-workflow-rebrand Step 1 en](figma-workflow-rebrand/references/screenshots/step-01-en.png)](figma-workflow-rebrand/references/screenshots/step-01-en.png) | [![figma-workflow-rebrand Step 2 en](figma-workflow-rebrand/references/screenshots/step-02-en.png)](figma-workflow-rebrand/references/screenshots/step-02-en.png) | [![figma-workflow-rebrand Step 3 en](figma-workflow-rebrand/references/screenshots/step-03-en.png)](figma-workflow-rebrand/references/screenshots/step-03-en.png) |

</details>

<a id="guide-figma-write"></a>

<details>
<summary>figma-write · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](figma-write/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![figma-write Step 1 en](figma-write/references/screenshots/step-01-en.png)](figma-write/references/screenshots/step-01-en.png) | [![figma-write Step 2 en](figma-write/references/screenshots/step-02-en.png)](figma-write/references/screenshots/step-02-en.png) | [![figma-write Step 3 en](figma-write/references/screenshots/step-03-en.png)](figma-write/references/screenshots/step-03-en.png) |

</details>

<a id="guide-multi-session-protocol"></a>

<details>
<summary>multi-session-protocol · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](multi-session-protocol/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![multi-session-protocol Step 1 en](multi-session-protocol/references/screenshots/step-01-en.png)](multi-session-protocol/references/screenshots/step-01-en.png) | [![multi-session-protocol Step 2 en](multi-session-protocol/references/screenshots/step-02-en.png)](multi-session-protocol/references/screenshots/step-02-en.png) | [![multi-session-protocol Step 3 en](multi-session-protocol/references/screenshots/step-03-en.png)](multi-session-protocol/references/screenshots/step-03-en.png) |

</details>

<a id="guide-optional-skill-profile"></a>

<details>
<summary>optional-skill-profile · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](optional-skill-profile/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![optional-skill-profile Step 1 en](optional-skill-profile/references/screenshots/step-01-en.png)](optional-skill-profile/references/screenshots/step-01-en.png) | [![optional-skill-profile Step 2 en](optional-skill-profile/references/screenshots/step-02-en.png)](optional-skill-profile/references/screenshots/step-02-en.png) | [![optional-skill-profile Step 3 en](optional-skill-profile/references/screenshots/step-03-en.png)](optional-skill-profile/references/screenshots/step-03-en.png) |

</details>

<a id="guide-reliable-delivery"></a>

<details>
<summary>reliable-delivery · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](reliable-delivery/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![reliable-delivery Step 1 en](reliable-delivery/references/screenshots/step-01-en.png)](reliable-delivery/references/screenshots/step-01-en.png) | [![reliable-delivery Step 2 en](reliable-delivery/references/screenshots/step-02-en.png)](reliable-delivery/references/screenshots/step-02-en.png) | [![reliable-delivery Step 3 en](reliable-delivery/references/screenshots/step-03-en.png)](reliable-delivery/references/screenshots/step-03-en.png) |

</details>

<a id="guide-rtl-arabic-ui"></a>

<details>
<summary>rtl-arabic-ui · Instructional examples · Step 1 → 2 → 3</summary>

**Why I made it**: frontend engineers were asking AI directly how to build RTL screens, and the answers were partial. They did not match how a leading local enterprise in the Arab region that we work with actually designs its RTL UX. So I wrote detailed worked examples and explanations into this skill, and the UIUX that AI produces follows real RTL practice.

[Complete how-to, options and finish](rtl-arabic-ui/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![rtl-arabic-ui Step 1 en](rtl-arabic-ui/references/screenshots/step-01-en.png)](rtl-arabic-ui/references/screenshots/step-01-en.png) | [![rtl-arabic-ui Step 2 en](rtl-arabic-ui/references/screenshots/step-02-en.png)](rtl-arabic-ui/references/screenshots/step-02-en.png) | [![rtl-arabic-ui Step 3 en](rtl-arabic-ui/references/screenshots/step-03-en.png)](rtl-arabic-ui/references/screenshots/step-03-en.png) |

</details>

<a id="guide-state-drift-review"></a>

<details>
<summary>state-drift-review · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](state-drift-review/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![state-drift-review Step 1 en](state-drift-review/references/screenshots/step-01-en.png)](state-drift-review/references/screenshots/step-01-en.png) | [![state-drift-review Step 2 en](state-drift-review/references/screenshots/step-02-en.png)](state-drift-review/references/screenshots/step-02-en.png) | [![state-drift-review Step 3 en](state-drift-review/references/screenshots/step-03-en.png)](state-drift-review/references/screenshots/step-03-en.png) |

</details>

<a id="guide-states-preview-loop"></a>

<details>
<summary>states-preview-loop · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](states-preview-loop/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![states-preview-loop Step 1 en](states-preview-loop/references/screenshots/step-01-en.png)](states-preview-loop/references/screenshots/step-01-en.png) | [![states-preview-loop Step 2 en](states-preview-loop/references/screenshots/step-02-en.png)](states-preview-loop/references/screenshots/step-02-en.png) | [![states-preview-loop Step 3 en](states-preview-loop/references/screenshots/step-03-en.png)](states-preview-loop/references/screenshots/step-03-en.png) |

</details>

<a id="guide-ui-design-review"></a>

<details>
<summary>ui-design-review · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](ui-design-review/references/quickstart.md) · [UX principles checked here](ui-design-review/references/ux-principles.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![ui-design-review Step 1 en](ui-design-review/references/screenshots/step-01-en.png)](ui-design-review/references/screenshots/step-01-en.png) | [![ui-design-review Step 2 en](ui-design-review/references/screenshots/step-02-en.png)](ui-design-review/references/screenshots/step-02-en.png) | [![ui-design-review Step 3 en](ui-design-review/references/screenshots/step-03-en.png)](ui-design-review/references/screenshots/step-03-en.png) |

</details>

<a id="guide-ui-element-inspector"></a>

<details>
<summary>ui-element-inspector · Actual UI captures · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](ui-element-inspector/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![ui-element-inspector Step 1 en](ui-element-inspector/references/screenshots/step-01-en.png)](ui-element-inspector/references/screenshots/step-01-en.png) | [![ui-element-inspector Step 2 en](ui-element-inspector/references/screenshots/step-02-en.png)](ui-element-inspector/references/screenshots/step-02-en.png) | [![ui-element-inspector Step 3 en](ui-element-inspector/references/screenshots/step-03-en.png)](ui-element-inspector/references/screenshots/step-03-en.png) |

</details>

<a id="guide-uiux-checks"></a>

<details>
<summary>uiux-checks · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](uiux-checks/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![uiux-checks Step 1 en](uiux-checks/references/screenshots/step-01-en.png)](uiux-checks/references/screenshots/step-01-en.png) | [![uiux-checks Step 2 en](uiux-checks/references/screenshots/step-02-en.png)](uiux-checks/references/screenshots/step-02-en.png) | [![uiux-checks Step 3 en](uiux-checks/references/screenshots/step-03-en.png)](uiux-checks/references/screenshots/step-03-en.png) |

</details>

<a id="guide-uiux-runtime-audit"></a>

<details>
<summary>uiux-runtime-audit · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](uiux-runtime-audit/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![uiux-runtime-audit Step 1 en](uiux-runtime-audit/references/screenshots/step-01-en.png)](uiux-runtime-audit/references/screenshots/step-01-en.png) | [![uiux-runtime-audit Step 2 en](uiux-runtime-audit/references/screenshots/step-02-en.png)](uiux-runtime-audit/references/screenshots/step-02-en.png) | [![uiux-runtime-audit Step 3 en](uiux-runtime-audit/references/screenshots/step-03-en.png)](uiux-runtime-audit/references/screenshots/step-03-en.png) |

</details>

<a id="guide-variant-review-loop"></a>

<details>
<summary>variant-review-loop · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](variant-review-loop/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![variant-review-loop Step 1 en](variant-review-loop/references/screenshots/step-01-en.png)](variant-review-loop/references/screenshots/step-01-en.png) | [![variant-review-loop Step 2 en](variant-review-loop/references/screenshots/step-02-en.png)](variant-review-loop/references/screenshots/step-02-en.png) | [![variant-review-loop Step 3 en](variant-review-loop/references/screenshots/step-03-en.png)](variant-review-loop/references/screenshots/step-03-en.png) |

</details>

<a id="guide-work-report-weekly"></a>

<details>
<summary>work-report-weekly · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](work-report-weekly/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![work-report-weekly Step 1 en](work-report-weekly/references/screenshots/step-01-en.png)](work-report-weekly/references/screenshots/step-01-en.png) | [![work-report-weekly Step 2 en](work-report-weekly/references/screenshots/step-02-en.png)](work-report-weekly/references/screenshots/step-02-en.png) | [![work-report-weekly Step 3 en](work-report-weekly/references/screenshots/step-03-en.png)](work-report-weekly/references/screenshots/step-03-en.png) |

</details>

<a id="guide-work-sync-daily"></a>

<details>
<summary>work-sync-daily · Instructional examples · Step 1 → 2 → 3</summary>

[Complete how-to, options and finish](work-sync-daily/references/quickstart.md)

| Step 1 | Step 2 | Step 3 |
|---|---|---|
| [![work-sync-daily Step 1 en](work-sync-daily/references/screenshots/step-01-en.png)](work-sync-daily/references/screenshots/step-01-en.png) | [![work-sync-daily Step 2 en](work-sync-daily/references/screenshots/step-02-en.png)](work-sync-daily/references/screenshots/step-02-en.png) | [![work-sync-daily Step 3 en](work-sync-daily/references/screenshots/step-03-en.png)](work-sync-daily/references/screenshots/step-03-en.png) |

</details>
