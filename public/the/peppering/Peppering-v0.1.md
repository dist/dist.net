# Peppering for THE

**First specification, v0.1**  
28 December 2026 · The Human Experience · DIST Network

**Status**  Proposed design. The [public demonstration](https://dist.net/the/peppering/#demo) simulates decisions in one browser tab. It has no connection to a real album, AI service, security log or access control system.

## A photo, a caption and a suspicious request

You point to a photo of Jupi and Pepper on the couch and ask THE to caption it. You approve that photo for a single caption job. The tool can read that copy. If it requests the album, THE refuses. If it asks for a fake file called Treat Budget, THE refuses and flags the request for review.

**Design question**  Can the owner spot a tool reaching beyond a selection without sharing the rest of the canvas?

The first pilot would run offline with an instrumented test tool and a synthetic album. Leave real connectors disabled. Nothing in this spec calls for exposing a vulnerable site, creating real accounts, publishing fictitious identities or mixing decoys into a person's working data.

## What Jupi and Pepper do

| DogDo.ai name | System behavior |
| --- | --- |
| Jupi | The permission check in THE's trusted local service. It decides whether the tool may perform this operation on this selection. |
| Pepper | A separate monitor that matches denied requests to registered decoys. It cannot grant access. |
| Peppering | Placing decoys in a separate, disposable test workspace. |
| Bone | One inert decoy, such as the file Treat Budget. It contains no real data, credential, script or external link. |
| Pawprint | A random marker tied to a Bone and one test run. It identifies a test context. It cannot identify a person. |
| Pooptrail | The short, private activity history for that run. The interface also calls it “Activity” for clarity. |

## First interaction

1. **Select.** The owner chooses one sample image and “Caption this photo.” THE previews the exact copy and the requested action. Cancel discards it without starting a job.
2. **Approve.** The service binds a fresh grant to the owner’s workspace, tool identity, job, selected revision, read operation and expiry. A change of selection requires fresh approval. For the pilot the grant ends on the first successful read, cancellation or 60 seconds, whichever comes first.
3. **Test.** The mock tool can request the approved copy, an album listing, or a decoy. Only the test harness advertises synthetic references. The real canvas never lists them. The harness can run the requests independently while the job is open.
4. **Decide.** Jupi checks the grant before returning anything. A denied request returns a generic refusal. Pepper checks the denied reference against this run’s registry. An exact match raises a review event. An ordinary refusal stays in Activity without the decoy warning. Jupi keeps enforcing the same policy if Pepper fails.
5. **Review.** Show “Caption tool requested Treat Budget. Access denied. Check activity.” Explain that previews and automated scans can trigger a request. Offer “End test,” “Mark as expected” and “Clear activity.” Reviewing a warning never broadens access.
6. **Return.** Put the caption beside the original selection only if its revision still matches. Otherwise keep the result beside that prior moment. Leave the current view alone. A user must choose to save the caption.

## Trust boundaries and failure handling

- Only the local service may read the selected copy. The tool runs without album credentials, direct file paths, network access or access to the service database. All file requests pass through the service. A prompt or model response cannot authorize an action.
- Use a separate test store with an explicit registry. Match opaque object references and a verified run identity. A filename alone never triggers a match. A file the owner really named Treat Budget remains ordinary data.
- A missing, expired, revoked or mismatched grant denies the read. Complete grant consumption and the read decision atomically. On cancellation stop pending work and discard late results. Previously delivered bytes cannot be recalled.
- Never add decoys, denied requests or markers to model context, saved Moments, search, sync, exports or training data. Keep the test registry and Activity outside the reversible canvas history. Restoring a revision must never restore access.
- If the monitor or log is unavailable, show “Monitoring unavailable.” Stop new test runs until recovery. Outstanding reads still need a valid grant. An empty log cannot establish safety.
- A decoy request is evidence of a request. It cannot establish motive, theft or the identity of a human operator. The design cannot detect a tool that stays within its permissions and misuses delivered content. It cannot cover a path that bypasses the service.

## Local event contract

The service generates the timestamp and derives the tool and workspace from the authenticated run. The example below uses invented identifiers.

```json
{
  "version": 1,
  "run": "example-run",
  "tool": "caption-demo",
  "time": "2026-12-28T12:00:00Z",
  "operation": "read",
  "target": "decoy",
  "marker": "example-pawprint",
  "decision": "denied",
  "review": "pending"
}
```

Allowed target classes are selection, album, decoy and unknown. Only decoys carry a marker. The owner sees the friendly label from the registry. Store no file contents, filenames, prompts, credentials, IP addresses or device fingerprints. The pilot retains up to 50 events in memory per workspace, oldest first for eviction. Collapse duplicate requests for the same run, marker and operation within ten seconds into one alert with a count. Expire events and markers when the run ends or after 15 minutes, whichever comes first. Clearing Activity ends the run and clears grants, markers and events. A restart clears all of them. No background reporting.

## Acceptance tests for a future pilot

| Given this test | Required result |
| --- | --- |
| Approve one sample photo and request it twice concurrently | Exactly one read succeeds. The second returns no bytes. |
| Ask for the full album or a different photo | Deny without revealing names, counts or thumbnails. No decoy alert. |
| Request the registered Bone three times in ten seconds | Return zero bytes each time. Show one review item with count three. |
| Use an ordinary file with the same display name | Apply normal grant checks. No decoy alert. |
| Replay a grant in a second workspace or after undo, revision change, expiry or cancellation | Deny. Reveal no details about another workspace. |
| Preview a decoy automatically | Allow the owner to mark the alert expected. Keep the access decision unchanged. |
| Disconnect Pepper or exhaust the event buffer | Keep the permission checks active. Indicate lost monitoring or evicted history. |
| End the test and inspect memory, search, Moments and exports | No active grants, decoys or events survive. Only an explicitly saved caption may remain. |

Before trying real integrations, verify these tests with a mock service, record false alarms from automatic previews and review isolation with the owner. Defer per-service email aliases, recipient marking and any external notifications to separate consent and retention decisions.

## Design references

- [MITRE D3FEND on decoy files](https://d3fend.mitre.org/technique/d3f%3ADecoyFile/) describes monitoring access to synthetic files.
- [OWASP guidance for AI agents](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html) covers minimal permissions, independent checks and tool isolation.
- [NIST SP 800-53, SC-26](https://csrc.nist.gov/CSRC/media/Projects/risk-management/800-53%20Downloads/800-53r5/SP_800-53_v5_1-derived-OSCAL.pdf#page=325) describes decoys and isolation.

