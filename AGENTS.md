- Keep PopeSphere client-first: feed, engagement, drafts, profiles, and offline queue persist through the local repository so Cloud can replace it later without reshaping the UI.
- Register the generated app-shell service worker only in published production; previews and development always unregister it to prevent stale builds.
<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
