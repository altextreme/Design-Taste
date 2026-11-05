# Selection log format

`selection-log.jsonl` is an append-only file of JSON lines, one per eval task. Each entry records which reference files the agent loaded before generating a piece, so selection quality can be audited against the brief's expected and poison file sets.

## Fields

| Field | Type | Description |
|---|---|---|
| `ts` | ISO 8601 string | When the entry was written. |
| `brief` | string | The brief id from `briefs.json`, or a one-line summary for ad-hoc tasks. |
| `classification` | string | Deliverable type from workflow step 0 (e.g. "composed piece", "interface", "email"). |
| `files_loaded` | string[] | Basenames of every reference file the agent opened (e.g. `["typography.md","composition-and-structure.md"]`). |
| `arm` | string | Optional. The eval arm label if running a multi-arm comparison. |
| `model` | string | Optional. Model identifier if known. |

Do not clear the file between runs; each entry is self-contained. Parse with any JSONL reader or `jq -s '.' evals/selection-log.jsonl`.
