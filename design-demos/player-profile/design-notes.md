# Player profile mockups

Scope: three standalone mockups only; production UI remains unchanged.

1. Scorebook: sports scoreboard hierarchy, using Apple Sports as a reference for direct access to scores and statistics (https://support.apple.com/en-asia/guide/apple-sports-app/apdec6a74b4c/web). Identity, key metrics, career table, then field.
2. Field analysis: cricket field geometry drives composition. Large wagon wheel, shot filtering, run composition, then career statistics.
3. Player card: editorial player identity and team color drive composition. Strong name treatment, green team card, compact field beside shot summary.

Context: existing user screenshot, PlayerProfileScreen.tsx, WagonWheel.tsx, local Plus Jakarta Sans fonts. No external portraits introduced: existing initials avatar retained. Local font data embedded, no network dependencies.

Shared illustrative data: Babar Azam, Pakistan, Batter; 3 matches, 71 runs, average 35.50, strike rate 142.00, highest 42*, five fours, three sixes, two catches. Thirty mapped shots total 71 runs. These are demo figures, not claims about real-world player statistics.

Interaction: statistics tabs switch Batting/Bowling/Fielding; shot filters switch All/Fours/Sixes and update shot map summaries. No live app data is modified.

Selection pending.
