# paint-inventory-intake

Add or update hobby paints in the Paints database of the IronBEAR Confluence
space, for Nicole's, Jonathan's and shared paints.

## What's in here

One skill, `skills/paint-inventory-intake/`, which:

- Takes a paintRack CSV export, a typed list or a photo of paint pots
- Sets Type and Airbrush Ready from the Paint Lines database (one row per
  manufacturer and range)
- Searches for product lines it hasn't seen and adds them to Paint Lines
- Increases Qty for paints already in the database instead of adding a
  second row

## Requirements

- The Atlassian connector, signed in to an account that can view and edit the
  IronBEAR space on rasnetics.atlassian.net
- Web search, for product lines not yet in Paint Lines

The database IDs are listed in `skills/paint-inventory-intake/SKILL.md`.
