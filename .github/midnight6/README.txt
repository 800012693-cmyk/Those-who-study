Audit round 5 fix for Midnight Shift.

  The help card was only a visual overlay: with it open, Tab still reached
  the game buttons and Enter served a customer behind the card. It is now a
  labelled modal dialog (role=dialog, aria-modal) that takes focus on open,
  traps Tab, closes on Escape, returns focus to the ? button, and both act()
  and doChore() no-op while it is open. It also names the last loss rule it
  left out: turning away a real customer counts as a complaint, and three
  complaints end the shift. Serving a doppelganger no longer logs that you
  took money the till never saw.

Touch this folder to re-run .github/workflows/midnight6.yml.
