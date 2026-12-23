// ============================================================
// CANONICAL SITE DATA — edit here, run `npm run build`.
// Every page (nav, footer, JSON-LD, forms, tel:/wa.me links) renders from this file.
// Owner-confirmed 2026-12-23 (see WEBSITE-DEFECTS-AND-FIX-GUIDE.txt §8).
// ============================================================
export const SITE = {
  name: 'Angel Dale Pre-Primary School',
  shortName: 'Angel Dale',
  tagline: 'Pre-Primary School',
  domain: 'https://angeldaleschool.com',
  since: 2017,
  admissionsYear: '2026–27',
  addressLines: ['BF-25, Vivekananda Sarani, Hanapara,', 'Kestopur, Kolkata, West Bengal 700102'],
  phones: [
    { display: '+91&nbsp;79807&nbsp;37442', href: 'tel:+917980737442' },
    { display: '+91&nbsp;98307&nbsp;93304', href: 'tel:+919830793304' },
  ],
  whatsapp: '917980737442', // first phone number
  emails: [
    { address: 'angeldaleschool@gmail.com' },
    { address: 'hello@angeldalepreschool.com' },
  ],
  hours: {
    school: { label: 'School Hours', days: 'Monday – Saturday', time: '10:00 AM – 2:00 PM' },
    office: { label: 'Office Hours', days: 'Monday – Saturday', time: '9:30 AM – 2:30 PM' },
  },
  mapsEmbed: 'https://www.google.com/maps?q=BF-25%2C+Vivekananda+Sarani%2C+Hanapara%2C+Kestopur%2C+Kolkata+700102&output=embed',
  mapsDirections: 'https://www.google.com/maps/dir/?api=1&destination=BF-25%2C+Vivekananda+Sarani%2C+Hanapara%2C+Kestopur%2C+Kolkata+700102',
};

export const wa = (text) =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

// Programs: id is the anchor on insights.html (and index preview for first three).
export const PROGRAMS = [
  {
    id: 'playgroup', name: 'Playgroup', ages: 'Ages 2 – 3 Years', icon: '🧸', tone: 'rose',
    blurb: 'Our Playgroup curriculum focuses on learning through play, exploration, and developing basic life skills rather than formal academics.',
    features: [
      'Developing language skills through stories and conversation.',
      'Introducing early reading and writing through play.',
      'Building basic math skills with numbers, shapes, and colors.',
      'Improving motor skills through activities and movement.',
      'Safe separation from parents with gentle care.',
    ],
  },
  {
    id: 'lower-nursery', name: 'Lower Nursery', ages: 'Ages 3 – 4 Years', icon: '🌻', tone: 'amber',
    blurb: 'Lower Nursery is where curiosity blossoms. Children develop language, creativity, and early academic concepts through play and guided exploration.',
    features: [
      'Language skills through stories, rhymes, and conversation.',
      'Art, craft, and creative expression workshops.',
      'Structured play routines and indoor activities.',
      'Language development and vocabulary building.',
      'Daily life skills like hygiene and independence.',
    ],
  },
  {
    id: 'upper-nursery', name: 'Upper Nursery', ages: 'Ages 4 – 5 Years', icon: '🌼', tone: 'teal',
    blurb: 'Upper Nursery is a structured, activity-based program that strengthens early learning, confidence, and independence in a joyful environment.',
    features: [
      'Developing English skills with phonics, words, and simple sentences.',
      'Building math skills like numbers, counting, and basic operations.',
      'Enhancing awareness of surroundings, nature, and daily life.',
      'Introducing basic knowledge of gadgets and computers.',
      'Daily life skills like hygiene and independence.',
    ],
  },
  {
    id: 'kg', name: 'KG (Kindergarten)', ages: 'Ages 5 – 6 Years', icon: '🎓', tone: 'violet',
    blurb: 'KG prepares your child holistically for primary school — academically, socially, and emotionally — with confidence and joy.',
    features: [
      'Reading readiness and phonics introduction.',
      'Writing skills and pencil control activities.',
      'Problem-solving and critical thinking play.',
      'Environmental awareness and science exploration.',
      'Leadership roles and classroom responsibility.',
    ],
  },
  {
    id: 'class-1', name: 'Class 1', ages: 'Ages 6 – 7 Years', icon: '📚', tone: 'rose',
    blurb: 'Based on NEP 2020 & NCF-FS 2022 — a strong foundation in language, communication, and creativity.',
    features: [
      'English & Hindi/Regional Language — phonics, reading, vocabulary, grammar, sentence writing, stories and poems.',
      'Art & craft, painting, music, dance, storytelling, yoga, games and fitness.',
      'Computer basics, MS Paint, and introductory AI & coding.',
      'Problem-solving and critical thinking through play.',
    ],
  },
  {
    id: 'class-2', name: 'Class 2', ages: 'Ages 7+ Years', icon: '✏️', tone: 'amber',
    blurb: 'Based on NEP 2020 & NCF-FS 2022 — building confident readers, writers, and curious young minds.',
    features: [
      'Strong focus on reading, writing, vocabulary, grammar, storytelling and confident communication in English & Hindi/Bengali.',
      'EVS & General Knowledge — family, school, nature, animals, transport, India, festivals and the environment.',
      'Yoga, sports, life skills, moral values, teamwork and empathy.',
      'Hands-on, experiential activities that make every concept stick.',
    ],
  },
];

// Gallery manifest. Category labels follow the existing filter grouping in
// gallery.html. Alt text is deliberately factual (event + photo number) —
// owner to refine per-photo captions (see README TODO).
const ev = (slug, cat, catLabel, n) => ({
  slug, cat, catLabel, n,
  alt: `Children at Angel Dale ${catLabel} celebration — photo ${n}`,
  caption: `${catLabel} · Photo ${n}`,
});
export const GALLERY = [
  ev('annual-day-01', 'annualday', 'Annual Day', 1),
  ev('annual-day-02', 'annualday', 'Annual Day', 2),
  ev('annual-day-03', 'annualday', 'Annual Day', 3),
  ev('annual-day-04', 'annualday', 'Annual Day', 4),
  ev('annual-day-05', 'annualday', 'Annual Day', 5),
  ev('rath-yatra-01', 'rathyatra', 'Rath Yatra', 1),
  ev('rath-yatra-02', 'rathyatra', 'Rath Yatra', 2),
  ev('rath-yatra-03', 'rathyatra', 'Rath Yatra', 3),
  ev('rath-yatra-04', 'rathyatra', 'Rath Yatra', 4),
  ev('rath-yatra-05', 'rathyatra', 'Rath Yatra', 5),
  ev('rabindra-jayanti-01', 'rabindrajayanti', 'Rabindra Jayanti', 1),
  ev('rabindra-jayanti-02', 'rabindrajayanti', 'Rabindra Jayanti', 2),
  ev('rabindra-jayanti-03', 'rabindrajayanti', 'Rabindra Jayanti', 3),
  ev('rabindra-jayanti-04', 'rabindrajayanti', 'Rabindra Jayanti', 4),
  ev('rabindra-jayanti-05', 'rabindrajayanti', 'Rabindra Jayanti', 5),
  ev('events-01', 'events', 'School Events', 1),
  ev('events-02', 'events', 'School Events', 2),
  ev('events-03', 'events', 'School Events', 3),
  ev('events-04', 'events', 'School Events', 4),
  ev('events-05', 'events', 'School Events', 5),
];
export const GALLERY_FILTERS = [
  { id: 'all', label: 'All Photos' },
  { id: 'annualday', label: 'Annual Day' },
  { id: 'rathyatra', label: 'Rath Yatra' },
  { id: 'rabindrajayanti', label: 'Rabindra Jayanti' },
  { id: 'events', label: 'Events' },
];

// Home page gallery preview (6 tiles). Slugs must exist in images/optimized/.
export const HOME_PREVIEW = [
  { slug: 'annual-day-02', alt: 'Children celebrating at the Angel Dale Annual Day' },
  { slug: 'events-01', alt: 'Children enjoying a school event at Angel Dale' },
  { slug: 'rabindra-jayanti-01', alt: 'Rabindra Jayanti celebration at Angel Dale' },
  { slug: 'preview-play', alt: 'Children playing together at Angel Dale' },
  { slug: 'about-classroom', alt: 'A warm, welcoming classroom at Angel Dale', widths: [600, 900], fullW: 1200 },
  { slug: 'annual-day-05', alt: 'Happy children at the Angel Dale Annual Day' },
];
