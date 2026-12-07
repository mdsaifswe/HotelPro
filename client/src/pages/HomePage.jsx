import HeroCarousel from '../components/home/HeroCarousel';
import CategoryShowcase from '../components/home/CategoryShowcase';
import FeaturedRooms from '../components/home/FeaturedRooms';
import WhyChooseSection from '../components/home/WhyChooseSection';
import TestimonialsSection from '../components/home/TestimonialsSection';
import ContactSection from '../components/home/ContactSection';

const HomePage = () => {
  return (
    <div>
      <HeroCarousel />

      {/* Hotel Introduction */}
      <section className="mx-auto max-w-4xl px-4 pt-12 text-center sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
          Welcome to HotelPro
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
          Where Modern Architecture Meets Warm Hospitality
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Perched along the sunlit waterfront, HotelPro offers 8 distinct room and suite tiers
          engineered for peaceful rest, productive travel, and unforgettable family getaways.
          Every stay is backed by real-time availability verification and effortless reservation
          management.
        </p>
      </section>

      <CategoryShowcase />
      <FeaturedRooms />
      <WhyChooseSection />
      <TestimonialsSection />
      <ContactSection />
    </div>
  );
};

export default HomePage;
