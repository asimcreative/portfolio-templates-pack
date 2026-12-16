/*
 * Photographer portfolio content.
 * Edit this file only. Each photo is drawn as an illustrated placeholder from its
 * "scene" and "palette" until you add  src: 'photos/hunza.webp'  (plus width and height).
 * Always write a real description in "alt": it is read out by screen readers.
 */
window.PORTFOLIO_CONTENT = {
  meta: {
    title: 'Bilal Ahmed Photography | Landscape, wedding and portrait photographer in Pakistan',
    description: 'Bilal Ahmed is a landscape, wedding and portrait photographer based in Islamabad, shooting across Hunza, Skardu, Lahore and Karachi. View the gallery and book a shoot.',
    url: 'https://asimcreative.github.io/portfolio-templates-pack/photographer/',
    storageKey: 'ptp-theme-photographer',
    locale: 'en-PK',
    currency: 'PKR'
  },
  person: {
    name: 'Bilal Ahmed',
    brand: 'Bilal Ahmed Photography',
    role: 'Landscape, wedding and portrait photographer',
    location: 'Islamabad, Pakistan',
    email: 'hello@example.com'
  },
  nav: [
    { label: 'Gallery', href: '#gallery' },
    { label: 'About', href: '#about' },
    { label: 'Packages', href: '#packages' },
    { label: 'Book', href: '#contact' }
  ],
  hero: {
    kicker: 'Photography from the north to the coast',
    headline: 'Light, people and the long road north.',
    photo: { title: 'Attabad blue hour', scene: 'mountains', palette: ['#1d3557', '#457b9d', '#a8dadc', '#f1c27d'], alt: 'Snow peaks above a still turquoise lake at blue hour, with the last warm light on the summits.' }
  },
  gallery: {
    heading: 'Gallery',
    allLabel: 'All work',
    photos: [
      { title: 'Passu Cones at dawn', category: 'Landscapes', location: 'Passu, Hunza', year: 2026, ratio: 'landscape', scene: 'mountains', palette: ['#ffb4a2', '#e5989b', '#6d6875', '#fff1c1'], alt: 'Jagged pink-lit peaks at sunrise above a dark valley.' },
      { title: 'Mehndi night', category: 'Weddings', location: 'Lahore', year: 2026, ratio: 'portrait', scene: 'portrait', palette: ['#3d0c11', '#d4a373', '#f6bd60', '#ffe8a3'], alt: 'A bride in yellow, lit by fairy lights, laughing with her sisters.' },
      { title: 'Clifton evening', category: 'Street', location: 'Karachi', year: 2025, ratio: 'landscape', scene: 'sea', palette: ['#f4a261', '#e76f51', '#264653', '#ffd166'], alt: 'Sun setting over the Arabian Sea with a camel silhouetted on the beach.' },
      { title: 'Deosai wildflowers', category: 'Landscapes', location: 'Deosai Plains', year: 2025, ratio: 'square', scene: 'meadow', palette: ['#8ecae6', '#219ebc', '#2d6a4f', '#ffd60a'], alt: 'A wide green plateau covered in yellow flowers under a big sky.' },
      { title: 'Old city rooftops', category: 'Street', location: 'Androon Lahore', year: 2025, ratio: 'portrait', scene: 'city', palette: ['#2b2d42', '#8d99ae', '#ef8354', '#ffd166'], alt: 'Stacked rooftops and kites against an orange evening sky.' },
      { title: 'Baraat arrival', category: 'Weddings', location: 'Islamabad', year: 2024, ratio: 'landscape', scene: 'lights', palette: ['#14213d', '#fca311', '#e5e5e5', '#ffd166'], alt: 'The groom’s party arriving under strings of warm lights at night.' },
      { title: 'Thar after rain', category: 'Landscapes', location: 'Tharparkar', year: 2024, ratio: 'landscape', scene: 'desert', palette: ['#ffcdb2', '#e5989b', '#b5838d', '#fff3b0'], alt: 'Soft sand dunes in pastel light after a monsoon shower.' },
      { title: 'The tailor', category: 'Portraits', location: 'Rawalpindi', year: 2024, ratio: 'portrait', scene: 'portrait', palette: ['#283618', '#606c38', '#dda15e', '#fefae0'], alt: 'An elderly tailor with round glasses looking up from his sewing machine.' },
      { title: 'Pine forest, Nathia Gali', category: 'Landscapes', location: 'Nathia Gali', year: 2023, ratio: 'square', scene: 'forest', palette: ['#caf0f8', '#90e0ef', '#1b4332', '#ffffff'], alt: 'Tall pine trees fading into morning fog.' }
    ]
  },
  about: {
    heading: 'About Bilal',
    paragraphs: [
      'I grew up in Abbottabad and bought my first camera with my university stipend. Twelve years later I split my time between long trips in Gilgit-Baltistan and weddings across Punjab.',
      'My style is quiet and natural: real light, real moments, and colour that looks like the day felt. I deliver every gallery within three weeks.'
    ],
    portrait: { title: 'Bilal with his camera', scene: 'portrait', palette: ['#1b263b', '#415a77', '#e0e1dd', '#f1c27d'], alt: 'Illustrated placeholder for a portrait of the photographer.' },
    gear: ['Full-frame mirrorless bodies', '16-35, 35 and 85 mm lenses', 'Drone (licensed)', 'Off-camera flash for receptions'],
    featured: ['Travel magazine features', 'Tourism board campaigns', 'Two solo exhibitions in Islamabad']
  },
  packages: {
    heading: 'Packages',
    note: 'Prices include travel within the city. Northern trips are quoted separately.',
    items: [
      { name: 'Portrait session', price: 25000, duration: '2 hours', features: ['One location', '40 edited photos', 'Online gallery'] },
      { name: 'Wedding day', price: 180000, duration: 'Up to 10 hours', features: ['Two photographers', '600+ edited photos', 'Printed album (30 pages)', 'Highlights slideshow'], featured: true },
      { name: 'Brand and travel', price: 90000, duration: 'Full day', features: ['Scouting and shot list', 'Usage licence for web and social', 'Drone shots on request'] }
    ]
  },
  contact: {
    heading: 'Book a shoot',
    text: 'Tell me the date, place and what you have in mind. Weekends in December and March fill up early.',
    shootTypes: ['Wedding', 'Portrait', 'Brand or product', 'Travel or tourism', 'Something else'],
    socials: [
      { label: 'Instagram', url: 'https://www.instagram.com/' },
      { label: '500px', url: 'https://500px.com/' }
    ]
  },
  footer: {
    note: 'All photographs are copyright of the photographer.'
  }
};
