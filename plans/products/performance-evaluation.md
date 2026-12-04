# Performance evaluation build plan

_Product reference: [Module catalog](https://samatoos.ir/#modules)_

## Product purpose

Run an evaluation cycle using weighted KPIs, targets, evidence, self-review, manager review, final scoring, and development actions. This is not just a performance dashboard; it must show how an evaluation result is calculated and approved.

## Primary users

- Employee/self-reviewer
- Direct manager/evaluator
- HR evaluation administrator
- Training/development owner

## Core use cases

1. Create an evaluation cycle and select the employee/team and period.
2. Define KPI weights, targets, actuals, and evidence.
3. Complete self-review scores and comments.
4. Complete manager scores and review comments.
5. Calculate and approve the final weighted result.
6. Create a training/development plan from weak KPIs.
7. Compare cycles and export the evaluation report.

## Current baseline and gap

The current evaluation demo has review forms, period performance data, editable goals, an evaluation workflow, and training presets. It lacks a weighted scorecard with evidence, distinct self/manager scores, and a reproducible final calculation.

## Domain data

- `EvaluationCycle`: id, employeeId, period, status, selfDeadline, managerDeadline
- `Kpi`: cycleId, title, category, weight, target, actual, unit
- `EvaluationScore`: kpiId, selfScore, managerScore, selfComment, managerComment, evidence
- `EvaluationResult`: weightedTotal, grade, reviewer, approvedAt
- `TrainingNeed`: kpiId, gap, course, owner, dueDate, status
- `EvaluationComparison`: employee/team/cycle totals and trend

## Product-specific components

- `EvaluationScorecard`: weighted KPI table with targets, actuals, evidence, and both score columns
- `EvaluationCyclePanel`: employee, period, deadlines, and review status
- `WeightedResult`: total calculation, grade, validation, and approval
- `TrainingPlan`: weak-KPI selection and development actions
- `EvaluationComparison`: employee/team/cycle comparison and export

## Business rules to demonstrate

- KPI weights must total exactly 100% before submission.
- Self and manager scores remain separate and accept values from 0 to 100.
- Final result is calculated from manager score × KPI weight, not an arbitrary composite.
- Evidence remains linked to its KPI.
- Approved results become read-only unless a revision is created.
- Training actions can be linked to weak KPIs without changing the approved score.

## Golden demo scenario

1. Create an annual evaluation with three KPIs weighted 50/30/20.
2. Enter targets, actuals, evidence, and self-scores.
3. Enter manager scores and verify the weighted total updates.
4. Attempt submission with weights totaling 90% and show the validation error.
5. Correct the weights, approve the result, and show the grade.
6. Create a training action for the weakest KPI and export the evaluation.

## Implementation slices

1. Add evaluation cycles, weighted KPI rows, evidence, and separate self/manager scores.
2. Add weighted-total calculation, validation, and approval.
3. Add training actions and comparison/export.
4. Add tests for weight validation, score bounds, calculation, approval lock, and training linkage.

## Acceptance criteria

- The displayed result is reproducible from the scorecard values.
- Self and manager inputs are never overwritten by one another.
- Invalid weights or scores cannot be approved.
- Training actions do not change the approved result.

## Do not build

- Generic performance charts as a substitute for an evaluation cycle
- Unexplained 360-degree or AI-scoring features
- Payroll calculations belonging to the personnel demo
- Arbitrary KPI libraries unrelated to the displayed evaluation
