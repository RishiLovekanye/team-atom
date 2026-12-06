# TEAM ATOM — Chaos Theory & the Chaos Lab

Static site (no build step). Open `index.html` through any web server, or deploy as-is.

## Structure
```
index.html                     the whole site: hero, Chaos Theory, team, Chaos Lab (simulator + Notes)
assets/video/hero-1080.mp4     hero film, desktop / tablet   (H.264 High, ~0.9 MB, faststart)
assets/video/hero-720.mp4      hero film, phones / data-saver (H.264 Main, ~0.4 MB, faststart)
assets/img/                    logo wordmark + ring mark, favicons, OG image, reduced-motion poster
assets/js/vineet-record.js     Notes section: "Experimental Observations — Vineet’s Double Pendulum Trials"
assets/css/vineet-record.css   styles for that section (scoped to `#lab .vr`)
vercel.json  site.webmanifest  hosting config / PWA metadata
```

## Run locally
```
python3 -m http.server 8080      # then open http://localhost:8080
```
(Opening `index.html` directly with `file://` also works in most browsers, but video seeking is more reliable over http.)

## Deploy
**Vercel:** import the GitHub repo → Framework preset **Other**, no build command, no output directory → Deploy.
**GitHub Pages:** Settings → Pages → Deploy from branch `main` / root. All paths are relative, so project sub-paths work.

## Hero video
The page picks `hero-720.mp4` on screens ≤ 900 px, Save-Data or 2G connections, otherwise `hero-1080.mp4`.
It is muted + `playsinline` so it autoplays on iOS/Android; if a browser still blocks autoplay, a “Play intro” button appears.
Visitors with *reduced motion* see the still poster instead (`assets/img/poster-final.jpg`).
To replace the film, re-encode with:
```
ffmpeg -i new.mp4 -an -vf scale=1920:1080 -c:v libx264 -profile:v high -crf 22 -g 30 -movflags +faststart assets/video/hero-1080.mp4
ffmpeg -i new.mp4 -an -vf scale=1280:720  -c:v libx264 -profile:v main -crf 24 -g 30 -movflags +faststart assets/video/hero-720.mp4
```

## Experimental record (Notes → top of page)
All values live in `assets/js/vineet-record.js` as the exact strings transcribed from Vineet’s sheets (`TeamAtomVineetRecord.data`).
Charts plot only those recorded points; nothing is interpolated or fitted. The simulator, RK4 integrator and time step are untouched.
Status: **unverified simulator record — verification by Rajat pending.**
