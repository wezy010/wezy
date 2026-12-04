# „Seven Days“ – Kurzvideo (1080×1920, 43 s, 112 BPM)

`seven-days.mp4`: sieben Figuren in einem dunklen Kirchenschiff, jede ein Wochentag
(Montag bis Sonntag). Pro Takt ein Schnitt und eine Textzeile; am Ende pustet Sonntag
die Kerze aus, alle stehen zusammen – und Montag kommt wieder.

Musik ist selbst erzeugt (`quelle/song.py`, 112 BPM, d-Moll). Jeder Schnitt liegt auf
einem Taktanfang, daher passt auch ein anderer Song mit ~112 BPM.

## Neu rendern
- `quelle/index.html` + `quelle/scene2.js` (three.js 0.170, Fonts Lora + Space Mono via @fontsource)
- `quelle/shot.js` rendert jedes Frame per Playwright, danach ffmpeg.
