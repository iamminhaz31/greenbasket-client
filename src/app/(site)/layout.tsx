import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AssistantWidget from "@/components/assistant/AssistantWidget";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <AssistantWidget />
    </div>
  );
}