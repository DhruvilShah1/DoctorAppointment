import { Activity, ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Footer({ onAuth }) {

  const navigate = useNavigate()

  return (
    <footer className="bg-[#173f35] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 sm:py-16 lg:grid-cols-[1.5fr_.8fr_.8fr] lg:px-8">
        <div>
          <a href="#top" className="inline-flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-white/10 text-[#c5dfb9]">
              <Activity size={21} />
            </span>
            <span className="text-lg font-black tracking-[-.04em]">
              MedPulse<span className="text-[#a8c9a7]">.</span>
            </span>
          </a>
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/60">
            More thoughtful appointments. More connected care. A little more
            peace of mind along the way.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-[.16em] text-white/85">
            Explore
          </h2>
          <div className="mt-4 flex flex-col items-start gap-3 text-sm text-white/60">
            <a href="#services" className="transition hover:text-white">Care services</a>
            <a href="#how-it-works" className="transition hover:text-white">How it works</a>
            <a href="#doctors" className="transition hover:text-white">Our doctors</a>
            <a href="#pharmacy" className="transition hover:text-white">Pharmacy care</a>
          </div>
        </div>

        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-[.16em] text-white/85">
            Your next step
          </h2>
          <p className="mt-4 text-sm leading-6 text-white/60">
            Find care that works for you.
          </p>
          <button
            type="button"
            onClick={() => navigate("/register")}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#dcebd4] px-5 py-3 text-xs font-extrabold text-[#214b39] transition hover:bg-white"
          >
            Get started <ArrowUpRight size={15} />
          </button>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-[11px] text-white/45 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <span>© {new Date().getFullYear()} MedPulse Care.</span>
          <span>Care that keeps you moving forward.</span>
        </div>
      </div>
    </footer>
  );
}
