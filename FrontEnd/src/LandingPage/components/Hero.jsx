
import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  HeartPulse,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UsersRound,
  Star,
  Activity,
  ChevronRight,
} from "lucide-react";

export default function Hero({ onAuth }) {
  const [activePreview, setActivePreview] = useState("appointment");

  const previewTabs = [
    { id: "appointment", label: "Appointments", icon: CalendarDays },
    { id: "queue", label: "Live queue", icon: UsersRound },
    { id: "pharmacy", label: "Prescription", icon: QrCode },
  ];

  return (
    <section
      id="top"
      className="relative isolate overflow-hidden bg-[#f8faf7] selection:bg-[#cce8d4]"
    >
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-[650px] w-[650px] rounded-full bg-[#dceee0]/70 blur-[100px]" />
        <div className="absolute -left-40 top-[35%] h-[450px] w-[450px] rounded-full bg-[#f4e9d9]/70 blur-[100px]" />
        <div className="absolute bottom-[-250px] right-[30%] h-[500px] w-[500px] rounded-full bg-[#e5eee4]/70 blur-[100px]" />

        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "radial-gradient(#315d47 1px, transparent 1px)",
            backgroundSize: "25px 25px",
          }}
        />
      </div>

      <div className="relative mx-auto grid w-full max-w-[1380px] items-center gap-14 px-5 pb-20 pt-16 sm:px-8 md:pb-28 md:pt-24 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:px-12 lg:pt-28">

        {/* LEFT CONTENT */}
        <div className="relative z-10">
          <div className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-[#dce9dd] bg-white/80 px-4 py-2.5 shadow-sm backdrop-blur-xl">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-[#e8f3e8]">
              <Sparkles size={13} className="text-[#518b61]" />
            </span>
            <span className="text-[10px] font-extrabold uppercase tracking-[.17em] text-[#47745a]">
              A better way to experience healthcare
            </span>
          </div>

          <h1 className="max-w-[700px] font-serif text-[48px] font-medium leading-[1.08] tracking-[-.055em] text-[#193d32] sm:text-6xl lg:text-[76px]">
            Healthcare that
            <br />
            puts <span className="italic text-[#70a17a]">you</span> first.
          </h1>

          <p className="mt-7 max-w-[510px] text-[15px] leading-8 text-[#748379] sm:text-[17px]">
            Your health journey, made simpler. Discover trusted doctors,
            book appointments effortlessly, track your visit, and manage
            prescriptions — all in one connected place.
          </p>

          {/* CTA */}
          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <button
              type="button"
              onClick={() => onAuth("register", "patient")}
              className="group inline-flex items-center justify-center gap-4 rounded-full bg-[#1c6552] px-8 py-[17px] text-sm font-bold text-white shadow-[0_14px_35px_-12px_rgba(28,101,82,.55)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#164e40] hover:shadow-[0_18px_40px_-12px_rgba(28,101,82,.6)]"
            >
              Book your appointment
              <span className="grid h-7 w-7 place-items-center rounded-full bg-white/15 transition-transform group-hover:translate-x-1">
                <ArrowRight size={16} />
              </span>
            </button>

            <a
              href="#how-it-works"
              className="group inline-flex items-center justify-center gap-2 rounded-full border border-[#dce6dc] bg-white/75 px-8 py-[17px] text-sm font-bold text-[#345a46] backdrop-blur-xl transition-all hover:border-[#9fbea4] hover:bg-white"
            >
              Explore how it works
              <ChevronRight size={16} className="transition-transform group-hover:translate-x-1" />
            </a>
          </div>

          {/* Trust points */}
          <div className="mt-11 flex flex-wrap gap-x-7 gap-y-4 border-t border-[#e3eae1] pt-7">
            {[
              "Easy online booking",
              "Real-time updates",
              "Secure prescriptions",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-[#e5f1e6] text-[#46835a]">
                  <Check size={12} strokeWidth={3} />
                </span>
                <span className="text-[11px] font-semibold text-[#738176]">
                  {item}
                </span>
              </div>
            ))}
          </div>

          {/* Mini trust card */}
          <div className="mt-10 flex items-center gap-4">
            <div className="flex -space-x-3">
              {["bg-[#d8e8dc]", "bg-[#f0dfcd]", "bg-[#dce5ed]", "bg-[#e9dfeb]"].map(
                (color, i) => (
                  <div
                    key={i}
                    className={`grid h-10 w-10 place-items-center rounded-full border-[3px] border-[#f8faf7] ${color}`}
                  >
                    <UsersRound size={16} className="text-[#527461]" />
                  </div>
                )
              )}
            </div>
            <div>
              <div className="flex items-center gap-1 text-[#c28b45]">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={11} fill="currentColor" />
                ))}
              </div>
              <p className="mt-1 text-[10px] font-semibold text-[#7d897e]">
                A more connected healthcare experience
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT PREVIEW */}
        <div className="relative mx-auto w-full max-w-[570px] lg:ml-auto">

          {/* Decorative rings */}
          <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full border border-[#c9ddcb]/60" />
          <div className="absolute -bottom-12 -left-12 h-52 w-52 rounded-full border border-[#c9ddcb]/60" />

          {/* Main dashboard */}
          <div className="relative rounded-[34px] border border-white/80 bg-[#e5efe4]/85 p-4 shadow-[0_35px_100px_-40px_rgba(37,78,49,.25)] backdrop-blur-2xl sm:p-7">

            {/* Dashboard heading */}
            <div className="flex items-center justify-between px-1 py-2">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[.2em] text-[#79917c]">
                  Your personal health space
                </p>
                <h3 className="mt-1.5 font-serif text-[23px] text-[#244b3a]">
                  Care, connected.
                </h3>
              </div>

              <div className="grid h-12 w-12 place-items-center rounded-2xl border border-white bg-white/80 text-[#488564] shadow-sm">
                <HeartPulse size={24} />
              </div>
            </div>

            {/* Preview tabs */}
            <div className="mt-6 grid grid-cols-3 gap-1.5 rounded-2xl border border-white/70 bg-[#d5e4d5]/70 p-1.5">
              {previewTabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={activePreview === id}
                  onClick={() => setActivePreview(id)}
                  className={`flex min-h-[53px] flex-col items-center justify-center gap-1.5 rounded-xl px-1 text-[9px] font-extrabold transition-all duration-300 sm:flex-row sm:gap-2 sm:text-[10px] ${
                    activePreview === id
                      ? "bg-white text-[#337454] shadow-[0_4px_15px_rgba(37,78,49,.08)]"
                      : "text-[#708b73] hover:bg-white/50"
                  }`}
                >
                  <Icon size={15} />
                  {label}
                </button>
              ))}
            </div>

            {/* Appointment */}
            {activePreview === "appointment" && (
              <div className="mt-4 rounded-[25px] border border-[#edf1e9] bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[9px] font-extrabold uppercase tracking-[.17em] text-[#94a294]">
                      Your next appointment
                    </span>
                    <h3 className="mt-2 font-serif text-[27px] tracking-tight text-[#254c3b]">
                      Thursday, 10:30
                    </h3>
                  </div>
                  <span className="rounded-full bg-[#eaf5eb] px-3 py-1.5 text-[9px] font-extrabold tracking-wide text-[#50835c]">
                    CONFIRMED
                  </span>
                </div>

                <div className="mt-6 flex items-center gap-4 rounded-2xl bg-[#f6f8f3] p-4">
                  <div className="grid h-[58px] w-[58px] shrink-0 place-items-center rounded-[19px] bg-[#e8d9c8] text-[#936d4e]">
                    <Stethoscope size={27} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-sm font-extrabold text-[#345343]">
                      Dr. Elena Rostova
                    </h4>
                    <p className="mt-1 text-[11px] text-[#8b9a8d]">
                      Family medicine specialist
                    </p>
                  </div>
                  <ShieldCheck size={20} className="shrink-0 text-[#6b9b76]" />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-[#edf0e9] p-3.5">
                    <MapPin size={16} className="text-[#73a17d]" />
                    <p className="mt-3 text-[9px] font-bold uppercase tracking-wider text-[#98a395]">
                      Location
                    </p>
                    <p className="mt-1 text-[11px] font-bold text-[#45604d]">
                      Cedar Street Clinic
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#edf0e9] p-3.5">
                    <Clock3 size={16} className="text-[#73a17d]" />
                    <p className="mt-3 text-[9px] font-bold uppercase tracking-wider text-[#98a395]">
                      Wait time
                    </p>
                    <p className="mt-1 text-[11px] font-bold text-[#45604d]">
                      About 10 minutes
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Queue */}
            {activePreview === "queue" && (
              <div className="mt-4 rounded-[25px] border border-[#edf1e9] bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[9px] font-extrabold uppercase tracking-[.17em] text-[#94a294]">
                      Live clinic queue
                    </span>
                    <h3 className="mt-2 font-serif text-[27px] text-[#254c3b]">
                      You're almost up.
                    </h3>
                  </div>
                  <span className="flex items-center gap-2 rounded-full bg-[#eaf5eb] px-3 py-2 text-[9px] font-extrabold text-[#52835f]">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#63a775]" />
                    LIVE
                  </span>
                </div>

                <div className="mt-6 flex items-center justify-between rounded-2xl bg-[#f6f8f3] p-5">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-[#8d9b8e]">
                      Your queue number
                    </p>
                    <p className="mt-2 text-4xl font-black text-[#347454]">
                      A-14
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-[#8d9b8e]">
                      Estimated wait
                    </p>
                    <p className="mt-2 text-xl font-extrabold text-[#345343]">
                      15 min
                    </p>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex justify-between text-[10px] font-bold text-[#809082]">
                    <span>Now serving A-12</span>
                    <span>2 people ahead</span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#e9efe7]">
                    <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#72ae7d] to-[#357c59]" />
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-[#edf0e9] pt-5">
                  <UsersRound size={20} className="text-[#6a9a77]" />
                  <p className="text-[11px] leading-5 text-[#7c8b7e]">
                    Stay relaxed. We'll notify you as your turn approaches.
                  </p>
                </div>
              </div>
            )}

            {/* Pharmacy */}
            {activePreview === "pharmacy" && (
              <div className="mt-4 rounded-[25px] border border-[#edf1e9] bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[9px] font-extrabold uppercase tracking-[.17em] text-[#94a294]">
                      Digital prescription
                    </span>
                    <h3 className="mt-2 font-serif text-[27px] text-[#254c3b]">
                      Ready to share.
                    </h3>
                  </div>
                  <span className="rounded-full bg-[#eaf5eb] px-3 py-1.5 text-[9px] font-extrabold text-[#50835c]">
                    VERIFIED
                  </span>
                </div>

                <div className="mt-6 flex flex-col items-center gap-5 rounded-2xl bg-[#f6f8f3] p-5 sm:flex-row">
                  <div className="grid h-[120px] w-[120px] shrink-0 place-items-center rounded-2xl border border-[#e7ede4] bg-white text-[#386b4d] shadow-sm">
                    <QrCode size={85} strokeWidth={1.3} />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-[#345343]">
                      Prescription QR
                    </h4>
                    <p className="mt-2 text-[11px] leading-5 text-[#8b9a8d]">
                      Share your digital prescription securely with your
                      preferred pharmacy.
                    </p>
                    <div className="mt-4 flex items-center gap-2 text-[10px] font-extrabold text-[#548664]">
                      <ShieldCheck size={15} />
                      Private and protected
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#edf0e9] pt-4 text-[10px]">
                  <span className="text-[#8b9a8d]">Prescription status</span>
                  <span className="font-extrabold text-[#4d805a]">
                    Available to pharmacy
                  </span>
                </div>
              </div>
            )}

            {/* Bottom banner */}
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#1c6552] to-[#285b43] px-4 py-4 text-white shadow-lg shadow-[#1c6552]/15 sm:px-5">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/15">
                  <HeartPulse size={21} />
                </div>
                <div>
                  <p className="text-[11px] font-extrabold">
                    Your health, in harmony.
                  </p>
                  <p className="mt-1 text-[9px] text-white/65">
                    Appointments · Queues · Prescriptions
                  </p>
                </div>
              </div>
              <Activity size={20} className="text-white/70" />
            </div>
          </div>

          {/* Floating card: left */}
          <div className="absolute -left-7 top-[35%] hidden items-center gap-3 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-[0_15px_45px_-15px_rgba(28,70,44,.2)] backdrop-blur-xl sm:flex">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#f7eddf] text-[#b77d3b]">
              <Clock3 size={19} />
            </div>
            <div>
              <p className="text-[11px] font-extrabold text-[#365547]">
                Less waiting
              </p>
              <p className="mt-1 text-[9px] text-[#94a294]">
                More time for you
              </p>
            </div>
          </div>

          {/* Floating card: right */}
          <div className="absolute -right-4 bottom-[17%] hidden items-center gap-2.5 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-[0_15px_45px_-15px_rgba(28,70,44,.2)] backdrop-blur-xl md:flex">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#eaf3e9] text-[#568568]">
              <ShieldCheck size={18} />
            </div>
            <div>
              <p className="text-[10px] font-extrabold text-[#365547]">
                Secure care
              </p>
              <p className="mt-1 text-[9px] text-[#94a294]">
                Your privacy matters
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
