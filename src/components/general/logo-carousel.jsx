import { useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import LogoMark from './logo-mark.jsx';
import 'swiper/css';

/**
 * LogoCarousel
 * Client logos drifting by in an endless row, like the footer's references
 * (references-carousel.jsx), but kept to the width of the section it's in:
 * the ends fade out at the section's edges instead of running to the
 * screen's. `logos`: { name, img, href? }. The logos are white on
 * transparent; `light` turns them black, for a light background.
 */
export default function LogoCarousel({ logos, light = false, className = '' }) {
  const swiperRef = useRef(null);

  return (
    <div className={`[mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] ${className}`}>
      {/* Each slide is as wide as its logo, known once the logo has loaded
          and been sized, so each one re-measures the carousel. The vertical
          padding leaves room for the hover zoom. */}
      <Swiper
        modules={[Autoplay]}
        onSwiper={(swiper) => (swiperRef.current = swiper)}
        loop
        freeMode
        grabCursor
        autoplay={{ delay: 0, disableOnInteraction: false }}
        speed={6000}
        slidesPerView="auto"
        spaceBetween={64}
        className="!py-3 [--logo:1.75rem] md:[--logo:2.25rem]"
      >
        {logos.map((logo) => {
          const mark = (
            <LogoMark
              src={logo.img}
              alt={logo.name}
              loading="eager"
              onSized={() => swiperRef.current?.update()}
              className={light ? 'brightness-0' : ''}
            />
          );
          const look = `flex items-center transition duration-300 hover:scale-110 hover:opacity-100 ${light ? 'opacity-60' : 'opacity-70'}`;
          return (
            <SwiperSlide key={logo.name} className="!flex !h-16 !w-auto items-center">
              {logo.href ? (
                <a href={logo.href} target="_blank" rel="noopener noreferrer" aria-label={logo.name} title={logo.name} className={look}>
                  {mark}
                </a>
              ) : (
                <span title={logo.name} className={look}>{mark}</span>
              )}
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
}
