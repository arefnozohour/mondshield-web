import { Check } from "lucide-react";

// Matches the prototype's auth split-screen brand panel exactly: dark bg, two radial-gradient
// accent blobs, logo lockup, headline, and a 3-item perk list with check icons. Desktop only.
const PERKS = [
  "Up to 60% coverage on eligible losses",
  "Structured compensation, paid on the 27th–28th",
  "Regulated MT5 accounts · no hidden fees",
];

export function AuthBrandPanel() {
  return (
    <div className="hidden lg:flex relative w-[46%] flex-shrink-0 bg-[#16181a] overflow-hidden flex-col justify-between p-11">
      <div
        className="absolute -top-[120px] -right-[120px] size-[360px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(239,50,0,.35), transparent 68%)" }}
      />
      <div
        className="absolute -bottom-20 -left-16 size-[240px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(239,50,0,.16), transparent 70%)" }}
      />

      <div className="relative flex items-center gap-2.5">
        <div className="size-[34px] rounded-[9px] bg-accent grid place-items-center text-white font-bold font-display text-lg">
          M
        </div>
        <span className="text-white font-semibold text-[17px] font-display">MondShield</span>
      </div>

      <div className="relative">
        <h2 className="mb-3.5 font-display font-semibold text-[33px] leading-[1.15] tracking-tight text-white max-w-[340px]">
          Trade with a safety net under every position.
        </h2>
        <p className="text-sm leading-relaxed text-white/62 max-w-[330px]">
          MondShield layers loss coverage and structured compensation onto your MT5 account — so a
          losing cycle doesn&apos;t end the journey.
        </p>
      </div>

      <div className="relative flex flex-col gap-3">
        {PERKS.map((perk) => (
          <div key={perk} className="flex items-center gap-2.5">
            <span className="size-[26px] rounded-[7px] bg-white/8 grid place-items-center flex-shrink-0">
              <Check className="size-[15px] text-accent" strokeWidth={2.4} />
            </span>
            <span className="text-[13px] text-white/82">{perk}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
