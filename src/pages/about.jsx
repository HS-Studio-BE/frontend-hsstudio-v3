import { useEffect, useState } from 'react';

import Seo from '../components/general/seo.jsx';
import AboutSection from '../components/about-section.jsx';
import AboutValuesSection from '../components/about-values-section.jsx';
import AboutBts from '../components/about-bts.jsx';
import AboutGear from '../components/about-gear.jsx';
import FAQ from '../components/faq.jsx';
import BookingCta from '../components/booking-cta.jsx';

// Laid out like the nightlife page: dark gradient with a black band,
// gold-rule eyebrows, left-aligned uppercase headings, contact form last.

// Behind-the-scenes, FAQ and the kit — flip to false to hide them again.
const SHOW_EXTRA_SECTIONS = true;
// The "Waarom HS Studio" section: hidden for now, set to true to show it again
const SHOW_VALUES_SECTION = false;

function About() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    // The dark background stands from the first frame; only the content
    // fades in, so the site's white never shows through (it flashed white
    // when coming from the black landing).
    <div className="bg-linear-to-b from-neutral-900 to-neutral-950 text-white">
      <div
        className={`transition-all duration-700 ease-out ${
          loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <Seo page="about" />
        {/* WHO — Hendrik, his story and the numbers */}
        <AboutSection titleAs="h1" />

        {SHOW_EXTRA_SECTIONS && (
          <>
            {/* BEHIND THE SCENES — in action */}
            <AboutBts />

            <FAQ />
          </>
        )}

        {/* HOW WE WORK — why us */}
        {SHOW_VALUES_SECTION && <AboutValuesSection />}

        {SHOW_EXTRA_SECTIONS && (
          <>
            {/* THE KIT — what's in the bag (from the first version) */}
            <AboutGear />
          </>
        )}

        <BookingCta />
      </div>
    </div>
  );
}

export default About;
