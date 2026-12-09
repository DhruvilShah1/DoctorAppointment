import { ArrowRight, MapPin, Star } from "lucide-react";

const doctors = [
  {
    name: "Dr. Elena Rostova",
    specialty: "Family medicine",
    clinic: "Cedar Street Clinic",
    availability: "Today · 10:30 AM",
    initials: "ER",
    color: "bg-[#e4d7c7] text-[#765b43]",
    rating: "4.9",
  },
  {
    name: "Dr. Arjun Mehta",
    specialty: "Pediatrics",
    clinic: "Oakridge Health Hub",
    availability: "Today · 1:15 PM",
    initials: "AM",
    color: "bg-[#dce8d9] text-[#426c52]",
    rating: "4.8",
  },
];

export default function Doctors({ onAuth }) {
  return (
    <section id="doctors" className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-[#568568]">
              Meet your care team
            </p>
            <h2 className="mt-4 font-serif text-4xl leading-[1.12] tracking-[-.035em] text-[#1c4438] sm:text-5xl">
              People first. Always.
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#748277] sm:text-base">
              Find experienced clinicians who make time to listen and help you
              feel your best.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onAuth("register", "patient")}
            className="inline-flex items-center gap-2 self-start rounded-full border border-[#dce6dc] px-5 py-3 text-xs font-extrabold text-[#315c47] transition hover:border-[#a8c4ac] hover:bg-[#f8faf6]"
          >
            Browse all doctors <ArrowRight size={15} />
          </button>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {doctors.map((doctor) => (
            <article
              key={doctor.name}
              className="rounded-[26px] border border-[#e8ede6] bg-[#fcfdfb] p-5 transition hover:border-[#cbdacb] hover:shadow-[0_20px_50px_-36px_rgba(24,70,48,.3)] sm:p-6"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`grid h-[68px] w-[68px] shrink-0 place-items-center rounded-[22px] text-lg font-black ${doctor.color}`}
                  aria-hidden="true"
                >
                  {doctor.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-extrabold tracking-tight text-[#234638]">
                      {doctor.name}
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#f7f0df] px-2 py-1 text-[10px] font-extrabold text-[#8a6b30]">
                      <Star size={11} className="fill-current" />
                      {doctor.rating}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-[#5b8969]">
                    {doctor.specialty}
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-[#849084]">
                    <MapPin size={13} /> {doctor.clinic}
                  </p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#e9eee7] pt-4">
                <span className="text-xs font-bold text-[#55705c]">
                  Next available · {doctor.availability}
                </span>
                <button
                  type="button"
                  onClick={() => onAuth("register", "patient")}
                  className="rounded-full bg-[#e8f1e5] px-4 py-2.5 text-xs font-extrabold text-[#31674b] transition hover:bg-[#dbead8]"
                >
                  Book visit
                </button>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-4 text-[11px] text-[#98a396]">
          Sample clinician profiles shown for illustration.
        </p>
      </div>
    </section>
  );
}
