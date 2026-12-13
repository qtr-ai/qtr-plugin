# Releasing a new version

People get a new version only when its number changes. The QTR connector compares the version in a person's skill with the one in this repo, and tells them once when theirs is older.

1. Make the change in `skills/qtr/`. If the connector's tools changed, regenerate the tool list from the qtr-ai-api repo:

   ```
   npx ts-node --transpile-only -r tsconfig-paths/register scripts/qtr-skill/tools-md.ts <this repo>/skills/qtr/references/tools.md
   ```

2. Raise the version, using the same number in all three places:
   - `version` in `.claude-plugin/plugin.json`;
   - `metadata.version` at the top of `skills/qtr/SKILL.md`;
   - the two mentions under "Keeping this skill current" in `skills/qtr/SKILL.md`.
3. Add an entry at the top of `CHANGELOG.md`, headed `## <version> (<date>)`. The connector shows that entry to people on older versions, so write it for them: what they can do now, in a line or two.
4. Push to `main`. The "Check the version" workflow fails if the numbers don't match or the changelog has no entry for the new version.

Within an hour the connector starts telling people on older versions to update. claude.ai, Claude Desktop and Cowork pick up the new version from Anthropic's directory by themselves.

## The ChatGPT package

ChatGPT's plugin directory takes a ZIP, built from `openai/plugin.json` (listing, review cases, release notes) and `openai/mcp.json` (the connector and its sign-in). The build takes the version from `.claude-plugin/plugin.json` and the logo from `assets/icon-sage.png`:

```
node scripts/build-openai.js
```

It writes `dist/qtr-openai.zip` (not committed) and stops if the review needs more or fewer test cases or a listing field is too long. Upload the ZIP at platform.openai.com. Any change to the package needs a new upload and another review; changes to the connector's tools are picked up by OpenAI's daily scan without one.
