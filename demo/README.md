# Ciro demo pipeline

The demo has two layers: a silent recording of the real site and a separate
voiceover. Both use the same seven-scene timeline in
`scripts/demo-timeline.mjs`, so the scene boundaries line up in the edit.

The recording scripts are kept locally and are **not committed**. The final
video is the deliverable. If the timeline or recorder is needed again, restore
it from the local working copy.

## 1. Voiceover

```bash
node scripts/generate-demo-audio.mjs
```

This writes `demo/voiceover/`:

- `scene-01.txt` through `scene-07.txt`, one scene per file.
- `all.txt` and `all.ssml`.
- `cues.json`, with the target scene starts and lengths.
- `README.md`, with the ElevenLabs instructions.

Generate each scene separately with the same voice and settings. Export WAV
44.1 kHz or MP3 320 kbps. Send the seven files back. The target is 2m 50s, but
the real clip lengths win; the edit trims the video holds to the audio.

## 2. Silent video

```bash
node scripts/record-demo-video.mjs
```

This records the production build, not a mockup. By default it uses the live
site at `https://ciro-a9s.pages.dev`; set `CIRO_DEMO_URL` to a local production
build when the edge is slow. The API and chain stay live either way:

- 1440x810, 30 fps, no audio.
- The demo payee in `.demo-payee-key*` is already registered as **Elena Rossi**.
- The payer is the deployer in `.deploy-key`, or the key named by
  `CIRO_DEMO_PAYER_KEY_FILE` / `CIRO_DEMO_PAYER_KEY`. It needs at least
  **0.2 tUSD8** (one faucet claim) and gas for the payment.
- The payee shows the taken-name refusal with suggestions, re-registers
  **Elena Rossi**, creates a **0.2 tUSD8** invoice, switches to the payer, types
  the close name **Elena Rossa** and shows no pay button, then types the exact
  name, pays, and opens the verified receipt.
- The final scene shows the public developers page. The Control Room stats and
  the public name directory are no longer linked from the public site; the
  recorded video keeps the historical frames.

Outputs:

- `demo/ciro-demo-silent.webm`
- `demo/ciro-demo-silent.mp4`
- `demo/video-cues.json` (scene starts relative to the recording)

The media and cue file are gitignored. The first 4.4 seconds are page load; the
timeline starts at the landing scene. If Chromium fails with
`libnspr4.so: cannot open shared object file` on WSL, install the Playwright
system dependencies once with `sudo npx playwright install-deps chromium`, or
point `LD_LIBRARY_PATH` at an extracted copy of the NSS/NSPR libraries.

## 3. Edit after the audio arrives

1. Trim the silent recording to the first scene start in `video-cues.json`.
2. Put the scene audio in timeline order.
3. For each scene, trim or hold the matching video segment to the real audio
   clip length. Keep the close-name and receipt holds long enough to read.
4. Add a short gap between scenes, level the voice to broadcast loudness, and
   mux H.264 video with AAC audio.
5. Output `demo/ciro-demo-final.mp4`.

The final file stays local for the DoraHacks upload unless it is small enough to
host beside the landing media.


## v1 feature supplement

`demo/ciro-v1-supplement-final.mp4` is a 23-second silent clip with captions. It
shows the in-app faucet (`0.2 tUSD8 + gas`), Docs copy buttons, receipt CSV, and
the disconnect that survives a reload. The hosted copy is
`web/public/media/ciro-v1-supplement.mp4`, served at
<https://ciro-a9s.pages.dev/media/ciro-v1-supplement.mp4>.

The recorder lives in `.ciro-record/` and is not committed. It uses a fresh
testnet key, claims once, and the key is swept back to the treasury after the
recording.
