---
name: "display-mini-intake"
description: "Intake a display miniature (limited edition, character piece, bust, or any mini painted for display rather than a game) from a photo for Jonathan or Nicole into the IronBEAR Confluence Display Minis section; also answers whether either of them owns a display mini, and updates its hobby status."
---

# Display mini intake

Turn a photo of a miniature bought for display into a sheet in Confluence, pre-filled with what can be looked up. The owner and painter fill in the hobby choices afterwards.

## Confluence locations

- Site cloudId: `f08c734a-f686-438d-b70b-4a907b06da2b` (rasnetics.atlassian.net), space key `IronBEAR`, space id `6094890`
- Miniature Painting hub: page `51642422`
  - Paints database: database `51839030` (read only for this skill)
  - Display Minis hub: page `51576959`
    - Template: Display Mini Sheet: page `51839080`
  - Game Minis hub: page `51904554` (used by `game-mini-intake`)
  - Warhammer root: page `49348609` (used by `warhammer-box-intake`)

Every display sheet lives under a **publisher group page**, and every group page lives directly under the Display Minis hub. Group pages are titled `Display Minis: <publisher>` (for example `Display Minis: Wyrd`). Publishers with only one sheet share `Display Minis: Other Publishers`. The Template sits directly under the hub. Both people share the hub; ownership comes from the sheet's **Owner** field, not from where it sits. Never create anything in the Paints database. If an ID no longer resolves, search the space by title before giving up.

## Labels

- Display sheet: `display-mini` only. No status labels.
- Publisher group pages: no label, so they never match `display-mini` searches.
- Never label template pages.

## Unique titles

Confluence titles must be unique across the space. Before creating a page, search for the intended title. If it exists, append the owner's name: `Oktoberfisch (Nicole)`. If the same owner already has one, append a number: `Oktoberfisch (Nicole) 2`.

The **Name** field always holds the official product name with no suffix. Always fill it, and always match on it.

## Workflow

### 1. Identify the box and route it

From the photo, read the publisher, product line and product name. Handle every box visible. If a name is unreadable, say so and ask rather than guessing.

Route before doing anything else:

- **Warhammer 40K or Age of Sigmar**: say it is a Warhammer box and use the `warhammer-box-intake` skill. If that skill is not available, say so and stop. Do not create anything in this section.
- **Any other Games Workshop product** (Blood Bowl, Warhammer Underworlds, Necromunda, Kill Team, limited or painting minis): ask whether it should go to Display Minis, Game Minis, or the Warhammer section.
- **Everything else**: ask "Is this for display, or for playing a game?" Ask every time, even when the box looks like an obvious display piece.

If the answer is "for a game", say so and use the `game-mini-intake` skill instead.

### 2. Ask owner and painter

Ask both, every time a person comes into it:

- "Whose is it, Jonathan's or Nicole's?"
- "Who will paint it?"

Never guess either. "My" or "mine" only settles the owner if the conversation has already established who is asking.

### 3. Look up the product

Search the web for the exact product: publisher store page first, then retailers. Record the product line, edition (limited, event exclusive, year), contents, material, scale and base size, and product code or SKU if one is shown. If several versions exist, note each one.

### 4. Check for duplicates

Search `label = "display-mini" and ancestor = 51576959 and text ~ "\"<official name>\""`. Open each hit and confirm its Name and Owner fields.

### 5. Confirm before writing

In one message, present:

- The product identified, and which version if several exist
- Owner and painter
- The proposed page title
- The publisher group page it will go under, and whether it already exists
- The proposed Models rows: one per mini, from the product contents. Say which names are confirmed and which are assumed
- Any duplicate found, and whether to create another sheet anyway

Do not create or change any page until this is confirmed.

### 6. Create the sheet

1. Read the live template `51839080` as HTML with `getConfluenceContent`.
2. Fill the Details table and keep the rest of the structure intact. Keep the two column headings (Photo, Details) at the top; do not add anything above them.
3. Find the publisher group page: search `parent = 51576959 and title = "Display Minis: <publisher>"`. If none exists and the publisher already has another sheet in `Display Minis: Other Publishers`, create the group page under `51576959` (plain text intro, no label), then move the existing sheet and the new one beneath it with `moveConfluenceContent` (`position: append`). If none exists and the publisher has no other sheet, use `Display Minis: Other Publishers`. Take the publisher from the sheet's **Publisher** field, with Games Workshop and Forge World together under `Display Minis: Games Workshop`.
4. Create the page under the group page with `contentWidth: "max"`. Do not carry over `data-width` or breakout attributes from the template.
5. Add the label `display-mini`.
6. Read the page back. If any table has a narrow fixed `data-width`, set it to `4000` with a `setAttrs` edit.

## What to fill vs. leave

**Fill:** Name, Owner, Painter, Publisher, Product Line, Edition, Contents, Material, Scale / Base, Product Code (leave the placeholder if none can be confirmed), Hobby Status `1 UNBUILT`, and the Models table (below).

**Leave as placeholders:** Photo, Display Plans, Notes, and the Colour scheme (see below).

## Models

Every sheet lists its minis in the Models table, one row per mini, set or box based. Columns: #, Model, Notes, Status.

- One row per physical mini. A pack of 7 gets 7 rows. Bases, chairs, cards and other non-mini parts are not rows. Mention them in Notes if useful.
- If the contents list the minis by name, use those names. If they do not, use the names the owner gave. If neither exists, add one row for the whole product and say in Notes that the count is not confirmed.
- Mark assumed names in Notes (for example `Per the listing, not confirmed from the box`). Never invent names.
- Each row's Status uses the same lozenge and stages as Hobby Status, starting at `1 UNBUILT` unless the owner says otherwise. When the owner says some are built, set those rows individually.
- The Hobby Status field in Details is the sheet-level summary: the least advanced stage among the rows, or the stage all rows share.

## Colour scheme

Don't bring up a scheme during intake. Propose one only when the painter asks. Write a scheme to the sheet only once the painter dictates or approves it.

When asked for ideas:

- Offer two or three distinct options and agree on one before writing image prompts or matching paints.
- Give each option contrast in both warm vs cool and light vs dark, and say where each comes from.
- Don't build a scheme around glow effects unless asked.
- Match paints by Hex, not by name, and include the brand. If a paint has no Hex, say the match is unconfirmed.

When filling in the sheet:

- If Jonathan is the painter, leave it as a placeholder. In the finish summary, say it is his to fill in.
- When a scheme is dictated or approved, add one row per area: Area, Paint, Brush / Airbrush, Notes.
- Match every paint against the Paints database (read it as CSV with `getConfluenceContent`, `content_format: "csv"`). Write the paint name as it appears there, linked to the database.
- If a paint is not in the database, write it as given, add `NOT IN PAINTS DB` in Notes, and list it in the finish summary as a likely gap in the database. Do not add it to the database.
- If the database marks a paint as airbrush ready and the painter did not say how it is applied, ask.

## Answering ownership questions

For questions like "Does Nicole have Oktoberfisch?" or "Which display minis does Jonathan own?":

1. Look up the official name first if the user gives an informal one.
2. Search `label = "display-mini" and ancestor = 51576959 and text ~ "\"<name>\""`. For "what does X own", search `label = "display-mini" and ancestor = 51576959 and text ~ "\"<person>\""` and filter on the Owner field.
3. Open each hit and confirm against its Name and Owner fields.
4. Answer yes or no per person, with the page link, Painter and Hobby Status. If nothing matches, say so and mention close names.

Also check Game Minis (`label = "game-mini"`) and the Warhammer section when the user asks generally whether someone has a mini, and say which section a match came from.

The search index can lag a minute or two behind recent edits.

## Updating hobby status

1. Find the sheet and confirm it on its Name and Owner fields. If several match, ask which one.
2. If the sheet has several Models rows and the owner is talking about only some of them, update those rows' Status lozenges, then refresh the Details Hobby Status to match. Otherwise replace the Hobby Status lozenge with exactly one of:

   | Stage | Colour |
   |---|---|
   | `1 UNBUILT` | neutral |
   | `2 BUILT` | blue |
   | `3 PRIMED` | yellow |
   | `4 IN PROGRESS` | red |
   | `5 FINISHED` | green |

   The number prefix matters: the hub's progress table sorts on this text.
3. Reply with the mini, old and new stage, and a link.

## Finish

Reply with:

- Owner, painter, and a link to every page created, including any publisher group page
- Which group page each sheet went under
- Anything that could not be confirmed (edition, contents, product code) and why
- Paints flagged as not in the Paints database
- What is left to fill in: photo, display plans, and the colour scheme (noting whose it is)

Write all content without em dashes.
