# Yashasvi — Birthday Special (Netflix-Inspired)

A pure frontend birthday website modeled after Netflix:
1. **Opening "Y" Intro + Loading Sign** — Animated red `"Y"` ribbon logo with a Netflix-style loading spinner.
2. **"Who's Watching?" Profile Gate** — Single profile named **Yashasvi**.
3. **Instant Intro Video** — Clicking **Yashasvi** immediately plays `assets/videos/intro.mp4` with sound.
4. **Memories** — Scrollable video reel cards (like Netflix movies) that open in a cinema modal.
5. **Moments** — Poster-style photo gallery cards with a lightbox viewer.
6. **Message** — Final birthday letter section at the bottom.

## Adding More Videos, Photos & Your Final Message

Edit `data/content.js`:
- **Memories (Videos)**: Put `.mp4` files in `assets/videos/` and set `videoSrc: "assets/videos/your-video.mp4"` and `placeholder: false`.
- **Moments (Photos)**: Put image files in `assets/photos/` and set `photoSrc: "assets/photos/your-photo.jpg"` and `placeholder: false`.
- **Birthday Message**: Update `letter.paragraphs`, `letter.signature`, and `letter.dateLabel`.

## Preview Locally

Run a static server from this folder:
```bash
python -m http.server 8080
```
Then open `http://localhost:8080`.
