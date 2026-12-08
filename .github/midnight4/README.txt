Audit round 3 fix for Midnight Shift.

  A record mutation could pick the same first name as the licence, and a
  spoken-name mutation could pick the customer's real full name, leaving an
  impostor with no visible tell (~0.12% of spawns). Both pools now exclude
  the real value, so every impostor can be caught by checking the licence
  against the record or against what they say.

Touch this folder to re-run .github/workflows/midnight4.yml.
