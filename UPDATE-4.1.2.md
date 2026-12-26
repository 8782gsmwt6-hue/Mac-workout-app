# 4.1.2 — Project 155 adaptive overload

The 155 workout cards now show last logged performance, a recommendation with a reason, and exact targets for each prescribed set. Suggestions are placeholders only; they never count toward adherence or progress.

- Looks back across all prior Project 155 days for an exact exercise, including same-week sessions and Sunday home variants. Uses session dates when recorded and excludes the selected/current session and future logs.
- The latest regular session (rather than an easier deload) guides normal progression. In recovery weeks, use easier resistance.
- Progress one clean rep at a time across today's corresponding sets. Complete the prescribed set count before advancing. If sets are near failure, hold or reduce resistance. Missing RIR allows a cautious rep goal, but heavier trials are conditional on prior reserve.
- Uses your configured dumbbell list, not invented intermediate weights. For increments of 20% or more, build reps beyond the usual range before trying a heavier first set, with remaining sets at the previous resistance. Once successful, add heavier sets gradually.
- Cable and machine recommendations use the smallest available increment on the same setup; the app cannot know the equipment's increments. Record the actual load.
- Push-ups and pull-ups receive rep-based progression. For repeated exercises with different set counts, complete today's sets first.
- Does not rewrite historical logs, weights, dates, account data, workout exercises, nutrition targets, or the adaptive 52-week schedule. 16W history remains unchanged and is used only as the existing initial-load reference where applicable.

## Update
Export a Project 155 backup before uploading. Replace matching files from the ZIP in the existing GitHub Pages repository (same origin and repository path). Do not clear browser data. Refresh/reopen the app after deployment. The version is 4.1.2. The five changed application files are index.html, app.js, project155.js, styles.css, and service-worker.js.

## Validation
JavaScript syntax and simulated logged-workout tests passed: same-week history, exact set guidance, big dumbbell jumps, staged increases, missing RIR/loads, near failure, partial workouts, equipment limits, cable progression, pull-ups, recovery weeks, future/current session exclusion, prior history and date behavior, blank actual entries. Live Firebase/iPhone rendering is not verified.
