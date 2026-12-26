# 4.1.4 — Date-first Progress dashboard

- Start the app on 155; tab order: 155, 16W, Program, Progress, Settings. The current weekday and adaptive training week still open automatically.
- The prior charts used the Monday date (12/21 for the calendar week that includes Saturday 12/26). Now actual recorded workout dates are the default; calendar-week grouping is optional.
- Latest dated session, seven-day activity summary, actual-date expandable workout history, exercise explorer with heaviest load, best-set reps, total reps and load × reps, range options, personal bests paired with their actual repetitions, and individual workout sets and RIR where logged.
- The Combined / 155 / 16W filter defaults to Combined and applies to the dashboard. Undated historical logs remain visible; no fabricated dates. 155's latest logged body weight can show an approximate push-up resistance range, separate from other workload metrics.
- Existing calendar adherence and strength slots are retained, with clearer labels. Time-based legacy exercise logs are not counted as repetitions in new charts.
- Project 155 now warns when the selected slot contains sets originally recorded on another date. Existing dates are not rewritten. Current data model stores one exercise record per program week/session/exercise, so a repeat of the same slot edits its existing record; it does not create a second workout.
- No changes to exercise programming, adaptive coaching, local storage keys, Firebase paths, or prior logs.

## Update
Export your backups, upload the ZIP contents to the same GitHub Pages repository, and replace matching files as before. Do not clear browser data. Refresh/reopen the app. If today still does not display, check the recorded Workout date and actual logged reps in 155; an empty/placeholder field does not count. Older recorded dates cannot be inferred or repaired automatically.

## Validation
Syntax checks; simulated regression tests for the full previous 155 coaching engine and weekday recognition; dashboard tests with Dec 21 and Dec 26 logs, chronological history, weekly/daily grouping, seven-day summaries, undated history, set grouping, time-based data, and navigation. Live iPhone and Firebase data not verified.
