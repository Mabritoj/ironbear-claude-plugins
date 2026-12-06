---
name: "warhammer-box-intake"
description: "Intake a new Warhammer 40K or Age of Sigmar box from a photo for Jonathan or Nicole and create pre-filled unit sheets in their IronBEAR Confluence collection; also answers whether either of them already owns a unit or box, and updates a unit's hobby status."
---

# Warhammer box intake

Turn a photo of a new Warhammer box (single unit kit, Combat Patrol, Spearhead, army set) into unit sheets in Confluence, pre-filled with everything that can be looked up. The owner (Jonathan or Nicole) fills in the hobby choices afterwards.

## Confluence locations

- Site cloudId: `f08c734a-f686-438d-b70b-4a907b06da2b` (rasnetics.atlassian.net), space key `IronBEAR`, space id `6094890`
- Miniature Painting (top-level hub for all hobby content): page `51642422`
  - Paints (household paint database, not used by this skill): database `51839030`
  - Warhammer root (shared hub): page `49348609`
    - Jonathan's Warhammer: page `51544065`
      - Unassigned kits (Jonathan): page `49381377`
    - Nicole's Warhammer: page `51576833`
      - Unassigned kits (Nicole): page `51511298`
    - Warhammer Templates (shared): page `49414145`
      - Template: WH Army `49446913`
      - Template: WH Army List `49381394`
      - Template: WH 40K Unit Sheet `48922626`
      - Template: WH AoS Unit Sheet `49315842`

Both collections use the same schema and templates. Armies and unit sheets always live inside one person's collection, never directly under the Warhammer root or the Miniature Painting hub. Do not create anything in the Paints database; it is maintained separately. If an ID no longer resolves, search the space by title before giving up.

## Labels

- Army page: `wh-army`
- Unit sheet: `wh-unit` only.
- Do not add hobby stage labels (`hobby-unbuilt`, `hobby-primed`, etc.). They are no longer used. Hobby progress comes entirely from each sheet's Hobby Status field: the Hobby progress table on each collection page lists every unit and sorts by that field. Older sheets may still carry stage labels; ignore them.
- Never label template pages.

Ownership comes from where a page sits in the tree, not from a label. Each collection page reports on its own descendants only.

## Unique titles

Confluence page titles must be unique across the whole space, and both people may own the same faction or unit. Before creating a page, search the space for the intended title. If it exists in the other person's collection, append the owner's name: `Orks (Nicole)`, `Beastboss (Nicole)`. If it exists in the same army, append a number: `Beast Snagga Boyz - Unit 2`.

Because titles can carry suffixes, the page title is never the source of truth for what a unit is. Every unit sheet has a **Unit** field (directly under Kit) holding the official datasheet or warscroll name exactly as Games Workshop writes it, with no suffix. Always fill it, and always match on it.

## Workflow

### 1. Identify the owner and the box

Work out whose box it is. Both Jonathan and Nicole use this skill, so "my" or "mine" only tells you the owner if the conversation has already established who is asking. If the message does not name Jonathan or Nicole and you do not know who is asking, ask "Is this for Jonathan's or Nicole's collection?" before doing anything else. Never guess the owner.

From the photo, read game system, faction, sub-faction and product name. Handle every box visible in the photo. If a name is unreadable, say so and ask rather than guessing.

### 2. Look up contents

Search the web for the exact box contents (Games Workshop store page first, then retailers). Many boxes have been re-released with different contents (e.g. Combat Patrol: Black Templars 2021 vs 2025), so note every version found and the model count of each. For each version also record its Games Workshop product code (the 11-digit number starting `99`, e.g. `99120103115`) and, if shown, the short catalogue code (e.g. `73-50`). Retailer listings usually show the product code even after GW has removed its own page. Different box versions have different codes, so use the code to tell them apart.

### 3. Check the owner's collection

Search only within the owner's collection page: `label = "wh-army" and ancestor = <collection id>` for armies, and `label = "wh-unit" and ancestor = <army id> and text ~ "\"<official unit name>\""` for existing sheets of the same unit in the target army. Confirm each hit by reading its Unit field, since text search can also match weapon or ability names.

### 4. Confirm before writing

In one message, present:
- Whose collection it is going into
- The box identified and, if several versions exist, which one (ask to confirm by model count or release year)
- The units it contains, with model counts
- Destination: existing army in that collection (name it), a new army (proposed title, with owner suffix if needed), or that person's Unassigned kits
- Any duplicates found, asking per duplicate: new sheet, or add models to the existing sheet

Do not create or change any page until this is confirmed.

### 5. Look up each unit's rules

For each unit, find the current datasheet (40K) or warscroll (AoS) and current points. Prefer official Games Workshop sources (Warhammer Community faction packs, Munitorum Field Manual, battlescrolls), then reputable rules references. 40K is on 11th edition as of mid 2026; confirm the source matches the current edition. Record source name and lookup date.

If a value cannot be confirmed for the current edition, leave the placeholder and list the gap in the final summary. Never invent stats.

### 6. Create pages

1. If a new army was confirmed, create the army page under the owner's collection page (`51544065` or `51576833`) from the live WH Army template, fill Game System, Faction, Sub-faction and Rules Version, and add label `wh-army`.
2. For each unit, read the live unit sheet template (40K or AoS) as HTML with `getConfluenceContent`, fill it in, and create the page under the army page (or the owner's Unassigned kits page). Title rules are in Unique titles above.
3. Add the label `wh-unit` to each new unit sheet (nothing else).

Create every page (army page and unit sheets) with `contentWidth: "max"` so it matches the full-width layout of the rest of the Warhammer section.

Keep widths consistent inside each page:
- When filling the template HTML, do not add or carry over `data-width` on tables or `data-breakout` / `data-breakout-width` on the top layout section.
- After creating each page, read it back as HTML. If any table has a narrow fixed `data-width` (e.g. `760`), set it to `4000` with a `setAttrs` edit (`arguments: {localId, attrs: {width: 4000}}`). If the top layout section has a narrow `data-breakout-width`, `setAttrs` does not change it; use `replaceNode` on the section with the same HTML and `data-breakout-width="4000"`, keeping all localIds and the Page Properties macro parameters as fetched.
- Every table on the page, including Models in this unit, should end up with the same width.

Read the Confluence content format guide before authoring. Keep the template structure intact; replace placeholders only where a value is known. In particular, keep the two headings at the top of each column (Portrait or Army photo on the left, Details on the right): they keep the columns aligned, so do not remove them or add anything above them.

## What to fill vs. leave

**Fill:**
- Faction, Army (link to the army page, or `Unassigned`), Kit (box name), Unit Type, Models, Base Size, Points
- Kit Code (under Kit): the product code with the short code in brackets, e.g. `99120103115 (73-50)`; just the product code if there is no short code. Every unit from the same box gets the same Kit Code. If no code can be confirmed, leave the placeholder and list it as a gap in the final summary.
- Hobby Status `1 UNBUILT` (the sheets have no Next Step or Status Updated fields; do not add them)
- Rules Source: source name, edition, lookup date
- Unit (under Kit): the official datasheet or warscroll name, exactly as GW writes it, no owner or number suffix
- Profile / Characteristics row, including invulnerable save, Feel No Pain or Ward if present
- Models in this unit (directly after Profile / Characteristics): one row per model in the box, with the model name and its default ranged and melee weapons in the Ranged and Melee columns, Status `1 UNBUILT`. Where a wargear choice is still open (e.g. which Boy gets the thump gun), put the default loadout and a short placeholder note in that model's Notes cell. Add a row for any ability token (e.g. Bomb Squig) with `-` for weapons. A model can carry several weapons of one type or none: list them comma-separated in the relevant column, using the exact weapon names from the weapon tables (e.g. `Saddlegit's shiv, Stikka`), and put `-` when the model has none of that type. A weapon with both a ranged and a melee profile (e.g. Stikka) goes in both columns.
- Squad leader: in a unit of more than one model whose datasheet or warscroll names a leader model (the sergeant equivalent, e.g. Disharmonist, Obsessionist, Boss Nob), put the leader in row 1 of Models in this unit and write its name as `Name (Squad leader)`, e.g. `Obsessionist (Squad leader)`. Single-model characters and units with no named leader get no tag. Tag only the Model cell; do not add a column.
- Ranged and melee weapon tables: every weapon the unit can take, with full profiles; leave Carried blank
- Wargear choices: every option slot with all available choices; leave Chosen, Why and Swappable for the owner
- Build options (directly after Wargear choices): one small table per option slot, headed with the slot name and how many models it applies to (e.g. `Heavy weapons (up to 2 Noise Marines)`); the leader's slot heading carries the tag, e.g. `Disharmonist (Squad leader, 1 model)`. Columns: Option, Weapon, Range, A, BS / WS, S, AP, D, Keywords, What it changes. One `Default` option and one `Swap` option per choice; an option that holds several weapons, or a weapon with several profiles, gets one row per weapon or profile with the Option and What it changes cells spanning them (`rowspan`). What it changes is one or two plain sentences in your own words on what the swap gains or gives up compared with the default (range, shots, AP, melee). After the tables, note anything that stays the same across options (e.g. the melee weapon). If the unit has no wargear options, replace the tables with one line: `Fixed loadout, no build options.` Use the same weapon names and profiles as the weapon tables.
- Abilities, summarised in your own words (never paste rules text verbatim)
- Leader / attachment (40K) or Army building (AoS), and keywords

**Leave as placeholders:**
- Portrait, Colour scheme, Paint recipe
- Loadout Summary (one line for the army roster; the owner fills it once wargear is chosen), except for units with a fixed loadout, where it can be filled
- Wargear Chosen, Why, Swappable; weapon Carried counts

## Answering ownership questions

This skill also covers questions like "Does Nicole have Squighog Boyz?", "Do I already own the Orks Combat Patrol?" or "Which of us has Ogor Gluttons?". No photo or page creation is involved.

1. Pick the scope: Nicole's collection `51576833`, Jonathan's `51544065`, or both. "I" or "my" means whoever is asking; if you do not know who that is, ask whether they are Jonathan or Nicole.
2. For a unit, search `label = "wh-unit" and ancestor = <collection id> and text ~ "\"<official unit name>\""`. For a box, search the same with the box's product code if known (it matches the Kit Code field and pins down the exact box version), otherwise with the box name, which matches the Kit field.
3. Open each hit and confirm the match against its Unit or Kit field. Discard hits where the name only appears in a weapon, ability or keyword.
4. Answer yes or no per person, and for each match give the page link, army, Kit, model count and Hobby Status. If nothing matches, say so and mention any close names found (e.g. a different unit from the same box).

If the user gives an informal name ("squig riders"), look up the official name first and search for that.

The search index can lag a minute or two behind recent edits, so a sheet created moments ago may not appear yet.

## Updating hobby status

For requests like "the Squighog Boyz are primed" or "mark my Beastboss battle ready":

1. Find the sheet in the right person's collection (same owner rules as above) and confirm the match on its Unit field. If several sheets match (e.g. two Beast Snagga Boyz units), ask which one.
2. In the Details table, replace the Hobby Status lozenge with the new stage, using exactly these texts and colours: `1 UNBUILT` neutral, `2 BUILT` blue, `3 PRIMED` yellow, `4 BATTLE READY` purple, `5 PARADE READY` green. The number prefix matters: the progress table sorts on this text.
3. If the user says the whole unit is at that stage, also update every Status cell in Models in this unit to match. If they name specific models, update only those rows, and set the unit's Hobby Status to the earliest stage among its models.
4. Do not add or change any labels. Moving a unit backwards (e.g. marked Battle Ready by mistake) works the same way: just set the lozenge.
5. Reply with the unit, its old and new stage, and a link.

## Finish

Reply with:
- Whose collection the pages went into
- Links to every page created
- Anything that could not be confirmed (stat, points, box version) and why
- A short reminder of what is left to fill in: photo, colours, paint recipe, chosen wargear

Write all content without em dashes.