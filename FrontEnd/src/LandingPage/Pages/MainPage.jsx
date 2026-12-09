import Hero from "../components/Hero";
import Navbar from "../components/Navbar";
import Services from "../components/Services";
import HowItWorks from "../components/HowItWorks";
import Doctors from "../components/Doctors";
import Footer from "../components/Footer";
import PharmacyQR from "../components/PharmacyQR";

export default function MainPage() {
  function openAppointmentApp() {
    window.location.assign("https://doctor-appointment-kohl-phi.vercel.app");
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#f7f9f6] font-sans text-[#153b35] antialiased">
      <Navbar onAuth={openAppointmentApp} />
      <main>
        <Hero onAuth={openAppointmentApp} />
        <Services onAuth={openAppointmentApp} />
        <HowItWorks />
        <Doctors onAuth={openAppointmentApp} />
        <PharmacyQR onAuth={openAppointmentApp} />
      </main>
      <Footer onAuth={openAppointmentApp} />
    </div>
  );
}
