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

# Android packaging
- Keep Capacitor packaging separate from hosted web releases: native builds use a static SPA shell, relative assets, and hash navigation only on native devices so public web URLs remain unchanged.
- Use root-relative asset URLs for hosted web builds and relative URLs only for Capacitor builds, so deep routes stay styled while APK assets resolve locally.
- Keep installed dependencies out of version control; package lockfiles must provide complete dependency installs so stale package files cannot block builds.
- Keep global D-pad focus movement in the root web shell and make Android Leanback launcher support optional so the same app works on TV and touch devices.
- Route app speech through a client-safe shared helper: native Capacitor TTS on Android and browser speech on web; defer loading the native plugin because SSR evaluates imports.
