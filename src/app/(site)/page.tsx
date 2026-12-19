import HeroSlider from "@/components/home/HeroSlider";
import Categories from "@/components/home/Categories";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChoose from "@/components/home/WhyChoose";
import SellerCta from "@/components/home/SellerCta";

export default function HomePage() {
  return (
    <>
      <HeroSlider />
      <Categories />
      {/* Featured Products and Special Offers sections are added after the products API is ready */}
      <HowItWorks />
      <WhyChoose />
      <SellerCta />
    </>
  );
}