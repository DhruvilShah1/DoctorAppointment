import { useState } from "react";
import { Activity, ArrowUpRight, Menu, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

const links = [
  ["Care services", "#services"],
  ["How it works", "#how-it-works"],
  ["Our doctors", "#doctors"],
  ["For pharmacies", "#pharmacy"],
];

export default function Navbar({ onAuth }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate()

  function startBooking() {
    setOpen(false);
    navigate('/register')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#e7ece5] bg-[#fbfcf9]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-8">
        <a href="#top" className="flex items-center gap-3" aria-label="MedPulse home">
          <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#1a6655] text-white shadow-lg shadow-[#1a6655]/15">
            <Activity size={21} strokeWidth={2.5} />
          </span>
          <span className="text-[19px] font-black tracking-[-.05em] text-[#173c35]">
            VitalCare<span className="text-[#63a987]">.</span>
          </span>
        </a>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="text-[13px] font-semibold text-[#64756e] transition hover:text-[#1a6655]"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="rounded-full px-5 py-3 text-sm font-bold text-[#38544b] transition hover:bg-[#edf3ed]"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={startBooking}
            className="inline-flex items-center gap-2 rounded-full bg-[#1a6655] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#1a6655]/15 transition hover:-translate-y-0.5 hover:bg-[#145542]"
          >
            Book an appointment <ArrowUpRight size={16} />
          </button>
        </div>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="grid h-10 w-10 place-items-center rounded-xl border border-[#dfe8df] text-[#285448] lg:hidden"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#e7ece5] bg-[#fbfcf9] px-5 py-5 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {links.map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-sm font-semibold text-[#52685e] hover:bg-[#eff4ed]"
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/login')
              }}
              className="flex-1 rounded-full border border-[#dce6dc] py-3 text-sm font-bold text-[#315448]"
            >
              Log in
            </button>
            <button
              type="button"
              onClick={startBooking}
              className="flex-1 rounded-full bg-[#1a6655] py-3 text-sm font-bold text-white"
            >
              Book now
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
