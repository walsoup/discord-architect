# Discord Architect

A local web UI that plans Discord server changes with an OpenAI-compatible model and discord.js, and can apply them in dry-run or live mode.

![Dry run of a gaming-server layout on the local fixture guild](docs/assets/demo.gif)

The GIF is the real UI against `ARCHITECT_FIXTURE=1`: a scripted planner and an in-memory guild. No Discord token and no model call.

## Features

- Guild tree and role list from a live snapshot, or from the local fixture.
- Chat that streams a model reply, tool calls, and a progress card for batch creates.
- Dry run on by default. Mutations return simulated ids and are written to `logs/audit-YYYY-MM-DD.jsonl`.
- Approval pause for kicks, bans, timeouts, deletes, and purges.
- Setup page for the bot token, guild id, and an OpenAI-compatible base URL.

## How it works

`src/server.js` serves `public/` and a small JSON plus SSE API. `src/agent/loop.js` calls the model and the tools in `src/agent/tools.js`. Discord writes go through `src/discord/ops.js`, which no-ops them while dry run is on.

`ARCHITECT_FIXTURE=1` skips both the gateway and the model. `src/fixture.js` serves a four-channel guild named Fixture Guild and answers with one dry-run `batch_create_structure`. That path is what the GIF shows. Leave the variable unset to use a real bot.

The bot cannot manage roles above its own. In the Discord role list, drag the bot role up before arming live edits.

## Quick start

```
npm install
cp .env.example .env
```

Fill `OPENAI_API_KEY`, `DISCORD_BOT_TOKEN`, and `DISCORD_GUILD_ID`, or leave them empty and use the setup page. The bot needs the Message Content and Server Members intents if you want it to read chat and list members.

```
npm start
```

Open http://127.0.0.1:3650/. Keep dry run on until a plan looks right.

Fixture only, no credentials:

```
ARCHITECT_FIXTURE=1 npm start
```

PowerShell: `$env:ARCHITECT_FIXTURE="1"; npm start`

Tests, no network:

```
npm test
```

## License

MIT. See `LICENSE`.
