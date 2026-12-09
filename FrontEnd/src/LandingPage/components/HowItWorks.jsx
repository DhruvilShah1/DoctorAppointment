import { ArrowDownRight, CalendarCheck2, BellRing, FileCheck2 } from "lucide-react";

const steps = [
  {
    icon: CalendarCheck2,
    number: "01",
    title: "Choose your doctor",
    description:
      "Browse care options and book a time that works for you.",
  },
  {
    icon: BellRing,
    number: "02",
    title: "Stay in the know",
    description:
      "Get updates on your appointment and clinic queue as they happen.",
  },
  {
    icon: FileCheck2,
    number: "03",
    title: "Keep care moving",
    description:
      "Access your digital prescription and share it with your pharmacy.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-[#f5f7f2] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="overflow-hidden rounded-[32px] bg-[#173f35] px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-14">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-[#a8c9a7]">
                Simple from the start
              </p>
              <h2 className="mt-4 font-serif text-4xl leading-tight tracking-[-.035em] sm:text-5xl">
                Care without the extra steps.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-7 text-white/65">
              From finding a doctor to picking up a prescription, your care
              journey stays clear and connected.
            </p>
          </div>

          <div className="mt-12 grid gap-8 border-t border-white/15 pt-9 md:grid-cols-3 md:gap-6">
            {steps.map(({ icon: Icon, number, title, description }, index) => (
              <article key={number} className="relative">
                <div className="flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-[#c5dfb9]">
                    <Icon size={22} strokeWidth={1.8} />
                  </span>
                  <span className="font-mono text-xs font-bold tracking-widest text-white/40">
                    {number}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-extrabold">{title}</h3>
                <p className="mt-2 max-w-xs text-sm leading-6 text-white/60">
                  {description}
                </p>
                {index < steps.length - 1 && (
                  <ArrowDownRight
                    aria-hidden="true"
                    className="absolute right-0 top-3 hidden text-white/25 md:block"
                    size={21}
                  />
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
