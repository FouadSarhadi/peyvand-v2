# Personnel build plan

_Product reference: [Personnel](https://samatoos.ir/personal-system/)_

## Product purpose

Manage employee base data, leave and mission requests, overtime/remote work, loans and assistance, attendance/worktime, contracts, and payslips. This is an operational personnel/payroll demo, not the broader HR lifecycle demo.

## Primary users

- Employee
- Direct manager
- Personnel officer
- Payroll officer

## Core use cases

1. Maintain employee identity, job information, contract, and leave balance.
2. Submit leave, mission, overtime, remote-work, assistance, and loan requests.
3. Review monthly attendance, worktime, leave, mission, and overtime totals.
4. Generate a payslip from contract and worktime data.
5. Review deductions, benefits, loan installments, and net payment.
6. Export employee and payroll reports.

## Current baseline and gap

Personnel forms, performance data, employee records, and contracts are present. The main gap is an employee-centered operational view that connects worktime and contract values to a realistic payslip and leave balance.

## Domain data

- `Employee`: id, identity, job, unit, manager, hireDate, baseSalary, leaveBalance
- `Contract`: employeeId, type, start/end dates, salary, benefits, workSchedule
- `Attendance`: employeeId, month, presentDays, leaveHours, missionHours, overtimeHours, remoteHours
- `PersonnelRequest`: employeeId, type, dates, amount/hours, status, approvals
- `Payslip`: employeeId, month, gross, benefits, deductions, loanInstallment, net
- `Loan`: employeeId, principal, installments, paidInstallments, remaining

## Product-specific components

- `EmployeePayrollProfile`: identity, contract, leave balance, worktime, and payslip tabs
- `WorktimeCalendar`: monthly attendance, leave, mission, overtime, and remote-work entries
- `PayslipCalculator`: gross, benefits, deductions, installments, and net payment
- `PersonnelRequestPanel`: request type, dates/hours, approval status, and linked balance
- `LoanLedger`: principal, installments, payments, and remaining balance

## Business rules to demonstrate

- Approved leave reduces the correct leave balance.
- Overtime and remote work are reported separately from ordinary attendance.
- Payslip values derive from the selected employee, contract, and month.
- Net payment = gross + benefits − deductions − loan installment.
- Loan installments reduce the remaining balance after payment.
- Personnel reports use the same employee/month as the payslip.

## Golden demo scenario

1. Open an employee profile with contract and remaining leave.
2. Submit two days of approved leave and four hours of overtime.
3. Verify leave balance and monthly worktime update.
4. Generate the monthly payslip with benefits and one loan installment.
5. Verify gross, deductions, installment, and net values.
6. Export the employee payroll report.

## Implementation slices

1. Link current employee records, requests, and attendance by stable employee ID.
2. Add worktime/leave-balance views and payroll profile.
3. Add payslip and loan calculations.
4. Add tests for leave balance, net-pay math, loan balance, and export consistency.

## Acceptance criteria

- Personnel data stays distinct from HR recruitment/offboarding workflows.
- Leave, worktime, payslip, and loan views use the same employee and month.
- Calculations update after an approved request or payment.
- Payroll export matches the displayed values.

## Do not build

- Recruitment, retirement, HSE, or organizational case management
- Real attendance-device drivers or payment transfers
- A second HR service-history model
- Payroll formulas unrelated to the displayed demo data
