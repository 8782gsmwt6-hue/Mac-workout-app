# 4.1.3 — Cross-exercise overload and muscle overlap

Builds on 4.1.2. Exact exercise history from all previous 155 sessions remains the basis of numeric load and rep recommendations. The coach now also considers each related movement based on shared primary and assisting muscles.

- Related history searches every earlier logged Project 155 day, including earlier exercises in today's selected workout; no future records or completed sets are fabricated.
- Every related exercise with history has its own latest result, date/day, shared muscles and a comparison of best-set repetitions with its previous result at comparable resistance where possible.
- A seven-day related-set total provides workload context, without equating different resistance types or calling the total a physiological fatigue score.
- Two or more explicitly logged near-failure sets (0–1 RIR) in related movements today or in the previous two calendar days trigger a readiness check if an increase would otherwise be recommended. The app shows the previous exact-exercise performance as the default and an optional progression if warm-up and form support it. This is a conservative coaching heuristic, not a validated fatigue measurement.
- Related history does not assign an incline press the same weight as a flat press, equate bodyweight with cable loads, or convert machine loads into dumbbell loads. If an exact exercise has no history, start with a comfortable exercise-specific baseline.
- Recommendations refresh as you log earlier exercises, without replacing actual input fields.
- The 16W and 155 histories, exercise selection, date recognition, adaptive training weeks, equipment list and nutrition settings are unchanged. 16W is not included in the new related-workload calculation.

## Update
Export your backup. Upload the ZIP contents to the same GitHub Pages repository path and replace matching files. Do not clear browser data. Refresh after deployment. Changed files: project155.js, styles.css, index.html, app.js, service-worker.js.

## Validation
JavaScript syntax, previous 4.1.2 regression tests, all seven weekday tests, and simulated cross-exercise tests passed, including shared muscle history, earlier same-day moves, future exclusion, specific loads, trend comparison, readiness checks and live target refresh without overwriting actual fields. Live iPhone/Firebase deployment not verified.
