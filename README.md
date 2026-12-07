<p align="center"><img src="icon.png" width="128" height="128" alt="Lofi DAW icon"></p>

# Lofi DAW MCP server

[![vovaflame/lofidaw-mcp MCP server](https://glama.ai/mcp/servers/vovaflame/lofidaw-mcp/badges/score.svg)](https://glama.ai/mcp/servers/vovaflame/lofidaw-mcp)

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

### From source

```bash
git clone https://github.com/vovaflame/lofidaw-mcp
cd lofidaw-mcp
npm test
node server/index.js
```

## Tools

77 tools. The agent starts with `get_project`, which lists tempo, key, sections, tracks, regions and the mixer.

### Project

| Tool | What it does |
|---|---|
| `list_projects` | The open project (and whether it is still untitled), recent projects and the templates for a new project. |
| `new_project` | Start a new project from a template: empty, demo (the built-in demo), or a genre starter (boom_bap, lofi, jazz_hop, chill) with a full Dusk 16 kit, chords, bass, intro/verse/hook and the genre's mix style. |
| `open_project` | Open a recent project by name, or any project folder by path. |
| `save_project` | Save the project. |
| `import_project` | Open a MIDI file (.mid), a DAWproject (.dawproject from Bitwig, Studio One or Cubase) or an Ableton Live set (.als) from this Mac (absolute path) into the song: each part becomes a track (drums on Dusk 16 by General MIDI, Drum Rack tracks too, the rest on Keys), audio clips become audio tracks. |
| `get_project` | Read the current project state again (tracks, regions with bars, notes summary, mixer, plugins). |
| `get_selection` | What the user has selected or open in the app right now: selected regions (ids, tracks with numbers, bars), selected track, section and effects, the playhead and insert point, the open instrument or plugin window and the view. |
| `select` | Select regions, a track or a section in the app so the user sees what you mean, and scroll to it. |
| `set_view` | Switch the main view (arrange, mix, effects) and zoom: fit the song, zoom to the selection or show the playhead. |
| `open_window` | Open or close a window in the app: the instrument of a region or track (piano roll or Dusk 16), the sound editor of a region, or a plugin's window. |
| `undo` | Undo the last change in the app (⌘Z). |
| `redo` | Redo the last undone change. |

### Tracks and regions

| Tool | What it does |
|---|---|
| `add_track` | Create a new track with an instrument (Dusk 16 drums, Keys and others) and one notes region. |
| `delete_track` | Delete a whole track with its regions and mixer strip. |
| `rename_track` | Change the shown name of a track. |
| `move_track` | Move a track up or down: to is its new number from the top. |
| `add_notes_region` | Add a new notes region on an existing track, for example a drum break or a new melody. |
| `edit_region` | Change a region: move it, change its length, loop length, gain or mute. |
| `delete_region` | Delete one region. |
| `copy_region` | Copy a region to another place, optionally on another track. |
| `make_region_unique` | Unlink a region from its copies: it gets the next number ("Verse 2" becomes "Verse 3") and from now on its notes, pads and sound are edited on their own. |
| `split_region` | Cut a region in two at a bar. |
| `clear_range` | Remove or mute everything a track plays between two bars, cutting regions at the edges. |
| `bounce_region` | Render a notes region to audio in place (Bounce to Audio), or back to notes with undo_bounce. |

### Notes, chords and drums

| Tool | What it does |
|---|---|
| `get_region_notes` | Read every note of a notes region: beat, pitch with its name, length, velocity and the bar where it plays. |
| `set_region_notes` | Replace all notes of a notes region with the given list. |
| `write_chords` | Write a chord progression as a notes region: names like Cm9, Fmaj7, Bb7, Ab/C, Gsus4, Ddim. |
| `transform_notes` | Change notes of regions at once: transpose in semitones, move to another scale on the same degrees (minor for sadder, major for happier), quantize to a grid in beats (0.25 = sixteenths), scale velocities, shift octaves. |
| `set_key` | Set the song key used by the piano roll and by your note tools. |
| `set_tempo` | Set the song tempo in BPM (50-180). |
| `set_instrument` | Turn instrument knobs of a track (tone, felt, release, attack, tremolo, swing 50-75, humanize_ms, humanize_vel, gain_db…). |
| `list_sounds` | List the sounds a pitched track can play (synths and the sample library: pianos, Rhodes, strings, guitars…) or the drum kits for a Dusk 16 track. |
| `set_sound` | Change the sound of a pitched track (a name or id from list_sounds) or the drum kit of a Dusk 16 track. |
| `edit_drum_pad` | Change one Dusk 16 pad: name, tune in semitones (fractions are cents), gain_db, pan -1…1, trim start and end (0-1 of the sample), stretch (2 = twice as long, same pitch, 0.25-4), attack_ms, release_ms, choke group, reverse, mute, solo, step division (1, 2, 3, 4, 6, 8 per beat), or a new sample file path. |
| `add_vinyl` | Add vinyl crackle for the whole song on its own track. |

### Arrangement

| Tool | What it does |
|---|---|
| `add_section` | Add a song section (intro, verse, hook, bridge, outro and more). |
| `remove_section` | Remove one or more sections and everything in them; the song closes up. |
| `move_section` | Move a whole section (all tracks) to another position in the song order. |
| `rename_section` | Change the kind of a section (hook to bridge): its name and color change, regions stay. |
| `add_region_fx` | Put a transition effect (tape stop, rewind, filter, stutter, riser and others) on a region at a beat inside it. |
| `set_region_fx` | Move or resize a transition effect on a region (beats from the region start), or repeat it every bar. |
| `remove_region_fx` | Remove a transition effect from a region by its number (#0, #1… in the project state). |
| `set_loop` | Loop playback on the main timeline (the Loop key in the transport, like Cycle in Logic): turn it on or off and pick the bars it repeats. |
| `transport` | Play, pause, or move the playhead to a bar. |
| `set_metronome` | Turn the metronome click on or off. |

### Samples and audio

| Tool | What it does |
|---|---|
| `import_audio` | Put an audio file from this Mac (absolute path: a sample, loop, stem or reference) into the song as an audio region, on a track or a new one. |
| `transcribe_audio` | Listen to an audio file (absolute path) or an audio region and write what it plays as notes: melody to a piano-roll track, or drums (kick, snare, hat) to Dusk 16. |
| `split_instruments` | Separate an audio region's sample into vocals, drums, bass and other. |
| `auto_bass` | Make Auto Bass: listen to an audio region's sample and write a deep bass part on its chords, in the sample's key, on a new Finger Bass track right under it. |
| `set_region_audio` | Pitch and time of an audio region: pitch in semitones and cents without changing length, stretch (2 = twice as slow, same pitch), warp to the song tempo, reverse, fades in ms, clip gain, the tempo the sample was recorded in. |
| `fit_to_beat` | Put the hits of a recorded audio region on the song grid without changing pitch; a take played at another tempo is brought to the song tempo first. |
| `chop_sample` | Load an audio file from this Mac (absolute path) into the Notch 32 chopper: it is cut into slices at its hits and lands as a Chop track whose region plays the slices in order. |
| `chop_slice` | Cut the sample of a Chop track again: by hits (mode transient: sensitivity 0–1, higher cuts softer hits; min_ms 30–500, the shortest slice), on the beat of the sample (mode beats: beat_div in beats, 2 = half note, 1 = quarter, 0.5 = eighth, 0.25 = sixteenth), into equal parts (mode grid, grid 2–32) or keep the cuts and edit by hand (mode manual). |
| `chop_tempo` | Make a Chop track's sample follow the song tempo without changing pitch, with its hits on the beat. |
| `chop_cut` | Edit one cut of a Chop track: add a cut at a position in the file (0–1), move cut n (2 and up, the first is the file start) or remove it (the slice joins the one before). |
| `chop_lane` | Write the chopper's own lane (its sketch pattern): slices as bricks, each {beat, slice (1 = first), length in beats (optional: the slice's own length)}, bars 1–8. |
| `chop_send` | Send to Timeline: put the chopper's lane on its Chop track as a notes region, at the playhead if free, else after the last region. |

### Recording

| Tool | What it does |
|---|---|
| `list_inputs` | Audio inputs connected to this Mac (Akai MPC, Teenage Engineering, USB interfaces, the built-in mic) with their channel choices, for recording tracks. |
| `add_recording_track` | Add a Recording track: an audio track with an input (like an audio track in Logic). |
| `set_track_input` | Change a Recording track's input, channels or monitoring. |
| `arm_track` | Arm a Recording track for recording (the R key next to M and S), or disarm it. |
| `record` | Record a take on the armed Recording track (Transport ▸ Record, R). |

### Mix and master

| Tool | What it does |
|---|---|
| `set_track_mix` | Set a track's fader: volume in dB (-60 to +3.5), pan -1…1, mute, solo. |
| `add_plugin` | Insert a plugin on a track or the master bus. |
| `set_plugin` | Change a plugin already on a strip by its number (#0, #1… in the project state): knob values, preset, bypass. |
| `remove_plugin` | Remove a plugin from a strip by its number. |
| `move_plugin` | Reorder plugins on a strip. |
| `list_installed_plugins` | Third-party VST3 and Audio Unit plugins installed on this Mac (Kontakt, synths, effects): id, name, maker and whether it is an instrument or an effect. |
| `add_installed_plugin` | Use a third-party plugin from list_installed_plugins. |
| `mix_and_master` | Run the automatic mix and master in a style. |
| `mix_track` | Mix one track as an instrument: listens to the track and replaces its plugins with a chain fitted to that sound. |
| `set_master_gain` | Master output level in dB. |

### Export and settings

| Tool | What it does |
|---|---|
| `export_song` | Bounce the finished song to an audio file in a folder on this Mac (absolute path), optionally with stems. |
| `export_for_daws` | Export the song for other DAWs (Logic, Ableton, FL Studio, Bitwig, Studio One, Cubase) into a new folder "<song> for DAWs" inside folder (absolute path; default: the last bounce folder): a WAV stem per track as heard, the master, a MIDI file with every notes part (drums in General MIDI) and section markers, and a .dawproject with the stems and the notes. |
| `get_settings` | Every app setting with its current value and allowed values: look, display, blocks, timeline, audio devices, MIDI, effects list, mixer. |
| `set_setting` | Change one app setting. |
| `open_settings` | Show the Settings window to the user, on a section. |

## Learn more

- [A DAW your AI agent can drive](https://lofidaw.com/mcp)
- [Control a DAW with Claude](https://lofidaw.com/learn/control-a-daw-with-claude)
- [Lofi DAW FAQ](https://lofidaw.com/faq)

Questions or bugs: support@lofidaw.com

## Development

`npm test` runs the tests: the offline tool list and relaying to a mock of the app (JSON and SSE answers, session id). `scripts/update-tools.sh` refreshes `server/tools.json` from the installed app. `./build.sh` packs the Claude Desktop extension into `dist/lofidaw-mcp.mcpb` and writes its SHA-256 into `server.json`. A tag `v*` publishes `server.json` to the official MCP Registry.

## License

This MCP server and the other files in this repository are MIT licensed. The Lofi DAW app is covered by its own [EULA](https://lofidaw.com/eula).
