# Document archive build plan

_Product reference: [Document archive](https://samatoos.ir/documentation-system/)_

## Product purpose

Register, classify, code, version, secure, borrow, retrieve, and report organizational documents. This is a document-management and archive demo, not correspondence composition or ordinary inbox management.

## Primary users

- Document registrar
- Archive/librarian manager
- Unit/role permission manager
- Document borrower
- Auditor/report viewer

## Core use cases

1. Register one document or a batch of documents with type and classification.
2. Generate a dynamic or static document code.
3. Set folder, role, group, or user permissions.
4. Create and compare document versions.
5. Search and retrieve documents by metadata, code, classification, and access.
6. Borrow and return a document with due date and borrower history.
7. Export archive and loan reports.

## Current baseline and gap

The archive supports registration, classification, access labels, search, pagination, editing, version increments, and export. The next accuracy work should expose version history, real permission matrices, batch registration, and borrowing instead of adding more generic inbox features.

## Domain data

- `Document`: id, title, type, classification, folder, owner, code, status
- `DocumentVersion`: documentId, version, file metadata, note, createdBy, createdAt
- `CodePattern`: prefix, sequence, padding, static/dynamic behavior
- `Permission`: folder/documentId, subjectType, subjectId, view/add/edit/refer/move/delegate/delete
- `Loan`: documentId, borrower, borrowedAt, dueAt, returnedAt, status
- `ArchiveEvent`: registration, version, permission change, borrow, return

## Product-specific components

- `DocumentVersionTimeline`: version metadata, notes, and comparison
- `AccessMatrix`: folder/document permissions by user, group, role, or unit
- `BatchRegistration`: multiple rows with validation and generated codes
- `DocumentLoan`: borrower, due date, return action, and loan history
- `ArchiveReport`: counts by classification, status, permission, and overdue loan

## Business rules to demonstrate

- Dynamic codes remain unique after deletion and batch registration.
- Static codes are validated for duplicates before registration.
- A new version preserves previous versions and increments only once.
- Effective access is the most specific applicable permission, with denial taking precedence.
- A borrowed document cannot be borrowed again until returned.
- Overdue loans remain visible in reports and borrower history.

## Golden demo scenario

1. Register three engineering documents in one batch.
2. Show generated codes and edit one code pattern.
3. Grant the technical unit view/download access and a manager referral access.
4. Create version 2 of one document and compare its metadata with version 1.
5. Borrow the document for one week and attempt an invalid second loan.
6. Return it and export the archive/loan report.

## Implementation slices

1. Add version history and archive event data to existing document records.
2. Add access matrix and effective-permission evaluation.
3. Add batch registration and loan/return workflows.
4. Add tests for unique codes, version preservation, permissions, and loan rules.

## Acceptance criteria

- Version history survives edits and shows all previous versions.
- Permission changes affect visible actions consistently.
- Batch registration validates every row and produces unique codes.
- Loan state, due dates, and reports remain consistent after return.

## Do not build

- Correspondence composition or referral workflows
- Real file-upload/storage infrastructure
- A full online document editor
- Generic CRM customer permissions unrelated to document access
