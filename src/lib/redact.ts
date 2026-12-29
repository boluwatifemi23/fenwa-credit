/* Hide BVNs, card numbers, PINs and OTPs before anything is saved or sent to a model (BR-12, FR-10). */

export type Redaction = { text: string; hidden: string[] };

const RULES: { kind: string; re: RegExp }[] = [
  // 16 to 19 digits, allowing spaces or dashes: card numbers
  { kind: "card number", re: /\b(?:\d[ -]?){15,18}\d\b/g },
  // BVN: exactly 11 digits, often labelled
  { kind: "BVN", re: /\b(?:bvn[\s:#-]*)?\d{11}\b/gi },
  // PIN or OTP with a label: "pin 1234", "otp is 482913", "my pin na 0000"
  { kind: "PIN or OTP", re: /\b(pin|otp|token|password|passcode)\b[^\d\n]{0,12}\d{4,8}\b/gi },
];

export function redact(input: string): Redaction {
  let text = input;
  const hidden: string[] = [];
  for (const { kind, re } of RULES) {
    text = text.replace(re, (m) => {
      // keep Nigerian phone numbers (0803..., +234...) visible: 11 digits starting 07/08/09
      const digits = m.replace(/\D/g, "");
      if (kind === "BVN" && /^0[789][01]\d{8}$/.test(digits) && !/bvn/i.test(m)) return m;
      hidden.push(kind);
      return `[hidden ${kind}]`;
    });
  }
  return { text, hidden: [...new Set(hidden)] };
}
