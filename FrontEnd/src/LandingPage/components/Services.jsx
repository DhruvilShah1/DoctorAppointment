import {
  ArrowUpRight,
  ClipboardPlus,
  HeartPulse,
  QrCode,
  Stethoscope,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const services = [
  {
    icon: HeartPulse,
    number: "01",
    title: "For patients",
    description:
      "Discover trusted doctors, choose a convenient time, and manage your visits in one place.",
    label: "Appointments that fit your life",
    tone: "bg-[#edf4e9]",
  },
  {
    icon: Stethoscope,
    number: "02",
    title: "For doctors",
    description:
      "Keep your schedule organized, follow your clinic queue, and focus on the person in front of you.",
    label: "A simpler clinical day",
    tone: "bg-[#f5efe4]",
  },
  {
    icon: QrCode,
    number: "03",
    title: "For pharmacies",
    description:
      "Receive clear digital prescriptions and make the handoff from clinic to counter feel seamless.",
    label: "Connected prescription care",
    tone: "bg-[#eaf0ef]",
  },
];

export default function Services({ onAuth }) {

  const navigate = useNavigate()
  return (
    <section id="services" className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-[#568568]">
              Care, connected
            </p>
            <h2 className="mt-4 font-serif text-4xl leading-[1.12] tracking-[-.035em] text-[#1c4438] sm:text-5xl">
              A better visit for everyone.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[#748277] sm:text-base">
              Thoughtful tools bring patients, doctors, and neighborhood
              pharmacies a little closer together.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 text-xs font-bold text-[#748277]">
            <ClipboardPlus size={16} className="text-[#59916d]" />
            One platform, every step of care
          </span>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {services.map(({ icon: Icon, number, title, description, label, tone }) => (
            <article
              key={number}
              className="group flex min-h-[300px] flex-col rounded-[26px] border border-[#e9ede6] bg-[#fcfdfb] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#cbdacb] hover:shadow-[0_22px_55px_-35px_rgba(24,70,48,.25)] sm:p-7"
            >
              <div className="flex items-center justify-between">
                <span className={`grid h-12 w-12 place-items-center rounded-[17px] ${tone} text-[#397256]`}>
                  <Icon size={23} strokeWidth={1.8} />
                </span>
                <span className="font-mono text-xs font-bold tracking-widest text-[#a9b5a8]">
                  {number}
                </span>
              </div>
              <p className="mt-8 text-[10px] font-extrabold uppercase tracking-[.15em] text-[#7b927f]">
                {label}
              </p>
              <h3 className="mt-2 text-xl font-extrabold tracking-tight text-[#234638]">
                {title}
              </h3>
              <p className="mt-3 flex-1 text-sm leading-6 text-[#748277]">
                {description}
              </p>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="mt-6 inline-flex items-center gap-2 self-start text-xs font-extrabold text-[#397256] transition group-hover:gap-3"
              >
                Get started <ArrowUpRight size={15} />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
