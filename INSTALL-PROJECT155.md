# Project 155 preview upgrade
Based on supplied v3.4 Balanced Athletic ZIP. Original program and Firebase data schema unchanged. New 155 tab uses separate browser-local storage, not Firebase; original progress charts remain separate; the 155 tab now has its own progress dashboard. Export separate JSON regularly (manual restore not implemented). Week selection is manual. Suggested loads are estimates; log actual weights and RIR. Recovery weeks every fourth week. No automatic calorie adjustments or live coaching. Nutrition estimates should be adjusted to results.

1. Export original app backup and verify cloud sync.
2. Save a copy of the existing GitHub deployment. Prefer a staging site first.
3. Extract ZIP and upload files at the publishing root, not the enclosing folder.
4. Refresh online; verify original Today, Program, Progress and Settings, then open 155 tab. Log a test set, reload, verify persistence, and export both backups.
5. Do not clear browser data. Project 155 is device-local and not account-isolated; use a private device. Original Firebase remains unchanged.

JavaScript syntax checked; no live Firebase, Safari or browser interaction tests performed. Version 4.0.1 adds muscle-group and exercise charts, logged set history, session counts and daily trends. Existing Project 155 local storage key is unchanged. Open 155 → Show Project 155 progress. This is a preview, not a fully cloud-integrated v4.0 release.
