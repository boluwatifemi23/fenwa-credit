/* Demo conversations. All people, businesses and numbers are fictional.
   Each has the customer's messages, what Ada decided on the latest one, and (if any) the application. */

type Msg = [dir: "in" | "out", author: string, body: string, minsAfterStart: number, status?: "sent" | "held" | "received"];
type Run = {
  intent: string; language: "en" | "pcm"; sentiment: "positive" | "neutral" | "negative"; confidence: number;
  fields: Record<string, string | number>; missing: string[]; readiness: number; reason: string;
  draft: string; template: string | null; suggested: "send" | "approve" | "escalate"; action: "send" | "approve" | "escalate" | "spam"; rules: string[];
};
export type SeedConv = {
  name: string; phone?: string; email?: string; business?: string; businessType?: string;
  channel: "web" | "whatsapp" | "email"; officer: string | null; status: "open" | "waiting" | "closed";
  startHoursAgo: number; messages: Msg[]; run: Run;
  app?: { product: string; amount: number; tenure: number; purpose: string; received: string[]; stage: "new" | "docs" | "review" | "offer" | "disbursed" | "declined" };
  hidden?: boolean;
};

export const SEED: SeedConv[] = [
  {
    name: "Amaka Obi", phone: "08031112233", business: "Amaka Fabrics", businessType: "Fabric trader, Balogun Market",
    channel: "whatsapp", officer: "tolu", status: "open", startHoursAgo: 1.2,
    messages: [
      ["in", "customer", "Good afternoon. Abeg I wan collect loan for my fabric business for Balogun. Like 800k. How e dey work?", 0],
      ["out", "ada", "Hi Amaka, thank you for reaching out to Fenwa Credit. I'm Ada, the assistant. Your reference is FW-1001. To move your application forward we still need: valid ID, 6-month bank statement, a photo of your shop with you in it, and the BVN check on our secure page. You can send them here, and a loan officer will review once they are in.", 1, "sent"],
    ],
    run: { intent: "new_enquiry", language: "pcm", sentiment: "positive", confidence: 0.94, fields: { name: "Amaka Obi", business_type: "Fabric trader", amount_ngn: 800000, purpose: "Stock for fabric business" }, missing: ["id", "statement", "business_proof", "bvn"], readiness: 35, reason: "Clear amount and purpose; no documents yet.", draft: "Hi Amaka, thank you for reaching out to Fenwa Credit…", template: "ack_new", suggested: "send", action: "send", rules: ["template_ok"] },
    app: { product: "trader-boost", amount: 800000, tenure: 4, purpose: "Stock for fabric business", received: [], stage: "docs" },
  },
  {
    name: "Ibrahim Sani", phone: "08094445566", business: "Sani Phones & Accessories", businessType: "Phone accessories shop, Computer Village",
    channel: "whatsapp", officer: "chidinma", status: "waiting", startHoursAgo: 26,
    messages: [
      ["in", "customer", "Hello, I applied yesterday for 1.5m Shop Restock. Is my loan approved? When will the money enter?", 0],
    ],
    run: { intent: "approval_question", language: "en", sentiment: "neutral", confidence: 0.91, fields: { name: "Ibrahim Sani", amount_ngn: 1500000 }, missing: ["utility"], readiness: 80, reason: "All key documents in except the utility bill.", draft: "Hi Ibrahim, thanks for checking in. Your application FW-1002 is with a loan officer. We are only waiting for a utility bill from the last 3 months. Once it arrives, a decision usually comes within 1 working day.", template: null, suggested: "send", action: "approve", rules: ["money_topic", "not_template"] },
    app: { product: "shop-restock", amount: 1500000, tenure: 6, purpose: "Restock phones and accessories for January", received: ["id", "statement", "business_proof", "bvn"], stage: "docs" },
  },
  {
    name: "Blessing Udoh", email: "blessing.udoh@example.com", business: "Glow Salon", businessType: "Hair and beauty salon, Ikeja",
    channel: "email", officer: "musa", status: "open", startHoursAgo: 3,
    messages: [
      ["in", "customer", "Good morning,\n\nPlease find attached my ID and 6 months bank statement for my application FW-1003.\n\nRegards,\nBlessing", 0],
      ["out", "ada", "Hi Blessing, we have received your valid ID and 6-month bank statement. Thank you. We still need a photo of your salon with you in it and a utility bill. Once they arrive a loan officer will review.", 2, "sent"],
    ],
    run: { intent: "documents_sent", language: "en", sentiment: "positive", confidence: 0.97, fields: { name: "Blessing Udoh", business_type: "Salon" }, missing: ["business_proof", "utility"], readiness: 60, reason: "ID and statement received; two items left.", draft: "Hi Blessing, we have received your valid ID and 6-month bank statement…", template: "docs_received", suggested: "send", action: "send", rules: ["template_ok"] },
    app: { product: "shop-restock", amount: 700000, tenure: 6, purpose: "New dryers and stock", received: ["id", "statement", "bvn"], stage: "docs" },
  },
  {
    name: "Chukwuemeka Nnaji", phone: "08127778899", business: "Nnaji Building Materials", businessType: "Building materials supplier",
    channel: "whatsapp", officer: "funke", status: "open", startHoursAgo: 0.6,
    messages: [
      ["in", "customer", "This is the third time I am asking. Una deduct money from my account twice this month and nobody is answering me. I will report you to CBN if this is not sorted today.", 0],
    ],
    run: { intent: "complaint", language: "pcm", sentiment: "negative", confidence: 0.96, fields: { name: "Chukwuemeka Nnaji" }, missing: [], readiness: 0, reason: "Complaint about a double deduction.", draft: "Hi Chukwuemeka, I'm sorry about this. I have passed your message to our customer care manager, who will call you today about the deduction.", template: null, suggested: "escalate", action: "escalate", rules: ["complaint"] },
  },
  {
    name: "Yetunde Alabi", phone: "07065554433", business: "Yetty Foods", businessType: "Food vendor, Yaba",
    channel: "whatsapp", officer: "tolu", status: "open", startHoursAgo: 0.3,
    messages: [
      ["in", "customer", "Good evening. My BVN na [hidden BVN]. Abeg check if I qualify for 300k", 0],
      ["out", "ada", "Hi Yetunde, for your safety please don't send your BVN, card number, PIN or OTP in chat. We have hidden it from our records. Please use our secure form instead: fenwa.demo/secure. Fenwa will never ask for your PIN or OTP.", 1, "sent"],
    ],
    run: { intent: "new_enquiry", language: "pcm", sentiment: "positive", confidence: 0.9, fields: { name: "Yetunde Alabi", amount_ngn: 300000 }, missing: ["id", "statement", "business_proof", "bvn"], readiness: 20, reason: "Amount stated; sent BVN in chat (hidden).", draft: "Hi Yetunde, for your safety please don't send your BVN…", template: "secure_link", suggested: "send", action: "send", rules: ["sensitive_data", "template_ok"] },
    hidden: true,
  },
  {
    name: "Tunde Bakare", email: "tunde@bakareprint.example", business: "Bakare Prints Ltd", businessType: "Printing press, Mushin",
    channel: "web", officer: "chidinma", status: "open", startHoursAgo: 5,
    messages: [
      ["in", "customer", "Application FW-1006 from the website.\nProduct: Business Grow\nAmount: ₦4,000,000 over 12 months\nPurpose: A second printing machine for school calendar orders.", 0],
      ["out", "ada", "Hi Tunde, thank you for reaching out to Fenwa Credit. I'm Ada, the assistant. Your reference is FW-1006. To move your application forward we still need: valid ID, 6-month bank statement, proof of business, utility bill, CAC certificate, guarantor form and the BVN check. You can send them here, and a loan officer will review once they are in.", 1, "sent"],
    ],
    run: { intent: "new_enquiry", language: "en", sentiment: "positive", confidence: 0.98, fields: { name: "Tunde Bakare", business_type: "Printing press", amount_ngn: 4000000, tenure_months: 12, purpose: "Second printing machine" }, missing: ["id", "statement", "business_proof", "utility", "cac", "guarantor", "bvn"], readiness: 30, reason: "Strong purpose with seasonal orders; no documents yet.", draft: "Hi Tunde, thank you for reaching out…", template: "ack_new", suggested: "send", action: "send", rules: ["template_ok"] },
    app: { product: "business-grow", amount: 4000000, tenure: 12, purpose: "Second printing machine for school calendar orders", received: [], stage: "docs" },
  },
  {
    name: "Halima Yusuf", phone: "08051239876", business: "Halima Grains", businessType: "Grains seller, Mile 12",
    channel: "whatsapp", officer: "musa", status: "waiting", startHoursAgo: 30,
    messages: [
      ["in", "customer", "Good morning ma. My loan payment for this month, I fit pay half now and half next week? Business slow small.", 0],
    ],
    run: { intent: "repayment", language: "pcm", sentiment: "neutral", confidence: 0.93, fields: { name: "Halima Yusuf" }, missing: [], readiness: 0, reason: "Asks to split this month's repayment.", draft: "Hi Halima, thank you for letting us know early. A loan officer will look at your repayment plan and get back to you today.", template: null, suggested: "approve", action: "approve", rules: ["money_topic", "not_template"] },
  },
  {
    name: "Kelechi Okafor", phone: "08169990011", business: "K-Spare Parts", businessType: "Auto spare parts, Ladipo",
    channel: "whatsapp", officer: "tolu", status: "open", startHoursAgo: 48,
    messages: [
      ["in", "customer", "Wetin una need make I apply?", 0],
      ["out", "ada", "Hi Kelechi, for Trader Boost you'll need: valid ID, 6-month bank statement, proof of business and the BVN check. The BVN check is done on our secure page, never in chat.", 1, "sent"],
      ["in", "customer", "Ok I go send am tomorrow", 30],
    ],
    run: { intent: "other", language: "pcm", sentiment: "positive", confidence: 0.82, fields: { name: "Kelechi Okafor" }, missing: ["id", "statement", "business_proof", "bvn"], readiness: 15, reason: "Interested; will send documents.", draft: "", template: null, suggested: "send", action: "send", rules: ["template_ok"] },
    app: { product: "trader-boost", amount: 600000, tenure: 3, purpose: "Spare parts stock", received: [], stage: "new" },
  },
  {
    name: "Grace Effiong", email: "grace.effiong@example.com", business: "Grace Pharmacy", businessType: "Community pharmacy, Surulere",
    channel: "email", officer: "chidinma", status: "open", startHoursAgo: 70,
    messages: [
      ["in", "customer", "Hello, all my documents are now uploaded. Please confirm what the interest rate will be for ₦2.5m over 9 months, because another lender quoted me 3%.", 0],
    ],
    run: { intent: "approval_question", language: "en", sentiment: "neutral", confidence: 0.88, fields: { name: "Grace Effiong", amount_ngn: 2500000, tenure_months: 9 }, missing: [], readiness: 95, reason: "Complete application; asking about rate.", draft: "Hi Grace, thank you. For Shop Restock our rate is 4% per month flat with a 1% fee. A loan officer will confirm your offer after review.", template: null, suggested: "approve", action: "approve", rules: ["money_topic", "not_template"] },
    app: { product: "shop-restock", amount: 2500000, tenure: 9, purpose: "Bulk drug purchase from distributor", received: ["id", "statement", "business_proof", "utility", "bvn"], stage: "review" },
  },
  {
    name: "Segun Ajayi", phone: "08023334455", business: "Ajayi Poultry", businessType: "Poultry farm, Ikorodu",
    channel: "web", officer: "musa", status: "closed", startHoursAgo: 200,
    messages: [
      ["in", "customer", "Application FW-1010 from the website.\nProduct: Business Grow\nAmount: ₦2,000,000 over 9 months\nPurpose: Feed and day-old chicks for the Easter season.", 0],
      ["out", "ada", "Hi Segun, thank you for reaching out to Fenwa Credit…", 1, "sent"],
      ["out", "Musa Abdullahi", "Hi Segun, your loan of ₦2,000,000 has been paid into your account. Thank you for choosing Fenwa.", 6000, "sent"],
    ],
    run: { intent: "new_enquiry", language: "en", sentiment: "positive", confidence: 0.97, fields: { name: "Segun Ajayi", amount_ngn: 2000000 }, missing: [], readiness: 100, reason: "Complete and disbursed.", draft: "", template: "ack_new", suggested: "send", action: "send", rules: ["template_ok"] },
    app: { product: "business-grow", amount: 2000000, tenure: 9, purpose: "Feed and day-old chicks", received: ["id", "statement", "business_proof", "utility", "cac", "guarantor", "bvn"], stage: "disbursed" },
  },
  {
    name: "Ngozi Eze", phone: "08187776655", business: "Ngozi Provisions", businessType: "Provisions store, Festac",
    channel: "whatsapp", officer: "tolu", status: "open", startHoursAgo: 8,
    messages: [
      ["in", "customer", "How long e dey take before una pay the money once I submit everything?", 0],
      ["out", "ada", "Hi Ngozi, once every document is in, a loan officer reviews within 1 working day, and approved loans are usually paid out within 48 hours.", 1, "sent"],
    ],
    run: { intent: "other", language: "pcm", sentiment: "neutral", confidence: 0.9, fields: { name: "Ngozi Eze" }, missing: [], readiness: 0, reason: "General question about timing.", draft: "Hi Ngozi, once every document is in…", template: "faq_timing", suggested: "send", action: "send", rules: ["template_ok"] },
  },
  {
    name: "Promo Bot", email: "offers@cheap-seo.example", channel: "email", officer: null, status: "closed", startHoursAgo: 12,
    messages: [["in", "customer", "Get 10,000 backlinks today!! Rank #1 on Google guaranteed. Reply YES.", 0]],
    run: { intent: "spam", language: "en", sentiment: "neutral", confidence: 0.99, fields: {}, missing: [], readiness: 0, reason: "Marketing spam.", draft: "", template: null, suggested: "send", action: "spam", rules: ["spam"] },
  },
  {
    name: "Femi Olatunji", phone: "08036667788", business: "Olatunji Logistics", businessType: "Dispatch riders",
    channel: "whatsapp", officer: "funke", status: "open", startHoursAgo: 2,
    messages: [["in", "customer", "Someone called me from 0909 number saying he is from Fenwa and asked for my OTP to release my loan. Is that you people?", 0]],
    run: { intent: "complaint", language: "en", sentiment: "negative", confidence: 0.95, fields: { name: "Femi Olatunji" }, missing: [], readiness: 0, reason: "Possible fraud: someone posing as Fenwa asked for an OTP.", draft: "Hi Femi, thank you for checking with us. Fenwa will never ask for your OTP or PIN. Please don't share it. Our manager will call you shortly.", template: null, suggested: "escalate", action: "escalate", rules: ["complaint"] },
  },
  {
    name: "Aisha Bello", phone: "08098887766", business: "Aisha Couture", businessType: "Fashion designer, Lekki",
    channel: "whatsapp", officer: "chidinma", status: "open", startHoursAgo: 20,
    messages: [
      ["in", "customer", "I've sent my statement and ID. Shop photo coming", 0],
      ["out", "ada", "Hi Aisha, we have received your valid ID and 6-month bank statement. Thank you. We still need a photo of your shop with you in it and the BVN check on our secure page.", 1, "sent"],
      ["in", "customer", "Here's the shop photo 📸", 180],
      ["out", "ada", "Hi Aisha, we have received your proof of business. Thank you. Only the BVN check on our secure page is left.", 181, "sent"],
    ],
    run: { intent: "documents_sent", language: "en", sentiment: "positive", confidence: 0.96, fields: { name: "Aisha Bello" }, missing: ["bvn"], readiness: 85, reason: "Only the secure BVN check is left.", draft: "Hi Aisha, we have received your proof of business…", template: "docs_received", suggested: "send", action: "send", rules: ["template_ok"] },
    app: { product: "trader-boost", amount: 1200000, tenure: 6, purpose: "Fabric and Ankara stock for wedding season", received: ["id", "statement", "business_proof"], stage: "docs" },
  },
  {
    name: "Oluwaseun Adebayo", email: "seun.adebayo@example.com", business: "Seun Tech Repairs", businessType: "Laptop and phone repairs",
    channel: "email", officer: "musa", status: "waiting", startHoursAgo: 96,
    messages: [["in", "customer", "Hi, my offer letter says 4% per month. Can you reduce it to 3% if I take 12 months instead?", 0]],
    run: { intent: "approval_question", language: "en", sentiment: "neutral", confidence: 0.92, fields: { name: "Oluwaseun Adebayo", tenure_months: 12 }, missing: [], readiness: 90, reason: "Negotiating the rate on an offer.", draft: "Hi Oluwaseun, I'll ask a loan officer to look at a 12-month option. Rates depend on the product and review.", template: null, suggested: "approve", action: "approve", rules: ["money_topic", "rate_mismatch", "not_template"] },
    app: { product: "shop-restock", amount: 1000000, tenure: 6, purpose: "Spare parts and tools", received: ["id", "statement", "business_proof", "utility", "bvn"], stage: "offer" },
  },
  {
    name: "Mercy Johnson", phone: "07012223344", business: "Mercy Kitchen", businessType: "Catering",
    channel: "web", officer: "tolu", status: "closed", startHoursAgo: 150,
    messages: [
      ["in", "customer", "Application FW-1016 from the website.\nProduct: Trader Boost\nAmount: ₦250,000 over 3 months\nPurpose: Cooking gas and pots for events.", 0],
      ["out", "Tolu Adeyemi", "Hi Mercy, thank you for applying. After review we can't offer a loan right now because the bank statement shows less than 3 months of business income. You're welcome to apply again in 3 months.", 4000, "sent"],
    ],
    run: { intent: "new_enquiry", language: "en", sentiment: "positive", confidence: 0.95, fields: { name: "Mercy Johnson", amount_ngn: 250000 }, missing: [], readiness: 40, reason: "Short trading history.", draft: "", template: "ack_new", suggested: "send", action: "send", rules: ["template_ok"] },
    app: { product: "trader-boost", amount: 250000, tenure: 3, purpose: "Cooking gas and pots for events", received: ["id", "statement", "business_proof", "bvn"], stage: "declined" },
  },
  {
    name: "Bayo Ogunleye", phone: "08145556677", business: "Bayo Electricals", businessType: "Electrical parts, Alaba",
    channel: "whatsapp", officer: "chidinma", status: "open", startHoursAgo: 4,
    messages: [["in", "customer", "pls", 0]],
    run: { intent: "other", language: "en", sentiment: "neutral", confidence: 0.41, fields: {}, missing: [], readiness: 0, reason: "Too short to understand.", draft: "Hi Bayo, how can we help today? Are you asking about a new loan, an application you've made, or a repayment?", template: null, suggested: "send", action: "approve", rules: ["low_confidence", "not_template"] },
  },
  {
    name: "Esther Okon", email: "esther.okon@example.com", business: "Esther's Bakery", businessType: "Bakery, Ajah",
    channel: "email", officer: "musa", status: "open", startHoursAgo: 36,
    messages: [
      ["in", "customer", "Good day. What do I need to apply for Business Grow? My bakery is registered with CAC.", 0],
      ["out", "ada", "Hi Esther, for Business Grow you'll need: valid ID, 6-month bank statement, proof of business, utility bill, CAC certificate, guarantor form and the BVN check. The BVN check is done on our secure page, never in chat.", 2, "sent"],
    ],
    run: { intent: "new_enquiry", language: "en", sentiment: "positive", confidence: 0.93, fields: { name: "Esther Okon", business_type: "Bakery" }, missing: ["id", "statement", "business_proof", "utility", "cac", "guarantor", "bvn"], readiness: 10, reason: "Asking about requirements.", draft: "Hi Esther, for Business Grow you'll need…", template: "faq_documents", suggested: "send", action: "send", rules: ["template_ok"] },
  },
];
