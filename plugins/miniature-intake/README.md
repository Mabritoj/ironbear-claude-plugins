# miniature-intake

Catalog miniatures that are not Warhammer 40K or Age of Sigmar into the
Miniature Painting section of the IronBEAR Confluence space, for Jonathan's
and Nicole's collections.

## What's in here

Two skills, split by what the mini is for:

- `skills/display-mini-intake/`: minis painted for display and fun, such as
  limited editions, character pieces and busts. One page per mini under
  **Display Minis**, grouped beneath a page per publisher (`Display Minis:
  <publisher>`). Each sheet has a Models table with one row per mini.
- `skills/game-mini-intake/`: minis from board games and non-Warhammer
  miniature games. One page per board game, or one page per faction for
  miniature games with factions, under **Game Minis**.

Each skill covers three workflows:

- Intake from a photo: identify the box, ask intent, owner and painter, look
  up contents, and create a pre-filled sheet from the live template
- Answer ownership questions such as "Does Nicole have Oktoberfisch?"
- Update hobby status

## Routing

- Warhammer 40K or Age of Sigmar: handed to the `warhammer-box-intake`
  plugin. Install it from this marketplace as well.
- Any other Games Workshop product (Blood Bowl, Warhammer Underworlds,
  Necromunda, Kill Team, limited painting minis): the skill asks which skill
  to use.
- Everything else: the skill asks whether it is for display or for a game.

## Requirements

- The Atlassian connector, signed in to an account that can view and edit the
  IronBEAR space on rasnetics.atlassian.net
- Web search, for box contents and product codes
- Optional: `warhammer-box-intake`, for the Warhammer hand-off

Page IDs and templates are listed in each skill's `SKILL.md`.
