# AERA
**A better you, every day.** Android app by CADRE: tasks, goals, focus sessions, a leaderboard and Vero, a small AI helper.

[Download](https://github.com/cadre912/aera/releases/latest) · [cadre.website](https://cadre.website)

Needs internet. Works offline too, but many features need a connection. Android 7.0 or later.

## Folders
| Folder | What it is |
| --- | --- |
| `app/` | All screens: plain HTML, CSS and JavaScript, packed into the APK |
| `android/` | The Android app around them: storage, reminders, focus lock, sign-in, network |
| `supabase/` | Database for accounts and the leaderboard, with its tests |
| `server/` | Optional server for Vero, so no one needs an AI key of their own |
| `tests/` | Tests for the screens, and the 32 production checks |

## Build
Needs Java 17 or later, Gradle 8.14 and the Android SDK (platform 36).

    cd android && gradle assembleRelease

The release needs four files that are **not** in this repository, because they are secret: `release.keystore`, `release.properties`, `backup.key` and `test.keystore`. Keep two copies of them. Without the first two, phones refuse updates. Without `backup.key`, account copies can't be opened any more.

## Test
The screens are tested with Playwright, the database with PostgreSQL.

    node tests/run.js              every screen (or name groups: node tests/run.js focus board)
    python3 supabase/tests/run.py  the database, on a PostgreSQL of its own
    cd android && gradle testReleaseUnitTest
    node tests/checks.js           the 32 production checks: command and result
