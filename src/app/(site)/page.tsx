import HeroSlider from "@/components/home/HeroSlider";
import Categories from "@/components/home/Categories";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import SpecialOffers from "@/components/home/SpecialOffers";
import OurStores from "@/components/home/OurStores";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChoose from "@/components/home/WhyChoose";
import SellerCta from "@/components/home/SellerCta";

export default function HomePage() {
  return (
    <>
      <HeroSlider />
      <Categories />
      <FeaturedProducts />
      <SpecialOffers />
      <OurStores />
      <HowItWorks />
      <WhyChoose />
      <SellerCta />
    </>
  );
}