# Meeting management build plan

_Product reference: [Meetings](https://samatoos.ir/meeting-management-system/)_

## Product purpose

Plan meetings, agenda, attendees and informed people, notifications, minutes and approvals, decisions with assignees, and progress reporting. The demo should center on a meeting lifecycle, not separate workflow/chat/kanban screens without a shared meeting record.

## Primary users

- Meeting secretary
- Meeting chair
- Attendee/informed person
- Decision/action assignee
- Manager/report viewer

## Core use cases

1. Schedule a meeting with topic, time, location, agenda, and attachments.
2. Add attendees and informed people, including external participants.
3. Send invitations, selective notifications, reminders, or cancellation notices.
4. Record attendance and prepare minutes.
5. Obtain attendee approval/signature status for the minutes.
6. Register decisions with one or more assignees and due dates.
7. Track decision progress, overdue work, and meeting reports.

## Current baseline and gap

Meeting workflow, agenda/attendee/minute records, action board, chat, and reports are present. They need a shared meeting workspace that connects invitations, attendance, minutes approval, and decision execution.

## Domain data

- `Meeting`: id, subject, category, time, location, organizer, status, relatedProject/risk
- `AgendaItem`: meetingId, order, topic, presenter, duration, attachment
- `Participant`: meetingId, person, role, attendee/informed, response, attendance
- `Notification`: meetingId, recipients, type, scheduledAt, status
- `Minutes`: meetingId, notes, approvals, finalizedAt, attachment
- `Decision`: meetingId, text, assignees, dueDate, status, progress, evidence
- `MeetingReport`: attendance, approvals, completion, overdue decisions

## Product-specific components

- `MeetingWorkspace`: subject, agenda, participants, minutes, decisions, and status in one record
- `InvitationPanel`: attendee/informed selection, notifications, reminders, and cancellation
- `AttendanceMinutesEditor`: present/absent lists, notes, approvals, and finalization
- `DecisionTracker`: multiple assignees, due dates, progress, and evidence
- `MeetingComparison`: attendance and decision completion across meetings

## Business rules to demonstrate

- Informed people receive information but are not counted as required attendees.
- Attendance and minutes approval are separate states.
- Finalized minutes become read-only except for creating a new revision.
- A decision can have multiple assignees and completes only when all required actions complete.
- Cancellation preserves the meeting record and notification history.
- Meeting reports use actual participant and decision states.

## Golden demo scenario

1. Open a quarterly performance meeting with agenda and attachments.
2. Add an external informed person and send selective invitations.
3. Record two attendees present and one absent.
4. Finalize minutes after attendee approvals.
5. Assign one decision to two people with different due dates.
6. Complete one action and show the decision as partially complete.
7. Compare completion and overdue decisions in the meeting report.

## Implementation slices

1. Link current agenda, participant, minutes, and decision data by meeting ID.
2. Add workspace, attendance/minutes approval, and notification history.
3. Connect multi-assignee decisions to the existing action board and reports.
4. Add tests for informed-person rules, approval/finalization, cancellation, and decision progress.

## Acceptance criteria

- All meeting tabs display the same meeting ID and current state.
- Finalized minutes cannot be edited without a new revision.
- Decision progress updates correctly for multiple assignees.
- Reports distinguish attendance, minute approvals, and decision completion.

## Do not build

- A full calendar application unless separately justified
- Real SMS/email delivery
- A generic project board disconnected from meeting decisions
- A second meeting record per module
