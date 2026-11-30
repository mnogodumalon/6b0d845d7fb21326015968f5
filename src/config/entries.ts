/**
 * entries — the plan's ENTRY pages as data (public-page-design, shape `entry`), generated from
 * plan + structure (`orchestrator/entries.py`).
 *
 * A page where a visitor makes ONE entry — feedback on the linked event's active question, a
 * registration through a workshop's door, a plain guest book — is not hand-built: its hook
 * (`@/lib/journey/pages/<Page>`) runs `usePublicEntry` with this spec, and everything the entry
 * carries besides the typed fields is decided here, never by a surface.
 */
import type { EntrySpec } from '@/lib/journey';

/** slug → the page's entry pattern. Empty when the plan has no such page. */
export const ENTRIES: Record<string, EntrySpec> = {
  "standort-melden": {
    "entity": "standorte",
    "fields": [
      {
        "key": "position",
        "required": true
      },
      {
        "key": "titel",
        "required": true
      },
      {
        "key": "strasse",
        "required": false
      },
      {
        "key": "hausnummer",
        "required": false
      },
      {
        "key": "postleitzahl",
        "required": false
      },
      {
        "key": "ort",
        "required": false
      },
      {
        "key": "beschreibung",
        "required": false
      },
      {
        "key": "melder_vorname",
        "required": false
      },
      {
        "key": "melder_nachname",
        "required": false
      },
      {
        "key": "melder_email",
        "required": false
      }
    ],
    "linkRef": null,
    "shownRef": "zweck",
    "subject": {
      "entity": "zwecke",
      "parentRef": null,
      "mode": "all",
      "conditions": [],
      "maxRecords": null,
      "title": "bezeichnung",
      "body": [
        "beschreibung"
      ],
      "scopedByDoor": false
    },
    "keyField": null,
    "deviceFields": [],
    "entries": null,
    "reads": {
      "zwecke": []
    }
  }
};
