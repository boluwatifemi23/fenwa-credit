/* Fenwa's knowledge base: the only facts Ada may use to answer policy questions (RAG).
   Fictional lender. Each "## " section becomes one searchable chunk. */
export const DOCS: { slug: string; title: string; body: string }[] = [
  {
    slug: "eligibility", title: "Who can apply",
    body: `## Basic requirements
You can apply if you are between 21 and 60 years old, your business has been running for at least 6 months, and it is based in Lagos or Ogun State. You need a bank account in your own name or your business name that shows your business income.
## Registered and unregistered businesses
Trader Boost and Shop Restock are open to unregistered businesses: you do not need a CAC certificate. Business Grow is only for businesses registered with the Corporate Affairs Commission (CAC), as a business name or a company.
## Collateral and guarantors
Fenwa loans do not need collateral such as land, a car or property documents. Only Business Grow needs a guarantor: someone with a steady income who signs our guarantor form.
## Outside Lagos and Ogun
At the moment we can only lend to businesses that operate in Lagos or Ogun State, because our officers visit or video-call every business before the first loan. We plan to add more states later.
## Salary earners
Fenwa lends to businesses only. If you are paid a salary and do not run a business, we cannot offer you a loan.`,
  },
  {
    slug: "pricing", title: "Loans, rates and fees",
    body: `## Our three loans
Trader Boost is ₦200,000 to ₦1,500,000 over 3, 4 or 6 months at 4.5% a month. Shop Restock is ₦500,000 to ₦3,000,000 over 3, 6 or 9 months at 4.0% a month. Business Grow is ₦1,000,000 to ₦5,000,000 over 6, 9 or 12 months at 3.5% a month.
## How interest is worked out
Interest is flat: the monthly rate is applied to the amount you borrowed, every month. For example, ₦800,000 on Trader Boost for 4 months is ₦36,000 interest a month, ₦144,000 in total, so you repay ₦944,000 in 4 equal payments of ₦236,000.
## Fees
There is a one-off fee of 1% (1.5% for Business Grow), taken from the loan when it is paid out. There are no other fees, except the late fee explained in our late payment policy.
## First loan and repeat loans
First loans are usually smaller than the maximum. Customers who repay on time can ask for a bigger repeat loan straight after their last payment, without sending every document again.`,
  },
  {
    slug: "documents", title: "Documents we need",
    body: `## Documents for each loan
Trader Boost needs a valid ID, a 6-month bank statement, proof of business and the BVN check. Shop Restock also needs a utility bill. Business Grow also needs a utility bill, a CAC certificate and a signed guarantor form.
## What counts as valid ID and proof of business
Valid ID is a NIN slip, driver's licence, voter's card or international passport. Proof of business is a clear photo of your shop, stall or workshop with you in it. A utility bill must be from the last 3 months and show your address.
## How to send documents
Send clear photos or PDF files on WhatsApp or by email, quoting your reference number. Your bank statement can be a PDF downloaded from your bank app or internet banking.
## BVN check
We check your BVN on our secure page only. Never send your BVN, card number, PIN or OTP in a chat or email.`,
  },
  {
    slug: "process", title: "How applying works",
    body: `## Steps to a loan
Apply on the website, WhatsApp or email. Ada, our assistant, replies with your reference and the documents still needed. Once everything is in, a loan officer reviews your application, may call you or visit your business, and sends an offer if approved.
## How long it takes
A loan officer reviews your application within 1 working day of the last document arriving. If you accept the offer, the money is usually paid into your account within 48 hours.
## Who makes the decision
Every loan decision is made by a Fenwa loan officer, never by Ada. Ada answers questions and prepares your file, but she cannot approve a loan, change an offer or promise an amount.
## If your application is declined
We tell you the main reason. You can apply again after 3 months, or sooner if the reason was a missing document.`,
  },
  {
    slug: "repayment", title: "Repaying your loan",
    body: `## How to repay
Repayments are monthly, on the same date as the day your loan was paid out. You can pay by direct debit from your bank account or by transfer to the Fenwa repayment account in your name shown on your offer letter.
## Paying off early
You can pay off your loan early at any time with no penalty. You pay the amount you borrowed that is still left, plus the interest for the current month only. Ask your loan officer for the exact payoff figure first.
## Changing a payment
If you cannot pay in full on a due date, tell your loan officer before the date. Paying part now and the rest later, or moving a payment, must be agreed with an officer in writing.
## Checking your balance
Your loan officer can tell you your balance and next due date. For your safety, Ada does not share account balances in chat.`,
  },
  {
    slug: "late-payment", title: "Late payments",
    body: `## Grace period and late fee
There is a 3-day grace period after each due date. After that, a late fee of 1% of the overdue amount is added once for that month.
## Reminders
We send reminders 1 day before a due date, on the due date, and 3 and 7 days after a missed payment. A loan officer will also call you.
## Credit bureau reporting
If a payment is more than 30 days late, we report it to the credit bureau, which can make it harder to borrow anywhere. Talk to your officer early: we would rather agree a plan with you.`,
  },
  {
    slug: "safety", title: "Your safety and your data",
    body: `## What Fenwa will never ask for
Fenwa staff and Ada will never ask for your PIN, OTP, card number or internet banking password, by phone, chat or email. Anyone who asks for these is not Fenwa. Do not share them and report the number to us.
## Official contact
We only contact you from our official WhatsApp number and fenwa.demo email addresses. We never ask you to pay a fee into a personal account to release a loan.
## How we use your data
We use your details only to assess and manage your loan, as allowed by the Nigeria Data Protection Act. Sensitive data you send in chat by mistake is hidden from our records straight away. You can ask us to delete your data once you have no loan with us.`,
  },
  {
    slug: "complaints", title: "Complaints",
    body: `## How to complain
Send your complaint on WhatsApp, by email or through your loan officer. It goes straight to our customer care manager, not to Ada.
## How long it takes
We acknowledge every complaint within 24 hours and aim to resolve it within 5 working days. Deductions made in error are refunded within 2 working days of being confirmed.
## If you are not satisfied
If your complaint is not resolved within 5 working days, you can ask for it to be reviewed by the head of operations.`,
  },
];
