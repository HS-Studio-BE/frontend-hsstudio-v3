import photo1 from '../assets/testimonials/testimonial-1.png';
import photo2 from '../assets/testimonials/testimonial-2.png';
import photo3 from '../assets/testimonials/testimonial-3.png';
import photo4 from '../assets/testimonials/testimonial-4.png';

// Client testimonials for the about page's TestimonialCarousel. Text lives
// in the locale files under testimonials; add new ones there and here.
export function getTestimonials(t) {
  return [
    { quote: t('testimonials.t1Quote'), name: t('testimonials.t1Name'), detail: t('testimonials.t1Detail'), photo: photo1 },
    { quote: t('testimonials.t2Quote'), name: t('testimonials.t2Name'), detail: t('testimonials.t2Detail'), photo: photo2 },
    { quote: t('testimonials.t3Quote'), name: t('testimonials.t3Name'), detail: t('testimonials.t3Detail'), photo: photo3 },
    { quote: t('testimonials.t4Quote'), name: t('testimonials.t4Name'), detail: t('testimonials.t4Detail'), photo: photo4 },
  ];
}
