# BPMS build plan

_Product reference: [BPMS](https://samatoos.ir/bpms/)_

## Product purpose

Design organizational forms and workflows without code, publish them, execute process instances, and analyze process performance. Form design and workflow design are already present; execution must become a first-class use case.

## Primary users

- Process/form designer
- Process publisher/administrator
- Requester
- Approver/task assignee
- Process owner/analyst

## Core use cases

1. Design a form with typed fields, validation, options, and schema export.
2. Design and version a workflow with tasks, decisions, notifications, and branches.
3. Publish a form/workflow version for users.
4. Submit a form and start a process instance.
5. Approve, return, resubmit, and complete assigned tasks.
6. Monitor current node, assignee, elapsed time, SLA, and instance history.
7. Compare process versions and export process reports.

## Current baseline and gap

The current demo supports form editing, workflow cloning/node management, validation, and reports. It lacks the central BPMS execution loop: submitted form → process instance → assigned task → decision → history → process metrics.

## Domain data

- `FormDefinition`: id, version, fields, validation, publication status
- `WorkflowDefinition`: id, version, nodes, branches, assignments, SLA
- `ProcessInstance`: id, definitionVersion, requester, currentNode, status, startedAt, dueAt
- `ProcessTask`: instanceId, nodeId, assignee, action, status, elapsedTime
- `ProcessEvent`: submit, approve, return, resubmit, complete, actor, timestamp
- `ProcessMetric`: cycle time, overdue count, completion rate, workload by role

## Product-specific components

- `ProcessInstanceMonitor`: running/completed/returned instances and current status
- `ProcessTaskActions`: approve, return, resubmit, complete with comments
- `ProcessHistory`: chronological execution history
- `ProcessVersionPanel`: published/draft versions and instance counts
- `ProcessMetrics`: cycle time, SLA, workload, and completion reports

## Business rules to demonstrate

- A published definition has an immutable version used by new instances.
- Editing a definition creates a new draft version rather than changing running instances.
- A returned instance moves back to the requester and preserves history.
- SLA is calculated from instance start/current node deadlines.
- Completed instances become read-only but remain reportable.
- Export identifies definition version and instance history.

## Golden demo scenario

1. Publish purchase-form version 3 and purchase-workflow version 2.
2. Submit a purchase request for a laptop.
3. Show the instance at manager review with its assignee and SLA.
4. Return it for a missing quotation; the requester adds the attachment and resubmits.
5. Approve the manager and finance tasks and complete the instance.
6. Compare cycle time and returned-instance count in the process report.

## Implementation slices

1. Add definition versions and process-instance data derived from existing form/workflow definitions.
2. Add instance list, current-node actions, and history.
3. Add SLA/process metrics and report export.
4. Add product assertions for return/resubmit, version isolation, and completed-instance read-only behavior.

## Acceptance criteria

- A form submission creates a process instance without duplicating the workflow definition.
- Returned and resubmitted tasks retain the same instance ID and history.
- Running instances keep their original definition version after editing a draft.
- Reports use instance data rather than unrelated performance figures.

## Do not build

- A generic inbox or CRM pipeline as a substitute for process execution
- External process engines or backend services
- Arbitrary BPMN features not needed by the demonstrated scenarios
- A new form builder when the existing builder can be extended
