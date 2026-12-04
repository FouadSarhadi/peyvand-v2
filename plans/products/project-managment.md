# Project management build plan

_Product reference: [Project management](https://samatoos.ir/project-managment/)_

## Product purpose

Manage independent projects, project users and permissions, tasks, deadlines, urgency, attachments, contacts, feedback, and progress reports. Kanban, scrum, gantt, and waterfall are views of the same project—not separate products.

## Primary users

- Project manager
- Team member/task assignee
- Project stakeholder
- Report viewer

## Core use cases

1. Create independent projects with members and permissions.
2. Create tasks with assignee, dates, urgency, attachments, and dependencies.
3. Manage the same tasks through kanban, scrum, gantt, and waterfall.
4. Record contacts, comments, feedback, and task rating.
5. Track blocked, overdue, and completed work.
6. Export project/member/task reports.

## Current baseline and gap

The project demo has four views, task editing, priority/deadline controls, filters, and CSV export. It needs independent project context, member permissions, richer task details, and relationships between task updates and reports.

## Domain data

- `Project`: id, name, description, manager, status, start/end dates
- `ProjectMember`: projectId, person, role, view/edit/assign/report permissions
- `Task`: projectId, title, assignee, start/due/follow-up dates, urgency, status, progress
- `TaskDependency`: predecessorId, successorId, type
- `TaskComment` / `TaskContact`: author, method, note, timestamp
- `TaskAttachment`: filename, type, size, uploader
- `TaskFeedback`: rating, reviewer, note
- `ProjectMetric`: completion, overdue, blocked, member workload

## Product-specific components

- `ProjectWorkspace`: project selector, identity, members, status, and metrics
- `TaskDetail`: dates, urgency, dependencies, attachments, contacts, feedback, and activity
- `ProjectMemberMatrix`: roles and task/report permissions
- `ProjectHealth`: overdue, blocked, completion, and workload indicators
- `ProjectReport`: consistent task/member export from the active project

## Business rules to demonstrate

- Switching views does not create a new task dataset.
- Users cannot edit or assign tasks beyond their project permissions.
- A blocked task remains visible in every view and report.
- Due/follow-up dates and urgency stay synchronized across views.
- Dependency warnings appear before a task can be completed prematurely.
- Reports always identify the active project and its members.

## Golden demo scenario

1. Create a second independent project and assign a member with limited permissions.
2. Add a task with an urgent deadline and attachment.
3. Add a dependency and show the premature-completion warning.
4. Record a call and a four-star task review.
5. Move the task through kanban and verify gantt/scrum/waterfall show the same state.
6. Export project and member workload reports.

## Implementation slices

1. Add independent project context and member permissions.
2. Add task detail, attachments, contacts, feedback, and dependencies.
3. Connect health metrics and exports to the active project.
4. Add tests for view consistency, permission restrictions, dependencies, and report accuracy.

## Acceptance criteria

- The same task updates are visible in every project view.
- Independent projects do not share members or tasks accidentally.
- Permission and dependency rules are enforced in UI actions.
- Exported reports match the active project data.

## Do not build

- CRM opportunities or BPMS instances as a substitute for projects
- Arbitrary PRINCE2/SAFe implementations just to increase feature count
- A separate task dataset for each view
- Real file storage or external communication services
