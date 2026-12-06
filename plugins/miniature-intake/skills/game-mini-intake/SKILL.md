---
name: "game-mini-intake"
description: "Intake miniatures from a board game or a non-Warhammer miniature game (Stuffed Fables, Fallout: Wasteland Warfare, Malediction and similar) from a photo for Jonathan or Nicole into the IronBEAR Confluence Game Minis section; also answers whether either of them owns a game's minis, and updates hobby status."
---

# Game mini intake

Turn a photo of a board game or miniature game box into a sheet in Confluence, pre-filled with what can be looked up. No rules or stats are recorded; this is a hobby tracker.

## Confluence locations

- Site cloudId: `f08c734a-f686-438d-b70b-4a907b06da2b` (rasnetics.atlassian.net), space key `IronBEAR`, space id `6094890`
- Miniature Painting hub: page `51642422`
  - Paints database: database `51839030` (read only for this skill)
  - Game Minis hub: page `51904554`
    - Template: Game Mini Sheet: page `51282042`
  - Display Minis hub: page `51576959` (used by `display-mini-intake`)
  - Warhammer root: page `49348609` (used by `warhammer-box-intake`)

Every game sheet lives directly under the Game Minis hub. Both people share the hub; ownership comes from the sheet's **Owner** field. Never create anything in the Paints database. If an ID no longer resolves, search the space by title before giving up.

## One sheet per what

- **Board game**: one sheet per game. Minis from the base game and its expansions go on the same sheet, one row each in Models. A new expansion adds rows to the existing sheet rather than creating a new one.
- **Miniature game with factions** (Fallout: Wasteland Warfare, Malediction, Marvel Crisis Protocol and similar): one sheet per faction per owner. A new box for a faction already on a sheet adds rows to that sheet.

If it is unclear which kind of game it is, ask.

## Labels

- Game sheet: `game-mini` only. No status labels.
- Never label template pages.

## Unique titles

Titles must be unique across the space.

- Board game sheet title: the game name, e.g. `Stuffed Fables`
- Faction sheet title: game and faction, e.g. `Fallout: Wasteland Warfare - Brotherhood of Steel`

Search for the title first. If it exists for the other person, append the owner's name: `Stuffed Fables (Jonathan)`.

The **Parent Game** and **Faction / Side** fields hold the official names with no suffix. Always fill them, and always match on them.

## Workflow

### 1. Identify the box and route it

From the photo, read the publisher, game and product name. Handle every box visible. If a name is unreadable, say so and ask rather than guessing.

Route before doing anything else:

- **Warhammer 40K or Age of Sigmar**: say it is a Warhammer box and use the `warhammer-box-intake` skill. If that skill is not available, say so and stop. Do not create anything in this section.
- **Any other Games Workshop product** (Blood Bowl, Warhammer Underworlds, Necromunda, Kill Team, limited or painting minis): ask whether it should go to Game Minis, Display Minis, or the Warhammer section.
- **Everything else**: ask "Are these for playing the game, or for display?" Ask every time.

If the answer is "for display", say so and use the `display-mini-intake` skill instead.

### 2. Ask owner and painter

Ask both, every time a person comes into it:

- "Whose is it, Jonathan's or Nicole's?"
- "Who will paint it?"

Never guess either. "My" or "mine" only settles the owner if the conversation has already established who is asking.

### 3. Look up contents

Search the web for the exact box: publisher store page first, then retailers and BoardGameGeek. Record every miniature in the box by name, the model count, material, scale, and product code or SKU. For a miniature game, record the faction. If several versions of the box exist with different contents, note each one.

### 4. Check for an existing sheet

Search `label = "game-mini" and ancestor = 51904554 and text ~ "\"<game name>\""`. Open each hit and confirm its Parent Game, Faction / Side and Owner fields. A match means the new minis are added to that sheet.

### 5. Confirm before writing

In one message, present:

- The box identified, and which version if several exist
- Owner and painter
- The minis it contains, with counts
- Destination: a new sheet (proposed title) or rows added to an existing sheet (name it)

Do not create or change any page until this is confirmed.

### 6. Create or update the sheet

New sheet:

1. Read the live template `51282042` as HTML with `getConfluenceContent`.
2. Fill the Details table and the Models table. Keep the rest of the structure intact, including the two column headings (Photo, Details) at the top.
3. Create the page under `51904554` with `contentWidth: "max"`. Do not carry over `data-width` or breakout attributes from the template.
4. Add the label `game-mini`.
5. Read the page back. If any table has a narrow fixed `data-width`, set it to `4000` with a `setAttrs` edit.

Existing sheet: add one Models row per new mini with Status `1 UNBUILT`, add the box to Contents, update Model Count, and set Hobby Status to the earliest stage among all rows.

## What to fill vs. leave

**Fill:** Parent Game, Faction / Side (`-` for board games), Owner, Painter, Publisher, Contents, Model Count, Material, Scale, Product Code (leave the placeholder if none can be confirmed), Hobby Status `1 UNBUILT`, and the Models table: one row per mini with its name and Status `1 UNBUILT`. Use Notes for anything that tells identical sculpts apart.

**Leave as placeholders:** Photo, Notes section, and the Colour scheme (see below).

## Colour scheme

Fill it only when the painter dictates a scheme. Never propose one.

- If Jonathan is the painter, leave it as a placeholder. In the finish summary, say it is his to fill in.
- When a scheme is dictated, add one row per area: Area, Paint, Brush / Airbrush, Notes.
- Match every paint against the Paints database (read it as CSV with `getConfluenceContent`, `content_format: "csv"`). Write the paint name as it appears there, linked to the database.
- If a paint is not in the database, write it as given, add `NOT IN PAINTS DB` in Notes, and list it in the finish summary as a likely gap in the database. Do not add it to the database.
- If the database marks a paint as airbrush ready and the painter did not say how it is applied, ask.

## Answering ownership questions

For questions like "Does Nicole have the Stuffed Fables minis?" or "Which of us has Brotherhood of Steel?":

1. Look up the official game or faction name first if the user gives an informal one.
2. Search `label = "game-mini" and ancestor = 51904554 and text ~ "\"<name>\""`. For a single mini, search its name; it matches a Models row.
3. Open each hit and confirm against Parent Game, Faction / Side, Owner, and the Models table.
4. Answer yes or no per person, with the page link, Painter, Hobby Status and model count. If nothing matches, say so and mention close names.

Also check Display Minis (`label = "display-mini"`) and the Warhammer section when the user asks generally whether someone has a mini, and say which section a match came from.

The search index can lag a minute or two behind recent edits.

## Updating hobby status

1. Find the sheet and confirm it on Parent Game, Faction / Side and Owner. If several match, ask which one.
2. Use exactly these lozenge texts and colours:

   | Stage | Colour |
   |---|---|
   | `1 UNBUILT` | neutral |
   | `2 BUILT` | blue |
   | `3 PRIMED` | yellow |
   | `4 IN PROGRESS` | red |
   | `5 BATTLE READY` | purple |
   | `6 PARADE READY` | green |

   Battle Ready means base colours, shade and a finished base: table ready. Parade Ready means fully finished. The number prefix matters: the hub's progress table sorts on this text.
3. If the user says the whole set is at that stage, update every Models row and the Hobby Status field. If they name specific minis, update only those rows, then set Hobby Status to the earliest stage among all rows.
4. Reply with the set, the minis changed, old and new stage, and a link.

## Finish

Reply with:

- Owner, painter, and a link to every page created or updated
- Anything that could not be confirmed (contents, box version, product code) and why
- Paints flagged as not in the Paints database
- What is left to fill in: photo, and the colour scheme (noting whose it is)

Write all content without em dashes.
