"""Generate the fictional "Kaveri Analytics Employee Handbook" used as the RAG corpus in Parts 9–10.

Writes static/data/handbook/<doc_id>.md (one policy per file, '##' sections) and
static/data/handbook_eval.csv (questions with reference answers, source doc/section, answerable flag).

Kaveri Analytics is an invented company (Chennai HQ, offices in Bengaluru and Pune); all policies are fictional.
Run:  python3 scripts/data/make_handbook.py
"""
from __future__ import annotations

import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "static" / "data" / "handbook"

DOCS: dict[str, str] = {
    "leave-policy": """# Leave Policy

Applies to all full-time employees of Kaveri Analytics in India. Last revised: April 2026.

## Leave types and entitlement
- **Casual leave (CL):** 12 days per calendar year, credited on 1 January. CL cannot be carried forward and lapses on 31 December.
- **Sick leave (SL):** 10 days per calendar year. Sick leave of more than 2 consecutive days needs a medical certificate uploaded to HRMS.
- **Earned leave (EL):** 18 days per year, accrued at 1.5 days per completed month of service. Up to 30 days of EL can be carried forward to the next year; anything above 30 days lapses.
- **Maternity leave:** 26 weeks of paid leave for the first two children, as per the Maternity Benefit Act.
- **Paternity leave:** 10 working days, to be taken within 3 months of the child's birth or adoption.
- **Bereavement leave:** 5 working days on the death of an immediate family member.

## New joiners and probation
During the 6-month probation period, casual leave is credited pro-rata from the date of joining. Earned leave accrues from the first month but can be used only after probation is completed.

## Applying for leave
Planned leave (CL or EL) must be applied for in HRMS at least 3 working days in advance and approved by the reporting manager. Unplanned sick leave should be informed to the manager by 10 am on the day of absence and applied for in HRMS within 2 working days of returning.

## Leave encashment
Up to 15 days of unused earned leave can be encashed once a year in March, at the basic salary rate. Earned leave balance is also encashed at full and final settlement when an employee leaves (see the Exit Policy).
""",
    "work-from-home": """# Hybrid Work and Work-from-Home Policy

Last revised: January 2026.

## Hybrid schedule
Kaveri Analytics follows a hybrid model: employees work from the office at least 3 days a week (Tuesday, Wednesday and Thursday are the default team days). Teams may agree on different days with their manager's approval.

## Full-week work from home
Up to 2 full weeks of work from home per quarter can be requested in HRMS with manager approval. Longer arrangements (for example, for medical reasons) need approval from HR and the department head.

## Equipment and allowances
- Every employee receives a company laptop. A second monitor can be requested through the IT helpdesk.
- An internet reimbursement of ₹1,000 per month is paid through payroll to all employees on the hybrid schedule; no bills are required.
- A one-time home-office allowance of ₹5,000 (for a chair or desk) is available after probation; claim it with the invoice within 60 days of purchase.

## Working hours
Core collaboration hours are 11 am to 4 pm IST. Employees must be reachable on Teams during core hours whether at home or in the office.
""",
    "travel-expense": """# Travel and Expense Policy

Last revised: March 2026.

## Approvals
All business travel must be pre-approved in the Travel portal by the reporting manager. International travel also needs approval from the department head and the CFO.

## Travel class by grade
| Grade | Air travel | Train travel |
|---|---|---|
| G1–G3 | Economy | 3AC |
| G4–G5 | Economy (premium economy for flights over 6 hours) | 2AC |
| G6 and above | Business for flights over 4 hours, otherwise economy | 1AC |

## Hotels and per diem
- Hotel limits per night: ₹7,000 in metro cities (Mumbai, Delhi NCR, Bengaluru, Chennai, Hyderabad, Kolkata, Pune) and ₹4,500 elsewhere.
- Per diem for meals and local transport: ₹2,500 per day in metro cities and ₹1,800 per day elsewhere. Per diem is paid without bills.
- Local cab rides between home and the airport or station are reimbursed at actuals with receipts.

## Claims
Expense claims must be submitted in the Expense portal within 30 days of returning from the trip, with receipts for every item except per diem. Claims submitted after 30 days need the department head's approval; claims after 90 days are not reimbursed. Approved claims are paid with the next monthly salary.

## Not reimbursable
Alcohol, personal entertainment, traffic fines, upgrades not allowed for your grade, and expenses for accompanying family members.
""",
    "it-security": """# IT and Information Security Policy

Last revised: February 2026.

## Accounts and passwords
- Passwords must be at least 14 characters long and must not be reused across systems. Use the company password manager.
- Multi-factor authentication (MFA) is mandatory for email, VPN, HRMS and all cloud consoles.
- Never share your password or MFA codes with anyone, including the IT team.

## Devices
- Only company-managed laptops may access client data. Personal devices may access email and Teams through the approved mobile app only.
- USB storage devices are blocked on company laptops. Use the approved file-sharing service to exchange files.
- A lost or stolen laptop or phone must be reported to the IT helpdesk and your manager within 2 hours, so that the device can be wiped remotely.

## Data classification
Data is classified as Public, Internal, Confidential or Restricted. Client datasets are Restricted by default: they must stay in approved client environments and must never be uploaded to personal accounts or public AI tools.

## Use of AI tools
Employees may use the company-approved AI assistant for work. Confidential or Restricted data may be used only in the approved enterprise AI tools, never in free consumer chatbots. AI-generated code and content must be reviewed by the employee before use.

## Reporting incidents
Report suspected phishing emails with the "Report phishing" button in Outlook. Report any other security incident to security@kaveri-analytics.example or the IT helpdesk immediately.
""",
    "code-of-conduct": """# Code of Conduct

Last revised: January 2026.

## Gifts and hospitality
Employees may accept gifts from clients or vendors only if their value is below ₹2,000 and they are not cash or cash equivalents. Gifts above ₹2,000 must be declined or declared to the Ethics team within 7 days.

## Conflicts of interest
Any outside employment, directorship or significant investment in a client, vendor or competitor must be declared in HRMS before it starts. Freelance work for other companies requires written approval from HR.

## Respectful workplace
Kaveri Analytics has zero tolerance for harassment and discrimination. Complaints of sexual harassment are handled by the Internal Committee (IC) under the POSH Act; the IC can be contacted at ic@kaveri-analytics.example. Complaints are investigated confidentially and retaliation against complainants is a disciplinary offence.

## Whistleblowing
Concerns about fraud, bribery or other misconduct can be reported anonymously through the Ethics hotline or ethics@kaveri-analytics.example. Reports are reviewed by the Audit Committee.
""",
    "performance-review": """# Performance and Promotion Policy

Last revised: April 2026.

## Review cycles
Performance is reviewed twice a year: a mid-year check-in in October and the annual review in April. Goals are set in HRMS within the first 30 days of each cycle.

## Ratings
Employees are rated on a 5-point scale: 1 (does not meet expectations), 2 (partially meets), 3 (meets), 4 (exceeds) and 5 (outstanding). Ratings are calibrated across teams by the department leadership.

## Increments and promotions
Annual salary increments are effective from 1 July and depend on the annual rating. Employees are eligible for promotion after at least 18 months in their current grade and an annual rating of 4 or above.

## Performance improvement plan
An employee rated 1 may be placed on a Performance Improvement Plan (PIP) of 60 days with clear, measurable goals and fortnightly check-ins with the manager and HR.
""",
    "payroll-benefits": """# Payroll and Benefits

Last revised: April 2026.

## Salary payment
Salaries are credited on the last working day of each month. Payslips and the annual Form 16 are available in HRMS. Tax-saving investment declarations must be submitted in HRMS by 15 May, and proofs by 31 January.

## Provident fund and gratuity
The company contributes 12% of basic salary to the Employees' Provident Fund (EPF), matching the employee's contribution. Gratuity is payable after 5 years of continuous service, as per the Payment of Gratuity Act.

## Health insurance
All employees are covered by a family floater health insurance policy of ₹5 lakh per year, covering the employee, spouse and up to two children. Parents can be added at the employee's cost during the annual enrolment window in July. An annual health check-up is free for employees aged 30 and above.

## Other benefits
- Mobile phone reimbursement of ₹800 per month for grades G4 and above.
- Meal cards of ₹2,200 per month (tax-free as per rules) for employees who opt in.
- An employee referral bonus of ₹50,000 is paid when a referred candidate completes 3 months of service.
""",
    "learning-development": """# Learning and Development Policy

Last revised: May 2026.

## Learning budget
Each employee has a learning budget of ₹40,000 per financial year (April to March) for courses, books, conferences and certifications. Unused budget does not carry forward.

## Certifications
Fees for approved certifications (for example cloud, data or security certifications) are reimbursed in full after the employee passes the exam. Fees for failed attempts are not reimbursed. Certification costs count against the yearly learning budget.

## Learning days
Employees can take up to 5 paid learning days per financial year to attend courses or conferences, in addition to their leave entitlement. Learning days must be approved by the manager in HRMS.

## Retention clause
If an employee leaves within 12 months of a company-sponsored course or certification costing more than ₹1,00,000, the cost must be repaid on a pro-rata basis.
""",
    "onboarding": """# Onboarding Guide

Last revised: June 2026.

## Before day one
New joiners receive an HRMS login and a checklist of documents to upload: education certificates, relieving letter from the previous employer, identity and address proof, and bank details for salary credit.

## First week
- Day 1: laptop handover and IT security induction (mandatory), access to email, Teams and HRMS.
- Day 2: HR induction covering policies, benefits and the code of conduct.
- Every new joiner is assigned an onboarding buddy from their team for the first 30 days.
- Mandatory e-learning modules — information security, POSH awareness and the code of conduct — must be completed within 15 days of joining.

## Probation
The probation period is 6 months. Confirmation depends on a review by the reporting manager; probation can be extended once by up to 3 months. The notice period during probation is 15 days.
""",
    "exit-policy": """# Exit Policy

Last revised: March 2026.

## Resignation and notice period
Resignations are submitted in HRMS. The notice period is 60 days for grades G1–G5 and 90 days for G6 and above (15 days during probation). The notice period can be shortened at the manager's discretion, or bought out by paying basic salary for the remaining days.

## Handover and clearance
Employees must complete a handover plan agreed with their manager and return the laptop, ID card and any other company assets on the last working day. IT access is disabled at the end of the last working day.

## Full and final settlement
The full and final settlement — including salary for days worked, earned leave encashment (up to 30 days at basic salary) and any reimbursements due — is paid within 45 days of the last working day. The relieving letter and experience letter are issued along with the settlement.
""",
    "it-helpdesk": """# IT Helpdesk and Support

Last revised: February 2026.

## How to get help
Raise a ticket in the IT helpdesk portal or email helpdesk@kaveri-analytics.example. For urgent issues that stop you working (for example, a laptop that will not start), call the helpdesk extension 4357 between 8 am and 10 pm IST on working days.

## Response times
| Priority | Example | First response | Target resolution |
|---|---|---|---|
| P1 – critical | laptop dead, account locked out | 30 minutes | 4 hours |
| P2 – high | VPN not connecting, software crashing | 2 hours | 1 working day |
| P3 – normal | new software request, second monitor | 1 working day | 5 working days |

## Software requests
Software not on the approved catalogue needs a business justification and approval from the manager and the security team. Typical approval time is 5 working days.
""",
}

EVAL = [
    # question, reference answer, doc_id, section, answerable
    ("How many casual leaves do I get in a year?", "12 days of casual leave per calendar year, credited on 1 January.", "leave-policy", "Leave types and entitlement", True),
    ("Can I carry forward my unused earned leave?", "Yes, up to 30 days of EL can be carried forward; anything above 30 lapses.", "leave-policy", "Leave types and entitlement", True),
    ("How much paternity leave is allowed?", "10 working days, taken within 3 months of the child's birth or adoption.", "leave-policy", "Leave types and entitlement", True),
    ("When do I need a medical certificate for sick leave?", "For sick leave of more than 2 consecutive days.", "leave-policy", "Leave types and entitlement", True),
    ("How far in advance should planned leave be applied?", "At least 3 working days in advance in HRMS.", "leave-policy", "Applying for leave", True),
    ("Can I use earned leave during probation?", "EL accrues from the first month but can be used only after probation is completed.", "leave-policy", "New joiners and probation", True),
    ("How many days a week must I work from the office?", "At least 3 days a week; Tuesday to Thursday are the default team days.", "work-from-home", "Hybrid schedule", True),
    ("Is there an internet allowance for working from home?", "Yes, ₹1,000 per month through payroll, no bills required.", "work-from-home", "Equipment and allowances", True),
    ("What are the core collaboration hours?", "11 am to 4 pm IST.", "work-from-home", "Working hours", True),
    ("What is the hotel limit per night in Bengaluru?", "₹7,000 per night (metro city).", "travel-expense", "Hotels and per diem", True),
    ("What per diem do I get for a trip to Coimbatore?", "₹1,800 per day (non-metro).", "travel-expense", "Hotels and per diem", True),
    ("Can a G5 employee fly business class?", "No; G4–G5 fly economy, premium economy for flights over 6 hours.", "travel-expense", "Travel class by grade", True),
    ("What is the deadline for submitting travel expense claims?", "Within 30 days of returning; after 30 days needs department head approval; after 90 days not reimbursed.", "travel-expense", "Claims", True),
    ("What is the minimum password length?", "14 characters.", "it-security", "Accounts and passwords", True),
    ("I lost my laptop. What should I do?", "Report it to the IT helpdesk and your manager within 2 hours so it can be wiped remotely.", "it-security", "Devices", True),
    ("Can I paste client data into a free AI chatbot?", "No. Client data is Restricted; Confidential/Restricted data only in approved enterprise AI tools.", "it-security", "Use of AI tools", True),
    ("Can I accept a gift worth ₹5,000 from a vendor?", "No; gifts above ₹2,000 must be declined or declared to the Ethics team within 7 days.", "code-of-conduct", "Gifts and hospitality", True),
    ("How do I contact the Internal Committee for a harassment complaint?", "Email ic@kaveri-analytics.example.", "code-of-conduct", "Respectful workplace", True),
    ("When is the annual performance review?", "The annual review is in April; mid-year check-in in October.", "performance-review", "Review cycles", True),
    ("What do I need to be eligible for promotion?", "At least 18 months in the current grade and an annual rating of 4 or above.", "performance-review", "Increments and promotions", True),
    ("How long is a performance improvement plan?", "60 days.", "performance-review", "Performance improvement plan", True),
    ("When is salary credited?", "On the last working day of each month.", "payroll-benefits", "Salary payment", True),
    ("What is the health insurance cover?", "A family floater of ₹5 lakh per year for employee, spouse and up to two children.", "payroll-benefits", "Health insurance", True),
    ("How much is the employee referral bonus?", "₹50,000, paid when the referred candidate completes 3 months.", "payroll-benefits", "Other benefits", True),
    ("What is my yearly learning budget?", "₹40,000 per financial year.", "learning-development", "Learning budget", True),
    ("Will the company pay for my certification exam if I fail?", "No; fees are reimbursed only after passing.", "learning-development", "Certifications", True),
    ("What is the notice period for a G6 employee?", "90 days.", "exit-policy", "Resignation and notice period", True),
    ("How long does full and final settlement take?", "Within 45 days of the last working day.", "exit-policy", "Full and final settlement", True),
    ("How quickly will IT respond if my account is locked?", "P1: first response within 30 minutes, target resolution 4 hours.", "it-helpdesk", "Response times", True),
    ("Which e-learning modules must new joiners finish and by when?", "Information security, POSH awareness and code of conduct, within 15 days of joining.", "onboarding", "First week", True),
    ("Does the company offer pet insurance?", "Not covered in the handbook.", "", "", False),
    ("What is the dress code for client visits?", "Not covered in the handbook.", "", "", False),
    ("How many sabbatical months can I take after five years?", "Not covered in the handbook.", "", "", False),
    ("Is there a gym membership reimbursement?", "Not covered in the handbook.", "", "", False),
]


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for doc_id, text in DOCS.items():
        (OUT / f"{doc_id}.md").write_text(text.strip() + "\n", encoding="utf-8")
    with open(ROOT / "static" / "data" / "handbook_eval.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["question", "reference_answer", "doc_id", "section", "answerable"])
        w.writerows(EVAL)
    words = sum(len(t.split()) for t in DOCS.values())
    print(f"wrote {len(DOCS)} handbook documents ({words:,} words) and {len(EVAL)} eval questions")


if __name__ == "__main__":
    main()
