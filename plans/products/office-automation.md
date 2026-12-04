# Office automation build plan

_Product reference: [Office automation](https://samatoos.ir/office-automation/)_

## Product purpose

Manage internal and external correspondence, referrals, deadlines, urgency, confidentiality, document tracking, and archive. The demo must feel like a correspondence system, not a collection of unrelated enterprise widgets.

## Primary users

- Letter writer
- Secretary/cartable operator
- Referring manager
- Recipient/action owner
- Archivist/auditor

## Core use cases

1. Draft an internal or external letter with recipients, attachments, urgency, and confidentiality.
2. Register a static or dynamic letter number and response deadline.
3. Refer the letter to a person/role, with optional copy recipients and instructions.
4. Track viewed, referred, returned, completed, and archived history.
5. Manage a multi-role dashboard with separate inboxes and pending actions.
6. Retrieve the completed letter from the archive with its full history.

## Current baseline and gap

Create-doc, inbox, dashboard, workflow, and archive are functional, but they do not yet demonstrate one letter moving through the full lifecycle. The next work should connect these existing features rather than add more unrelated modules.

## Domain data

- `Letter`: id, type, subject, body, sender, recipients, attachments, urgency, confidentiality, deadline, status
- `LetterNumber`: prefix, sequence, pattern, registration date
- `Referral`: sender, recipient, instruction, deadline, copied recipients
- `LetterEvent`: viewed, referred, returned, completed, archived, actor, timestamp, note
- `Cartable`: role, pending, overdue, completed counts

## Product-specific components

- `LetterComposer`: focused correspondence editor, not a generic rich-text editor
- `LetterRegistration`: numbering pattern, urgency, confidentiality, response deadline
- `ReferralPanel`: recipient, copied recipients, instruction, deadline, and referral note
- `LetterTimeline`: view/refer/return/complete/archive history
- `RoleCartable`: role-specific pending, overdue, and completed work

## Business rules to demonstrate

- Internal and external letters have different recipient metadata.
- A letter cannot be referred without a recipient and registered number.
- Confidentiality and urgency remain visible in every detail view.
- Returned letters retain their previous referral history.
- Completed letters can be archived with their attachments and timeline.
- Dashboard counts change when a letter is referred, completed, or archived.

## Golden demo scenario

1. Create an external letter to a municipality.
2. Mark it urgent and confidential; attach a PDF.
3. Register `LET-014` with a three-day response deadline.
4. Refer it to the technical manager and copy the finance unit.
5. Show the manager viewing and returning it for correction.
6. Resubmit, complete, and archive it.
7. Open the archived record and show the complete timeline and updated dashboard counts.

## Implementation slices

1. Connect create-doc records to a letter entity and registration/numbering.
2. Add referral, urgency, confidentiality, and timeline to the letter detail.
3. Add returned/resubmit/complete/archive transitions and cartable updates.
4. Verify standalone and full-build behavior, search, export, and mobile/RTL layout.

## Acceptance criteria

- The golden scenario works without manually recreating data in separate views.
- Every transition updates the same letter record and timeline.
- Existing inbox filtering, pagination, read state, and archive search still work.
- No dead action appears in the letter workflow.

## Do not build

- A general-purpose word processor
- Real mail/SMS integration
- A separate CRM or project-management workflow
- A second archive unrelated to the correspondence record
