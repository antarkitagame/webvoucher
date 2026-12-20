import Hero from "@/components/home/Hero";
import Rooms from "@/components/home/Rooms";
import HowItWorks from "@/components/home/HowItWorks";
import Gallery from "@/components/home/Gallery";
import Faq from "@/components/home/Faq";
import Cta from "@/components/home/Cta";

export default function Home() {
  return (
    <>
      <Hero />
      <Rooms />
      <HowItWorks />
      <Gallery />
      <Faq />
      <Cta />
    </>
  );
}
