<p align="center"><img src="icon.png" width="128" height="128" alt="Lofi DAW icon"></p>

# Lofi DAW MCP server

[![vovaflame/lofidaw-mcp MCP server](https://glama.ai/mcp/servers/vovaflame/lofidaw-mcp/badges/score.svg)](https://glama.ai/mcp/servers/vovaflame/lofidaw-mcp)

[![License: MIT](https://img.shields.io/badge/license-MIT-7C5CF0)](LICENSE)
[![MCP Registry](https://img.shields.io/badge/MCP%20Registry-io.github.vovaflame%2Flofidaw-7C5CF0)](https://registry.modelcontextprotocol.io/v0/servers?search=io.github.vovaflame/lofidaw)
[![MCPpedia](https://mcppedia.com/badge/vovaflame-lofidaw-mcp.svg)](https://mcppedia.com/servers/vovaflame-lofidaw-mcp)

The MCP connector for [Lofi DAW](https://lofidaw.com), a beat-making app for macOS built for lofi hip hop and boom bap. It is free during the Early Access beta.

With it, Claude Desktop, Claude Code, Codex or any other MCP client can work on the song you have open in Lofi DAW. The agent writes notes, drum patterns and chords, arranges sections, picks sounds and kits, adds effects, mixes and masters, and exports the song. You ask in plain words, for example: *"Make the hook darker, add vinyl and mix it dusty."*

The agent never generates audio. Every sound comes from your own instruments, kits and samples, and the agent presses the same buttons you would. Every edit can be undone in the app with ⌘Z.

## Requirements

- macOS 26 or later on Apple silicon (M1 or newer)
- [Lofi DAW](https://lofidaw.com/download) installed and open

## How it works

This repository is the open-source MCP server for Lofi DAW: a small stdio server in Node (no dependencies, [`server/index.js`](server/index.js)). The Lofi DAW app serves a local API on `http://127.0.0.1:47863/mcp`, and this server relays every MCP request to it, so the agent edits the song you have open. Nothing leaves your Mac.

When Lofi DAW is not running, the server still answers the handshake and lists all tools from [`server/tools.json`](server/tools.json), and a tool call returns "Lofi DAW is not open". Set `LOFIDAW_MCP_URL` to use another address. The Lofi DAW app itself is not open source.

## Setup

### Claude Desktop

The quickest way: open Lofi DAW, go to **Settings › AI** and press the Claude button. Or download [`lofidaw-mcp.mcpb`](https://github.com/vovaflame/lofidaw-mcp/releases/latest/download/lofidaw-mcp.mcpb) and open it: Claude Desktop installs it as an extension.

### Claude Code

```bash
claude mcp add lofidaw -- npx -y github:vovaflame/lofidaw-mcp
```

### Codex

```bash
codex mcp add lofidaw -- npx -y github:vovaflame/lofidaw-mcp
```

### Any other MCP client

```json
{
  "mcpServers": {
    "lofidaw": {
      "command": "npx",
      "args": ["-y", "github:vovaflame/lofidaw-mcp"]
    }
  }
}
```

Clients that speak Streamable HTTP can also connect to `http://127.0.0.1:47863/mcp` directly while Lofi DAW is open.

### Docker

The image `ghcr.io/vovaflame/lofidaw-mcp` runs the same server. Lofi DAW still runs on the Mac, and the container reaches it through Docker Desktop:

```json
{
  "mcpServers": {
    "lofidaw": {
      "command": "docker",
      "args": ["run", "-i", "--rm", "-e", "LOFIDAW_MCP_URL=http://host.docker.internal:47863/mcp", "ghcr.io/vovaflame/lofidaw-mcp"]
    }
  }
}
```

### From source

```bash
git clone https://github.com/vovaflame/lofidaw-mcp
cd lofidaw-mcp
npm test
node server/index.js
```

## Tools

43 tools. Related actions share one tool with an `action` field (for example `section` with add, remove, move or rename), so the agent has a short list to pick from. The agent starts with `get_project`, which lists tempo, key, sections, tracks, regions and the mixer.

### Project and view

| Tool | Actions | What it does |
|---|---|---|
| `get_project` |  | Read the current project state again (tracks, regions with bars, notes summary, mixer, plugins). |
| `get_selection` |  | What the user has selected or open in the app right now: selected regions (ids, tracks with numbers, bars), selected track, section and effects, the playhead and insert point, the open instrument or plugin window and the view. |
| `view` | `select`, `show`, `open_window` | What the user sees: select regions, a track or a section, switch the view and zoom, open or close windows. |
| `history` | `undo`, `redo` | Undo or redo changes in the app (⌘Z, ⇧⌘Z). |
| `project` | `list`, `new`, `open`, `save`, `import` | The project as a file: list, new from a template, open, save, or import a MIDI, DAWproject or Ableton file into the song. |

### Tracks and regions

| Tool | Actions | What it does |
|---|---|---|
| `track` | `add`, `delete`, `rename`, `move` | Add, delete, rename or move a track. |
| `add_notes_region` |  | Add a new notes region on an existing track, for example a drum break or a new melody. |
| `edit_region` |  | Change a region: move it, change its length, loop length, gain or mute. |
| `delete_region` |  | Delete one region. |
| `copy_region` |  | Copy a region to another place, optionally on another track. |
| `make_region_unique` |  | Unlink a region from its copies: it gets the next number ("Verse 2" becomes "Verse 3") and from now on its notes, pads and sound are edited on their own. |
| `split_region` |  | Cut a region in two at a bar. |
| `clear_range` |  | Remove or mute everything a track plays between two bars, cutting regions at the edges. |
| `bounce_region` |  | Render a notes region to audio in place (Bounce to Audio), or back to notes with undo_bounce. |

### Notes, chords and drums

| Tool | Actions | What it does |
|---|---|---|
| `get_region_notes` |  | Read every note of a notes region: beat, pitch with its name, length, velocity and the bar where it plays. |
| `set_region_notes` |  | Replace all notes of a notes region with the given list. |
| `write_chords` |  | Write a chord progression as a notes region: names like Cm9, Fmaj7, Bb7, Ab/C, Gsus4, Ddim. |
| `transform_notes` |  | Change notes of regions at once: transpose in semitones, move to another scale on the same degrees (minor for sadder, major for happier), quantize to a grid in beats (0.25 = sixteenths), scale velocities, shift octaves. |
| `set_key` |  | Set the song key used by the piano roll and by your note tools. |
| `set_tempo` |  | Set the song tempo in BPM (50-180). |
| `set_instrument` |  | Turn instrument knobs of a track (tone, felt, release, attack, tremolo, swing 50-75, humanize_ms, humanize_vel, gain_db…). |
| `sound` | `list`, `set` | The sound of a pitched track or the drum kit of a Dusk 16 track: list the choices or pick one. |
| `edit_drum_pad` |  | Change one Dusk 16 pad: name, tune in semitones (fractions are cents), gain_db, pan -1…1, trim start and end (0-1 of the sample), stretch (2 = twice as long, same pitch, 0.25-4), attack_ms, release_ms, choke group, reverse, mute, solo, step division (1, 2, 3, 4, 6, 8 per beat), or a new sample file path. |
| `add_vinyl` |  | Add vinyl crackle for the whole song on its own track. |

### Arrangement and playback

| Tool | Actions | What it does |
|---|---|---|
| `section` | `add`, `remove`, `move`, `rename` | Song sections (intro, verse, hook…): add, remove, move or rename. |
| `region_fx` | `add`, `set`, `remove` | Transition effects on a region: add, change or remove. |
| `transport` | `play`, `pause`, `seek`, `loop`, `metronome` | Play, pause, move the playhead, loop bars of the song and the metronome. |

### Samples, audio and recording

| Tool | Actions | What it does |
|---|---|---|
| `import_audio` |  | Put an audio file from this Mac (absolute path: a sample, loop, stem or reference) into the song as an audio region, on a track or a new one. |
| `transcribe_audio` |  | Listen to an audio file (absolute path) or an audio region and write what it plays as notes: melody to a piano-roll track, or drums (kick, snare, hat) to Dusk 16. |
| `split_instruments` |  | Separate an audio region's sample into vocals, drums, bass and other. |
| `auto_bass` |  | Make Auto Bass: listen to an audio region's sample and write a deep bass part on its chords, in the sample's key, on a new Finger Bass track right under it. |
| `set_region_audio` |  | Pitch and time of an audio region: pitch in semitones and cents without changing length, stretch (2 = twice as slow, same pitch), warp to the song tempo, reverse, fades in ms, clip gain, the tempo the sample was recorded in. |
| `fit_to_beat` |  | Put the hits of a recorded audio region on the song grid without changing pitch; a take played at another tempo is brought to the song tempo first. |
| `chop` | `load`, `slice`, `tempo`, `cut_add`, `cut_move`, `cut_remove`, `lane`, `send` | The Notch 32 chopper on a Chop track: load a sample, cut it into slices, edit cuts, write its lane and send it to the timeline. |
| `recording` | `list_inputs`, `add_track`, `set_input`, `arm`, `start`, `stop` | Record from an audio input (Akai MPC, USB interfaces, the mic): list inputs, add a Recording track, set its input, arm it, start and stop a take. |

### Mix, export and settings

| Tool | Actions | What it does |
|---|---|---|
| `set_track_mix` |  | Set a track's fader: volume in dB (-60 to +3.5), pan -1…1, mute, solo. |
| `plugin` | `add`, `set`, `remove`, `move`, `list_installed`, `add_installed` | Plugins on a track or the master bus: add, change, remove, reorder, and third-party VST3 and Audio Unit plugins. |
| `mix_and_master` |  | Run the automatic mix and master in a style. `dry_run` previews the changes and predicted loudness; a real run returns metrics before and after and a drum guard. |
| `mix_track` |  | Mix one track as an instrument: listens to the track and replaces its plugins with a chain fitted to that sound. Also takes `dry_run` and reports metrics before and after. |
| `measure` | `mix`, `spectrum`, `conflicts`, `release` | The agent's ears: loudness, true peak and crest factor, spectrum against the style's curve, masking between tracks with a fix, and a check before export. Read-only. |
| `set_master_gain` |  | Master output level in dB. |
| `export` | `song`, `for_daws` | Bounce the song to an audio file, or export it for other DAWs. |
| `settings` | `get`, `set`, `open` | App settings: read them all, change one, or show the Settings window. |

## Configuration

| Variable | Default | What it does |
|---|---|---|
| `LOFIDAW_MCP_URL` | `http://127.0.0.1:47863/mcp` | Address of the app's local MCP endpoint. |
| `LOFIDAW_MCP_TIMEOUT_MS` | `120000` | How long one request may take, in milliseconds (mixing and stem separation take a while). |

## Security and privacy

- Local only. The server talks to one address, the Lofi DAW app on `127.0.0.1`, and the app accepts connections only from this Mac and rejects web pages from other origins.
- No accounts, API keys or telemetry in this server, and no npm dependencies.
- Tools are annotated: read tools are marked `readOnlyHint`, tools that delete or overwrite (delete a track, remove a section, open or save a project, export) are marked `destructiveHint`, so clients can ask before running them.
- Every edit to the song can be undone in the app with ⌘Z or with the `history` tool.
- File paths the agent gives (samples to import, export folders) are read or written only on your Mac, by the app, with your user's permissions.

Report a vulnerability privately: see [SECURITY.md](SECURITY.md).

## Learn more

- [A DAW your AI agent can drive](https://lofidaw.com/mcp)
- [Control a DAW with Claude](https://lofidaw.com/learn/control-a-daw-with-claude)
- [Lofi DAW FAQ](https://lofidaw.com/faq)

Questions or bugs: support@lofidaw.com

## Development

`npm test` runs the tests: the offline tool list, that every tool and field is described, and relaying to a mock of the app (JSON and SSE answers, session id). `scripts/update-tools.sh` refreshes `server/tools.json` from the installed app. `./build.sh` packs the Claude Desktop extension into `dist/lofidaw-mcp.mcpb` and writes its SHA-256 into `server.json`. A tag `v*` builds the `.mcpb`, attaches it to the GitHub release of that tag, pushes the Docker image to `ghcr.io/vovaflame/lofidaw-mcp` and publishes `server.json` to the official MCP Registry. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

This MCP server and the other files in this repository are MIT licensed. The Lofi DAW app is covered by its own [EULA](https://lofidaw.com/eula).
