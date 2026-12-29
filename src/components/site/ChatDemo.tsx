"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { CheckCheck, ShieldCheck, UserRoundCheck, EyeOff } from "lucide-react";

type Scene = { customer: string; reply: string; decision: string; detail: string; tone: "send" | "approve" | "secure"; who: string };
const SCENES: Scene[] = [
  { who: "Amaka · fabric trader", customer: "Good afternoon. Abeg I wan collect loan for my fabric business for Balogun. Like 800k. How e dey work?", reply: "Hi Amaka, thank you for reaching out. Your reference is FW-1001. To move forward we need your ID, a 6-month bank statement and a photo of your shop. Send them here and an officer will review.", decision: "Sent by Ada", detail: "New enquiry · Pidgin · 94% sure · approved template", tone: "send" },
  { who: "Ibrahim · phone shop", customer: "Hello, I applied yesterday for 1.5m. Is my loan approved? When will the money enter?", reply: "Draft ready: “Your application is with a loan officer. We're only waiting for a utility bill…”", decision: "Held for an officer", detail: "Approval question · money topic · a person must approve", tone: "approve" },
  { who: "Yetunde · food vendor", customer: "My BVN na 22198765432. Abeg check if I qualify for 300k", reply: "For your safety please don't send your BVN, PIN or OTP in chat. We've hidden it from our records. Use our secure page instead.", decision: "BVN hidden, secure link sent", detail: "Sensitive data removed before saving", tone: "secure" },
];

export function ChatDemo() {
  const [i, setI] = useState(0);
  const [step, setStep] = useState(0); // 0 customer, 1 typing, 2 reply, 3 decision
  useEffect(() => {
    const t = setTimeout(() => {
      if (step < 3) setStep(step + 1);
      else { setStep(0); setI((i + 1) % SCENES.length); }
    }, [900, 1300, 1400, 3200][step]);
    return () => clearTimeout(t);
  }, [step, i]);
  const s = SCENES[i];
  const shown = i === 2 && step >= 2 ? s.customer.replace(/\d{11}/, "[hidden]") : s.customer;
  const Icon = s.tone === "send" ? CheckCheck : s.tone === "approve" ? UserRoundCheck : EyeOff;

  return (
    <div className="relative mx-auto w-full max-w-[360px]" aria-label="Animated example of Ada answering WhatsApp messages" role="img">
      <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-marigold-400/30 blur-3xl" />
      <div className="overflow-hidden rounded-[2.2rem] border-[10px] border-navy-950 bg-[#efe9df] shadow-2xl shadow-navy-900/30">
        <div className="flex items-center gap-3 bg-navy-900 px-4 py-3 text-white">
          <span className="grid size-9 place-items-center rounded-full bg-marigold-500 font-bold text-navy-950">F</span>
          <div className="leading-tight">
            <p className="text-sm font-semibold">Fenwa Credit</p>
            <p className="text-[11px] text-navy-200">Ada answers · officers approve</p>
          </div>
        </div>
        <div className="flex h-[380px] flex-col gap-2.5 p-3 text-[13px] leading-snug">
          <p className="mx-auto rounded-md bg-white/70 px-2 py-0.5 text-[10px] text-navy-700">{s.who}</p>
          <AnimatePresence mode="popLayout">
            <motion.div key={`c${i}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-[85%] self-start rounded-2xl rounded-tl-sm bg-white px-3 py-2 text-ink shadow-sm">
              {shown}
            </motion.div>
            {step === 1 && (
              <motion.div key={`t${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex gap-1 self-end rounded-2xl bg-[#d9fdd3] px-3 py-3">
                {[0, 1, 2].map((d) => <span key={d} className="size-1.5 animate-pulse-dot rounded-full bg-navy-700" style={{ animationDelay: `${d * 0.2}s` }} />)}
              </motion.div>
            )}
            {step >= 2 && (
              <motion.div key={`r${i}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`max-w-[85%] self-end rounded-2xl rounded-tr-sm px-3 py-2 shadow-sm ${s.tone === "approve" ? "border border-dashed border-marigold-600 bg-marigold-50 text-navy-900" : "bg-[#d9fdd3] text-ink"}`}>
                {s.reply}
              </motion.div>
            )}
            {step >= 3 && (
              <motion.div key={`d${i}`} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="mt-auto rounded-2xl bg-navy-900 p-3 text-white">
                <p className="flex items-center gap-2 text-sm font-semibold"><Icon className="size-4 text-marigold-400" aria-hidden />{s.decision}</p>
                <p className="mt-1 text-[11px] text-navy-200">{s.detail}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="absolute -bottom-9 -left-8 hidden animate-float items-center gap-2 rounded-2xl bg-white px-3 py-2 text-xs font-semibold text-navy-900 shadow-lg md:flex">
        <ShieldCheck className="size-4 text-emerald-600" aria-hidden /> A person approves every loan decision
      </div>
    </div>
  );
}
