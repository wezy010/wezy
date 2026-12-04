# „Seven Days“ – Kurzvideo (1080×1920, 43 s, 112 BPM)

`seven-days.mp4`: sieben Figuren in einem dunklen Kirchenschiff, jede ein Wochentag
(Montag bis Sonntag). Pro Takt ein Schnitt und eine Textzeile; am Ende pustet Sonntag
die Kerze aus, alle stehen zusammen – und Montag kommt wieder.

Musik ist selbst erzeugt (`quelle/song.py`, 112 BPM, d-Moll). Jeder Schnitt liegt auf
einem Taktanfang, daher passt auch ein anderer Song mit ~112 BPM.

## Neu rendern
- `quelle/index.html` + `quelle/scene2.js` (three.js 0.170, Fonts Lora + Space Mono via @fontsource)
- `quelle/shot.js` rendert jedes Frame per Playwright, danach ffmpeg.

---

# „RISE“ – Kampf-/Motivationsvideo (1080×1920, 34 s, 128 BPM)

`rise.mp4`: Eine Figur mit leuchtend oranger Krawatte und Stirnband kämpft gegen ihre
Schatten – DOUBT, FEAR, EXCUSES, PAIN – geht zu Boden, steht wieder auf und besiegt am
Ende ihr eigenes Spiegelbild. Schnitte auf jeden Beat bzw. alle 2 Beats, Treffer mit
Lichtblitz, Kamerawackler und Partikeln. Eigener Track (`quelle/rise/fight.py`).

Quelle: `quelle/rise/index.html` + `fight.js` (Choreografie in Beats), Rendern mit `shot.js`.
