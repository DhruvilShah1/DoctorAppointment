import {
  ArrowUpRight,
  Check,
  ClipboardCheck,
  LockKeyhole,
  QrCode,
  ShieldCheck,
} from "lucide-react";

const benefits = [
  [ShieldCheck, "Verified prescription details"],
  [ClipboardCheck, "Clear medication instructions"],
  [LockKeyhole, "A secure, traceable handoff"],
];

export default function PharmacyQR({ onAuth }) {
  return (
    <section id="pharmacy" className="bg-[#f5f7f2] py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-[1fr_.9fr] lg:px-8">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-[#568568]">
            Care beyond the clinic
          </p>
          <h2 className="mt-4 max-w-xl font-serif text-4xl leading-[1.12] tracking-[-.035em] text-[#1c4438] sm:text-5xl">
            Your prescription, ready for what’s next.
          </h2>
          <p className="mt-5 max-w-lg text-sm leading-7 text-[#748277] sm:text-base">
            Digital prescriptions make it easier for patients and partner
            pharmacies to stay on the same page after a visit.
          </p>

          <div className="mt-7 space-y-4">
            {benefits.map(([Icon, label]) => (
              <div key={label} className="flex items-center gap-3 text-sm font-bold text-[#45614d]">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-[#568568] shadow-sm">
                  <Icon size={17} />
                </span>
                {label}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onAuth("register")}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#1a6655] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#1a6655]/15 transition hover:-translate-y-0.5 hover:bg-[#145542]"
          >
            Explore the platform <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="relative mx-auto w-full max-w-[500px]">
          <div className="absolute -right-3 -top-4 h-32 w-32 rounded-full bg-[#e9d8bd] sm:-right-7 sm:-top-7" />
          <div className="absolute -bottom-4 -left-4 h-28 w-28 rounded-full bg-[#dce9d9] sm:-bottom-6 sm:-left-6" />
          <div className="relative rounded-[30px] border border-[#e8ece4] bg-white p-5 shadow-[0_28px_70px_-45px_rgba(28,78,52,.35)] sm:p-7">
            <div className="flex items-center justify-between border-b border-[#edf0e9] pb-5">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[.17em] text-[#95a194]">
                  Prescription preview
                </p>
                <p className="mt-1 text-lg font-extrabold text-[#294a3d]">
                  Ready for your pharmacy
                </p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#edf4e9] text-[#5a8d67]">
                <ShieldCheck size={20} />
              </span>
            </div>

            <div className="grid items-center gap-6 py-6 sm:grid-cols-[160px_1fr]">
              <div className="mx-auto grid h-36 w-36 place-items-center rounded-[23px] border border-[#e7ece4] bg-[#f8faf6] text-[#275843]">
                <QrCode size={104} strokeWidth={1.35} />
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[.16em] text-[#9aa596]">
                    Patient
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#345343]">
                    Your prescription
                  </p>
                </div>
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[.16em] text-[#9aa596]">
                    Prescriber
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#345343]">
                    Your care provider
                  </p>
                </div>
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[.16em] text-[#9aa596]">
                    Status
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#52815d]">
                    <Check size={13} strokeWidth={3} /> Available to share
                  </span>
                </div>
              </div>
            </div>
            <p className="text-center text-[10px] leading-5 text-[#99a396]">
              Illustrative preview. Prescription access is managed through your
              secure account.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
