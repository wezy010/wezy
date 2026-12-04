# Wezy – „Sieben“ (Kurzvideo, 1080×1920, 41 s)

`wezy-sieben.mp4` – Hochkant-Video im Stil dunkler 3D-Kirchenschiff-Szenen:
sieben Figuren, jede will etwas (spielen, tanzen, singen, erzählen, raus, wandern),
keiner macht mit – bis eine fragt „wer ist dabei?“. Endkarte mit Wezy-Logo.

Musik ist selbst synthetisiert (`quelle/music.py`), keine fremden Audiospuren.

## Neu rendern
- `quelle/index.html` + `quelle/scene.js` (three.js 0.170, Fonts Lora/Unbounded/Space Mono via @fontsource)
- `quelle/shot.js` rendert per Playwright jedes Frame, danach mit ffmpeg zusammenfügen.
