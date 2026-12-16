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

## Application architecture
- Keep member and HR data behind authenticated server functions; route guards are only navigation aids and never replace server-side role and account-approval checks.
- Use the single `src/data/transit-lines.ts` network dataset on every public page so line counts, timetables, and routes stay consistent.
- Bus stop positions and line paths for the network map live in `src/data/network-map.json`, converted from the company's Google My Maps; regenerate from it rather than editing by hand.
- Super admin actions (role and account-status changes) live in `src/lib/super-admin.functions.ts`, verify the `super_admin` role server-side before using the admin client, and refuse removing one's own super_admin role so the app never loses its last controller.
- Access to HR data and actions is checked with `public.has_permission(user, key)` (RLS and server functions); permissions are granted to roles in `role_permissions`, built-in roles map to `app_role` by key, custom roles are assigned in `user_custom_roles`, and `super_admin` always passes — so super admins can change who does what without code changes.
- Official leave and work certificates use the uploaded PDF templates and Arabic font through `src/lib/document-assets.server.ts`; administrative certificate fields stay on their individual request, and generation is available only for approved requests to their owner or a reviewer with `requests.review`.
- Role, permission and member-approval helper functions only answer for the signed-in caller; applicant CVs are returned by an authenticated server function after a fresh permission check, never through reusable signed URLs.
