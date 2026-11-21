// Client logos, one folder per category under src/assets/clients/. The logos
// are white on transparent, so pages on a light background darken them with
// CSS (see corporate-intro.jsx).
//
// Link order of preference: official website, otherwise Instagram, otherwise
// Facebook.
const logos = import.meta.glob('../assets/clients/*/*.png', { eager: true, query: '?url', import: 'default' });

const logo = (file) => {
  const url = logos[`../assets/clients/${file}`];
  if (!url && import.meta.env.DEV) console.warn(`Missing client logo: ${file}`);
  return url;
};

const client = (name, file, href) => ({ name, img: logo(file), href });

// Skip clients whose logo file isn't there (yet), instead of a broken image.
const withLogo = (list) => list.filter((c) => c.img);

export const corporateLogos = withLogo([
  client('ING', 'corporate/ing.png', 'https://www.ing.be/'),
  client('Oracle', 'corporate/oracle.png', 'https://www.oracle.com/be/'),
  client('Cronos Groep', 'corporate/colabo.png', 'https://cronos-groep.be/'),
  client('Ghent University', 'corporate/ugent.png', 'https://www.ugent.be/'),
  client('HOGENT', 'corporate/hogent.png', 'https://www.hogent.be/'),
  client('Team-Work', 'corporate/teamwork.png', 'https://www.team-work.be/'),
  client('JCI Vlaanderen', 'corporate/jci.png', 'https://jci.vlaanderen/'),
  client('Zebrastraat', 'corporate/zebrastraat.png', 'https://www.zebrastraat.be/'),
  client('Ghent Law School Consultancy', 'corporate/gent-law-school-consultancy.png', 'https://glsconsultancy.be/'),
  client('VTK Career & Development', 'corporate/vtk-career-and-development.png', 'https://career.vtk.be/'),
  client('VEK Recruitment', 'corporate/vek-recruitment.png', 'https://www.vek.be/'),
]);

// Logos without a link (href undefined) still show, just not clickable.
export const nightlifeLogos = withLogo([
  client('IKON Antwerp', 'nightlife/ikon-antwerpen.png', 'https://www.ikonantwerp.com/'),
  client('Charlatan', 'nightlife/charlatan.png', 'https://www.charlatan.be/'),
  client('The Day Before Tomorrow', 'nightlife/the-day-before-tomorrow.png', 'https://www.thedaybeforetomorrow.be/'),
  client('Kokorico', 'nightlife/kokorico.png', 'https://kokorico.be/'),
  client('Place2Party', 'nightlife/p2p.png', 'https://place2party.be/'),
  client('Paradise City', 'nightlife/paradise-city.png', 'https://www.paradisecity.be/'),
  client('Cuba Gent', 'nightlife/cuba-gent.png', 'https://www.instagram.com/cuba_gent/'),
  client('Babar Gent', 'nightlife/babar-gent.png', 'https://www.instagram.com/babar.be/'),
  client('Club Dragón Gent', 'nightlife/club-dragon-gent.png', 'https://www.dragon-bar.com/'),
  client('Delta Gent', 'nightlife/delta-gent.png', 'https://vtk.ugent.be/delta/info/'),
  client('Hola Señorita', 'nightlife/hola-senorita.png', 'https://www.instagram.com/holasenoritaparty/'),
  client('Klub XIII Gent', 'nightlife/klub-xiii-gent.png', 'https://www.instagram.com/klubtreize/'),
  client('Millie Vanillie Gent', 'nightlife/millievanillie-gent.png', 'https://www.millievanillie.be/'),
  client('Pallieter Gent', 'nightlife/pallieter-gent.png', 'https://www.instagram.com/pallietergent/'),
  client('Overpoort Gent', 'nightlife/overpoort.png', 'https://www.overpoort-gent.be/'),
  client('\'t Kofschip', 'nightlife/tkofschip.png', 'https://www.instagram.com/tkofschip_gent/'),
  client('TAGMAG', 'nightlife/tagmag.png', 'https://tagmag.news/'),
  client('Dreef Festival', 'nightlife/dreef.png', 'https://www.facebook.com/DREEFFESTIVAL/'),
  client('Student Welcome Kortrijk', 'nightlife/sw.png', 'https://swkortrijk.be/'),
]);

// Round-robin over the lists (a1, b1, a2, b2, ...) so the categories are
// mixed instead of shown as blocks.
const interleave = (...lists) =>
  Array.from({ length: Math.max(...lists.map((l) => l.length)) }, (_, i) => lists.map((l) => l[i])).flat().filter(Boolean);

/** Every client, categories mixed: footer strip, sport page. */
export const allClients = interleave(corporateLogos, nightlifeLogos);

/** Logo wall on the event page. */
export const corporateClients = corporateLogos;
