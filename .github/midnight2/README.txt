Audit round 1 fixes for Midnight Shift.

  - Talking no longer gives a doppelganger away: only the "answer" tell
    changes what a customer says. The licence photo and the county record
    are now the tells you actually have to check.
  - The night (and a breach) pauses while the how-to-play overlay is open,
    and the 1-6 shortcuts ignore keys behind it.
  - Landscape phones: the action panel scrolls and the scene shrinks, so all
    six buttons are reachable; breach boards are placed in pixels inside the
    zone instead of percentages that could clip.
  - Negative takings render as -$34, best night only counts a cleared night.

Touch this folder to re-run .github/workflows/midnight2.yml.
