import { useEffect, useState } from 'react';

import Seo from '../components/general/seo.jsx';
import AboutSection from '../components/about-section.jsx';
import AboutValuesSection from '../components/about-values-section.jsx';
import AboutBts from '../components/about-bts.jsx';
import TestimonialCarousel from '../components/testimonial-carousel.jsx';
import FAQ from '../components/faq.jsx';
import ContactForm from '../components/contact-form.jsx';

// Laid out like the nightlife page: dark gradient with a black band,
// gold-rule eyebrows, left-aligned uppercase headings, contact form last.

// Testimonials, behind-the-scenes and FAQ are hidden for now — flip to show them again.
const SHOW_EXTRA_SECTIONS = false;

function About() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={`bg-linear-to-b from-neutral-900 to-neutral-950 text-white transition-all duration-700 ease-out ${
        loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
    >
      <Seo page="about" />
      {/* WHO — Hendrik, his story and the numbers */}
      <AboutSection titleAs="h1" />

      {/* HOW WE WORK — why us, then behind the scenes */}
      <AboutValuesSection />

      {SHOW_EXTRA_SECTIONS && (
        <>
          {/* PROOF — clients' own words */}
          <TestimonialCarousel />

          <AboutBts />

          <FAQ />
        </>
      )}

      <ContactForm variant="black" />
    </div>
  );
}

export default About;
