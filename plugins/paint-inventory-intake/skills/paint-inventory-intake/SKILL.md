---
name: "paint-inventory-intake"
description: "Add or update hobby paints in the IronBEAR Paints database in Confluence from a paintRack export, a typed list or a photo, for Nicole, Jonathan or both of them (shared)."
---

# Paint inventory intake

Adds paints to the **Paints** database in the IronBEAR Confluence space, and updates paints that are already there. Input can be a paintRack CSV export, a typed or pasted list, or a photo of paint pots.

- Database: https://rasnetics.atlassian.net/wiki/spaces/IronBEAR/database/51839030 (content ID `51839030`, cloudId `rasnetics.atlassian.net`)
- Fields: Colour, Manufacturer, Range, Type, Airbrush Ready, Owner, Qty, Condition, Notes, Hex
- Views: All paints, By owner (a board), Restock (shows rows where Condition is Low or Dried out)

The **Paint Lines** database is the lookup table for Type and Airbrush Ready, one row per Manufacturer + Range:

- Database: https://rasnetics.atlassian.net/wiki/spaces/IronBEAR/database/51445881 (content ID `51445881`)
- Fields: Line, Manufacturer, Range, Default Type, Type exceptions, Airbrush Ready, Basis (Nicole / Manufacturer / Assumed), Source (a link), Notes
- A paint matches its line when its Manufacturer and Range are the same as the line's.

## Steps

1. **Read both databases first.** Use `getConfluenceContent` in CSV format on Paints and on Paint Lines. For Paints, note the snapshot token, the current rows and the 1-based row numbers.
2. **Work out the owner.** It can be Nicole, Jonathan or Shared. If the person says whose paints they are, use that. If they don't and it isn't obvious, ask once for the whole batch. Never guess.
3. **Turn each input paint into a row.** Use the field rules below. Take Type and Airbrush Ready from the matching Paint Lines row: start from Default Type, then apply any Type exceptions that fit the paint.
4. **Look for duplicates.** A paint is a duplicate when Manufacturer, SKU (kept in Notes as `SKU <code>`) and Owner all match an existing row. For a duplicate, increase that row's Qty with `edit_entry`; don't add a second row. If the existing row has no Hex and you find one, fill it in. A paint with no SKU counts as a duplicate when Manufacturer, Colour and Range all match.
5. **Handle new lines and open questions.** For any Manufacturer + Range not in Paint Lines, search the web: work out the line's Type and whether it airbrushes straight from the bottle. Add the line to Paint Lines with Basis `Manufacturer` if the maker's own material settles it, otherwise `Assumed`, and put the page you used in Source. Then ask everything still unresolved in one message: lines the search didn't settle, unreadable photo labels, and paints whose owner is unclear.
6. **Write the changes.** Use one `updateConfluenceContent` call for Paint Lines, if there are new lines, and one for Paints (see the API notes below).
7. **Read both databases back** and check the row counts and a sample of the new rows.
8. **Report back:** rows added, quantities increased, new lines added to Paint Lines, which of those are marked Assumed, and any paints left without a Hex.

## Field rules

- **Colour:** the paint name as printed. Keep a dual name like `Tawny Flesh / Scholar Flesh` as it is.
- **Manufacturer:** the brand, with these overrides:
  - Write `Army Painter`, never "The Army Painter".
  - Write `Citadel Classic` as `Citadel`, and set its Range to `Shade (Classic)`.
- **Range:** the product line from the export's Paint Class. When that's blank, use: Pro Acryl core → `Standard`, Pro Acryl MPAM → `Medium`, P3 → `Formula P3`, Cuttlefish Colors → `Standard`, Huge Miniatures → `Fluorescent`, Vallejo auxiliaries → `Auxiliary`.
- **Type and Airbrush Ready:** take these from Paint Lines (see step 3).
- **Owner:** see step 2.
- **Qty:** the count from the export, or 1.
- **Condition:** `Good` unless the person says otherwise. The other values are `Low` and `Dried out`, and those two feed the Restock view.
- **Notes:** `SKU <code>; <size>`, for example `SKU MPA-001; 22 ml`.
- **Hex:** the paint's colour as `#RRGGBB`. Use the maker's published value if there is one, otherwise a colour chart or cadetcraft.com. Values are approximate. Never guess from the name; leave it blank if no source has it. Leave mediums and varnishes blank.

## Paint Lines rules

- Airbrush Ready means the paint can go through an airbrush straight from the bottle.
- Basis values: **Nicole** (she or Jonathan confirmed it), **Manufacturer** (the maker's own material says so), **Assumed** (not checked yet).
- Paint Lines is the only source for Type and Airbrush Ready. Don't use values from memory or from earlier conversations.
- If Nicole or Jonathan corrects a value, update the Paint Lines row, set Basis to `Nicole`, and fix any Paints rows from that line that the correction affects.
- Huge Miniatures has two formulas: PNT SKUs are brush paints and AIR SKUs are airbrush paints. If an AIR paint comes in, add it as its own line.

## Confluence database API notes

- `updateConfluenceContent` needs `contentId`, `body.format: "csv"`, `body.value` (the edit envelope) and `body.context.content`. The call fails without `context.content`. The fields section of the current database CSV is enough for it.
- Envelope: `<metadata>` with header `operation_type,target,property,value`, then `<data>` with header `operation_type,entry_index,Colour,Manufacturer,Range,Type,Airbrush Ready,Owner,Qty,Condition,Notes,Hex`.
- To append rows, use `add_entry` with row numbers that continue on from the current last row.
- `edit_entry`: `""` leaves a cell unchanged and `NULL` clears it.
- `delete_entry`: number against the rows as they are before the batch, and list the deletes highest number first.
- Put quotes around any value that contains a comma or a quotation mark.
- If a call is rejected, fix it from the error and retry once. If it fails again, stop and report the error.