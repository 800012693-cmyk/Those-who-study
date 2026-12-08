Audit round 2 fixes for Midnight Shift.

  - Ctrl/Cmd/Alt + 1-6 no longer fire game actions (Ctrl+6 used to end the run).
  - Turning away a doppelganger pays an $8 county handling fee, so the honest
    strategy funds nights 4-5 instead of forcing bounty farming.
  - Night 4 quota 115, night 5 quota 135 (endless starts at 160).
  - Only legible face tells remain: hair colour, glasses, hat, face width,
    hairstyle. Eye colour and stubble were invisible at ID-photo size.
  - Asking the same customer twice gives the same answers.
  - Frame-time clamp raised to 0.1s so a slow machine cannot stretch a night.

Touch this folder to re-run .github/workflows/midnight3.yml.
