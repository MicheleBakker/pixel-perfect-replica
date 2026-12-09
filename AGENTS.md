<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Site architecture
- Pre-optimize the salon UI dependencies together and reject outdated optimizer requests; mixed dependency graph versions can load separate React instances and crash hook-based Radix controls.
- Keep the requested scrolling salon website at the index route with anchor navigation; this preserves the single-page browsing experience.
- Store salon contacts and hours in `src/lib/salon.ts` and treatment content in `src/lib/treatments.ts`; this makes edits centralized and prevents fabricated fallback details.
- Keep the profile photo in `public/michele-profiel.jpeg` and reference its root-relative path; Cloudflare Pages cannot serve Lovable's internal asset URLs.
- Keep priced treatment offerings separate from gallery items and store amounts as integer cents; price updates must not alter gallery content or introduce rounding errors.
- Share the pure booking URL helper between every appointment control and tests, and the WhatsApp URL helper between contact links and tests; missing configuration must open an honest unavailable notice, never a fake destination.
- Temporarily hide the fixed appointment control when it intersects prices, contact details or interactive controls; important content must remain readable and clickable while scrolling.
- Disable Nitro for external static builds and prerender with TanStack's fetch-compatible server entry into `.output/public`, then export only that directory into `dist`; Nitro's listening Node entry cannot satisfy the prerender shim, while sandbox builds must retain Lovable's managed Nitro output.
- Build structured data in `src/lib/seo.ts` from the salon and treatment modules only, and keep the link-preview image as a fixed-path 1200x630 file in `public/`; search engines must never see details the page does not show, and hashed asset URLs break shared previews.
- Write `404.html` in the static export; without it Cloudflare Pages serves the homepage with status 200 for every unknown address.
