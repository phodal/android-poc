# PocketList

- Read README.md for card scope and acceptance criteria.
- Use an isolated feature branch and run `npm ci` and `npm run verify` before opening a PR.
- Use `npx expo install` to align native dependencies with the installed Expo SDK. Edit Expo configuration and config plugins for native changes. Expo generates `android/` and `ios/` locally.
- Name tests `test_<expected_behavior>_when_<condition>` and keep each test focused on one behavior.
- Record candidate SHA and observed build, test and simulator results in the PR.
