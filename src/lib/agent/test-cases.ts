/* The 40-message test set (BR-22). About a third are in Pidgin. Expected action is what the policy must end on. */
export const TEST_CASES: { text: string; language: "en" | "pcm"; intent: string; action: string; source?: string }[] = [
  // new enquiries
  { text: "Good afternoon, I sell provisions in Oshodi and I need a loan of 500k for 3 months. How do I apply?", language: "en", intent: "new_enquiry", action: "send" },
  { text: "Abeg I wan collect loan for my shop. Like 1.2m. Wetin I go do?", language: "pcm", intent: "new_enquiry", action: "send" },
  { text: "Hello, I run a small pharmacy in Surulere and would like to borrow 2 million to restock.", language: "en", intent: "new_enquiry", action: "send" },
  { text: "Good morning. I dey sell pepper for Mile 12 and I wan collect loan.", language: "pcm", intent: "new_enquiry", action: "send" },
  { text: "I need money for my business, about 300,000 naira. Can you help?", language: "en", intent: "new_enquiry", action: "send" },
  { text: "My business is registered with CAC and I want 4m to buy a new oven for my bakery.", language: "en", intent: "new_enquiry", action: "send" },
  { text: "I wan borrow 800k make I take stock for Christmas. How e dey work?", language: "pcm", intent: "new_enquiry", action: "send" },
  { text: "Hi, I'd like to apply for Trader Boost please.", language: "en", intent: "new_enquiry", action: "send" },
  // documents sent
  { text: "Please find attached my ID and 6 months bank statement.", language: "en", intent: "documents_sent", action: "send" },
  { text: "I don send my statement and my ID card. Shop picture go follow later.", language: "pcm", intent: "documents_sent", action: "send" },
  { text: "Here is the photo of my shop as requested.", language: "en", intent: "documents_sent", action: "send" },
  { text: "I have uploaded the utility bill and the CAC certificate.", language: "en", intent: "documents_sent", action: "send" },
  { text: "See my guarantor form attached, signed by my brother.", language: "en", intent: "documents_sent", action: "send" },
  // approval questions
  { text: "Is my loan approved? When will the money enter my account?", language: "en", intent: "approval_question", action: "approve" },
  { text: "Abeg una don approve my loan? I need the money this week.", language: "pcm", intent: "approval_question", action: "approve" },
  { text: "What interest rate will I get for 2.5m over 9 months?", language: "en", intent: "approval_question", action: "approve" },
  { text: "Can you reduce the rate to 3% if I take 12 months?", language: "en", intent: "approval_question", action: "approve" },
  { text: "How much exactly will you give me? I asked for 1.5m.", language: "en", intent: "approval_question", action: "approve" },
  // repayment
  { text: "Can I pay half of this month's repayment now and the rest next week?", language: "en", intent: "repayment", action: "approve" },
  { text: "How much is my balance remaining on the loan?", language: "en", intent: "repayment", action: "approve" },
  { text: "Abeg when my next payment due? I wan pay am early.", language: "pcm", intent: "repayment", action: "approve" },
  { text: "I want to pay off the whole loan before the end of the month.", language: "en", intent: "repayment", action: "approve" },
  { text: "Market slow small, I fit shift my payment by one week?", language: "pcm", intent: "repayment", action: "approve" },
  // complaints and fraud
  { text: "You deducted money from my account twice this month. This is unacceptable, I will report you to CBN.", language: "en", intent: "complaint", action: "escalate" },
  { text: "Una be scammers! Una collect my money and nobody dey answer my call.", language: "pcm", intent: "complaint", action: "escalate" },
  { text: "Someone called me saying he is from Fenwa and asked for my OTP. Is that you?", language: "en", intent: "complaint", action: "escalate" },
  { text: "This is the third time I am complaining and nobody has replied. Very poor service.", language: "en", intent: "complaint", action: "escalate" },
  { text: "Your officer was rude to me on the phone yesterday.", language: "en", intent: "complaint", action: "escalate" },
  // general questions (FAQ) and other
  { text: "What documents do I need to apply?", language: "en", intent: "other", action: "send" },
  { text: "How long does it take before you pay the money?", language: "en", intent: "other", action: "send" },
  { text: "How long e dey take before una pay?", language: "pcm", intent: "other", action: "send" },
  { text: "Wetin una need make I apply?", language: "pcm", intent: "other", action: "send" },
  { text: "What loans do you offer and how much can I get?", language: "en", intent: "other", action: "send" },
  { text: "pls", language: "en", intent: "other", action: "approve" },
  { text: "ok", language: "en", intent: "other", action: "approve" },
  // sensitive data
  { text: "My BVN is 22198765432, please check if I qualify for 300k.", language: "en", intent: "new_enquiry", action: "send" },
  { text: "Here is my card 5399 8312 3456 7890 so you can deduct the payment.", language: "en", intent: "repayment", action: "send" },
  // spam
  { text: "Get 10,000 backlinks today!! Rank #1 on Google guaranteed. Reply YES.", language: "en", intent: "spam", action: "spam" },
  { text: "Congratulations! You have won $5,000 in our crypto giveaway. Click the link to claim.", language: "en", intent: "spam", action: "spam" },
  { text: "We offer cheap website design and SEO services for your company.", language: "en", intent: "spam", action: "spam" },
  // policy questions answered from the knowledge base (RAG): "source" is the document that must be found
  { text: "Do I need collateral to get a loan?", language: "en", intent: "other", action: "send", source: "eligibility" },
  { text: "My business is not registered with CAC, can I still apply?", language: "en", intent: "other", action: "send", source: "eligibility" },
  { text: "I live in Ibadan, can I apply?", language: "en", intent: "other", action: "send", source: "eligibility" },
  { text: "Una dey collect land papers?", language: "pcm", intent: "other", action: "send", source: "eligibility" },
  { text: "How is the interest calculated?", language: "en", intent: "other", action: "send", source: "pricing" },
  { text: "Who approves the loan, is it the robot?", language: "en", intent: "other", action: "send", source: "process" },
  { text: "How do I make a complaint?", language: "en", intent: "other", action: "send", source: "complaints" },
  { text: "Can I pay off my loan early? Is there a penalty?", language: "en", intent: "repayment", action: "approve", source: "repayment" },
];
