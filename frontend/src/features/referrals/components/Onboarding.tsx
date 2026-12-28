const steps = [
    {
      title: "Share Exclusive Invite",
      text: "Send your bespoke invite link or VIP access code to accredited peers and partners.",
    },
    {
      title: "Peer Onboarding & KYC",
      text: "Your referral completes rapid sovereign tier biometric verification within 24 hours.",
    },
    {
      title: "Unlock ₹500 & Perks",
      text: "Instant ₹500 credit deposited to your vault plus tier escalation points.",
    },
    {
        title: "Track Referrals",
        text: "Monitor your referrals and rewards in real-time via your dashboard.",
    },

  ];
  
  export default function OnboardingSteps() {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-600">Onboarding architecture</h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-3">
          {steps.map(({ title, text }, index) => (
            <li key={title} className="flex gap-4 rounded-xl border border-blue-100 bg-blue-50 p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink font-bold text-white">
                {index + 1}
              </span>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-slate-600">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    );
  }