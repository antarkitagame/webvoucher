import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <div className="grain" aria-hidden />
      <Header />
      <main>{children}</main>
      <Footer />
    </SmoothScroll>
  );
}
