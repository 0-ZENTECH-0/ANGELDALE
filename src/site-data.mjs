// ============================================================
// CANONICAL SITE DATA. Edit here, run `npm run build`.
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
  area: 'Kestopur, Kolkata',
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

export const WA_MESSAGES = {
  admissions: 'Hello Angel Dale! I would like to know more about admissions for 2026–27.',
  visit: 'Hello Angel Dale! I would like to book a campus visit.',
  question: 'Hello Angel Dale! I have a quick question.',
};

// Programs: id is the anchor on insights.html.
export const PROGRAMS = [
  {
    id: 'playgroup',
    name: 'Playgroup',
    short: 'Playgroup',
    ages: 'Ages 2–3 years',
    ageShort: '2–3',
    icon: 'shapes',
    tone: 'rose',
    img: 'about-classroom',
    imgWidths: [600, 900, 1200],
    imgAlt: 'Teachers, mothers and children celebrating together on stage at Angel Dale',
    blurb: 'A gentle first step into school, built around play, exploration and the small everyday skills that help children feel at home.',
    features: [
      'Language through stories and conversation.',
      'Early reading and writing through play.',
      'Numbers, shapes and colours.',
      'Movement, motor skills and sensory play.',
      'A gentle first step away from home.',
    ],
  },
  {
    id: 'lower-nursery',
    name: 'Lower Nursery',
    short: 'Lower Nursery',
    ages: 'Ages 3–4 years',
    ageShort: '3–4',
    icon: 'flower-tulip',
    tone: 'butter',
    img: 'activity-storytelling',
    imgWidths: [600, 900],
    imgAlt: 'A teacher reading a picture book to a small group of children',
    blurb: 'Curiosity blossoms through stories, art and guided play, with plenty of room to try, talk and discover.',
    features: [
      'Stories, rhymes and new words.',
      'Art, craft and creative expression.',
      'Structured play and classroom routines.',
      'Vocabulary building through conversation.',
      'Hygiene and everyday independence.',
    ],
  },
  {
    id: 'upper-nursery',
    name: 'Upper Nursery',
    short: 'Upper Nursery',
    ages: 'Ages 4–5 years',
    ageShort: '4–5',
    icon: 'potted-plant',
    tone: 'mint',
    img: 'activity-art-craft',
    imgWidths: [600, 900],
    imgAlt: 'Children painting and making crafts together around a table',
    blurb: 'A structured, activity-rich year that strengthens early literacy, numeracy, confidence and independence.',
    features: [
      'Phonics, words and simple sentences.',
      'Counting, numbers and first operations.',
      'Nature, surroundings and daily life.',
      'A playful first introduction to computers.',
      'Hygiene and everyday independence.',
    ],
  },
  {
    id: 'kg',
    name: 'KG (Kindergarten)',
    short: 'KG',
    ages: 'Ages 5–6 years',
    ageShort: '5–6',
    icon: 'graduation-cap',
    tone: 'sky',
    img: 'activity-dance-music',
    imgWidths: [600, 900],
    imgAlt: 'Children playing percussion instruments and dancing in a classroom',
    blurb: 'A confident bridge to primary school, preparing children academically, socially and emotionally.',
    features: [
      'Reading readiness and phonics.',
      'Writing and pencil control.',
      'Problem-solving and critical thinking.',
      'Environmental awareness and science play.',
      'Classroom responsibility and confidence.',
    ],
  },
  {
    id: 'class-1',
    name: 'Class 1',
    short: 'Class 1',
    ages: 'Ages 6–7 years',
    ageShort: '6–7',
    icon: 'book-open-text',
    tone: 'peach',
    img: 'activity-outdoor-play',
    imgWidths: [600, 900],
    imgAlt: 'Children running and playing together on a playground',
    blurb: 'Aligned with NEP 2020 and NCF-FS 2022, Class 1 builds strong foundations in language, communication and creativity.',
    features: [
      'English and Hindi or Bengali: phonics, reading, vocabulary, grammar and sentence writing.',
      'Art, craft, music, dance, storytelling, yoga and fitness.',
      'Computer basics, MS Paint and an introduction to AI and coding.',
      'Problem-solving and critical thinking through play.',
    ],
  },
  {
    id: 'class-2',
    name: 'Class 2',
    short: 'Class 2',
    ages: 'Ages 7+ years',
    ageShort: '7+',
    icon: 'pencil-line',
    tone: 'lilac',
    img: 'preview-play',
    imgWidths: [400, 800],
    imgAlt: 'Children standing proudly with a handmade project at school',
    blurb: 'Aligned with NEP 2020 and NCF-FS 2022, Class 2 grows confident readers, writers and curious young thinkers.',
    features: [
      'Reading, writing, grammar and confident communication in English and Hindi or Bengali.',
      'EVS and general knowledge: family, nature, transport, festivals and the environment.',
      'Yoga, sports, life skills, teamwork and empathy.',
      'Hands-on, experiential learning that makes concepts stick.',
    ],
  },
];

export const ACTIVITIES = [
  {
    id: 'art-craft',
    name: 'Art & Craft',
    kicker: 'Creative expression',
    icon: 'palette',
    tone: 'rose',
    card: 'Colour, clay, paper and paint, made messily and proudly.',
    img: { type: 'photo', slug: 'activity-art-craft', widths: [600, 900], alt: 'Children painting and making crafts together around a table' },
    lede: 'Art & Craft is a beloved part of every child’s week. Age-appropriate materials spark imagination and develop fine motor skills through joyful making.',
    paragraphs: [
      'From finger painting and paper folding to clay modelling and collage, children discover that every mark they make matters, and that they are, in fact, little artists.',
    ],
    highlights: [
      { icon: 'paint-brush', text: 'Finger painting, brush strokes and colour mixing' },
      { icon: 'scissors', text: 'Paper craft, folding and collage making' },
      { icon: 'cube', text: 'Clay modelling and 3D creations' },
      { icon: 'flower', text: 'Seasonal crafts and festive decorations' },
    ],
  },
  {
    id: 'storytelling',
    name: 'Storytelling',
    kicker: 'Language & imagination',
    icon: 'book-open-text',
    tone: 'butter',
    card: 'Stories that leap off the page and into their imagination.',
    img: { type: 'photo', slug: 'activity-storytelling', widths: [600, 900], alt: 'A teacher reading a picture book to an engaged group of children' },
    lede: 'A great story opens a child’s mind to endless possibilities. Our storytelling sessions are immersive, dramatic and deeply engaging, not just read aloud.',
    paragraphs: [
      'Children listen, visualise, participate and create stories of their own, building vocabulary, listening skills and a lifelong love for books.',
    ],
    highlights: [
      { icon: 'books', text: 'Interactive read-aloud with props and costumes' },
      { icon: 'users-three', text: 'Role-play and puppet storytelling' },
      { icon: 'star', text: 'Children create and narrate their own stories' },
      { icon: 'chat-circle-text', text: 'Vocabulary building through themed story weeks' },
    ],
  },
  {
    id: 'abacus',
    name: 'Abacus',
    kicker: 'Numbers & focus',
    icon: 'math-operations',
    tone: 'mint',
    card: 'Counting, patterns and early maths, one bead at a time.',
    img: { type: 'svg', src: 'images/optimized/activity-abacus.svg', width: 800, height: 800, alt: 'Illustration of a colourful wooden abacus with rows of beads' },
    lede: 'Our abacus sessions make early maths hands-on and friendly. Using colourful beads, children learn to count, recognise numbers and explore simple addition and subtraction.',
    paragraphs: [
      'The activities also build concentration, memory and hand-eye coordination, giving children confidence with numbers through play.',
    ],
    highlights: [
      { icon: 'math-operations', text: 'Counting and basic maths through touch and play' },
      { icon: 'brain', text: 'Concentration and memory' },
      { icon: 'eye', text: 'Hand-eye coordination' },
      { icon: 'confetti', text: 'Hands-on learning that feels like a game' },
    ],
  },
  {
    id: 'dance-music',
    name: 'Dance & Music',
    kicker: 'Rhythm & movement',
    icon: 'music-notes',
    tone: 'sky',
    card: 'Drums, rhythm and whole-body joy.',
    img: { type: 'photo', slug: 'activity-dance-music', widths: [600, 900], alt: 'Children playing percussion instruments and dancing in a classroom' },
    lede: 'Music and movement are a child’s natural language. Our Dance & Music sessions are a joyful mix of rhythm, expression and creativity.',
    paragraphs: [
      'Early music experiences support language, memory and emotional well-being. Weekly sessions blend traditional and modern music with free, expressive movement.',
    ],
    highlights: [
      { icon: 'music-notes', text: 'Percussion, rhythm and instrument exploration' },
      { icon: 'person-simple-run', text: 'Free movement and simple choreography' },
      { icon: 'microphone-stage', text: 'Singing, rhymes and group performances' },
      { icon: 'confetti', text: 'Annual concerts and cultural celebrations' },
    ],
  },
  {
    id: 'outdoor-play',
    name: 'Outdoor Play & Yoga',
    kicker: 'Active & healthy',
    icon: 'plant',
    tone: 'peach',
    card: 'Fresh air, friendly races and space to just be.',
    img: { type: 'photo', slug: 'activity-outdoor-play', widths: [600, 900], alt: 'Children running and playing together on a playground' },
    lede: 'There is nothing quite like the outdoors to let children be themselves. Our safe, age-appropriate playground offers daily time for movement, social play and nature.',
    paragraphs: [
      'Beyond physical development, outdoor play teaches teamwork, problem-solving and resilience, while simple yoga and stretching help children slow down and notice their bodies.',
    ],
    highlights: [
      { icon: 'sun', text: 'Safe, age-appropriate playground time' },
      { icon: 'soccer-ball', text: 'Games, sports and team challenges' },
      { icon: 'leaf', text: 'Nature walks and garden exploration' },
      { icon: 'person-arms-spread', text: 'Yoga, stretching and body awareness' },
    ],
  },
];

export const DAYS = [
  { day: 'Monday', icon: 'sun-horizon', tone: 'rose', morning: 'Circle time & rhymes', afternoon: 'Art & craft' },
  { day: 'Tuesday', icon: 'book-open-text', tone: 'butter', morning: 'Storytelling session', afternoon: 'Outdoor play' },
  { day: 'Wednesday', icon: 'music-notes', tone: 'mint', morning: 'Dance & music', afternoon: 'Clay & craft' },
  { day: 'Thursday', icon: 'puzzle-piece', tone: 'sky', morning: 'Concept learning play', afternoon: 'Storytelling & drama' },
  { day: 'Friday', icon: 'confetti', tone: 'peach', morning: 'Outdoor play & sports', afternoon: 'Show & tell / free play' },
];

// Gallery manifest. Captions are event-based labels (owner to refine per photo).
const GALLERY_META = {
  annualday: {
    catLabel: 'Annual Day',
    alt: 'Children, teachers and families gathered on stage for the Angel Dale Annual Day celebration',
  },
  rathyatra: {
    catLabel: 'Rath Yatra',
    alt: 'Children and teachers celebrating Rath Yatra with a decorated chariot and marigold garlands',
  },
  rabindrajayanti: {
    catLabel: 'Rabindra Jayanti',
    alt: 'Children and teachers dressed in traditional Bengali attire for Rabindra Jayanti at Angel Dale',
  },
  events: {
    catLabel: 'School Events',
    alt: 'Children, parents and teachers celebrating a special school event at Angel Dale',
  },
};
const PORTRAIT_RE = /^(rath-yatra-03|rath-yatra-05|rabindra-jayanti-05)$/;
const GALLERY_GROUPS = [
  ['annual-day', 'annualday', 5],
  ['rath-yatra', 'rathyatra', 5],
  ['rabindra-jayanti', 'rabindrajayanti', 5],
  ['events', 'events', 5],
];
export const GALLERY = GALLERY_GROUPS.flatMap(([slugBase, cat, count]) => {
  const meta = GALLERY_META[cat];
  return Array.from({ length: count }, (_, i) => {
    const n = i + 1;
    const slug = `${slugBase}-0${n}`;
    const portrait = PORTRAIT_RE.test(slug);
    return {
      slug,
      cat,
      catLabel: meta.catLabel,
      n,
      portrait,
      aspect: portrait ? '2 / 3' : '3 / 2',
      widths: [400, 800],
      alt: `${meta.alt} (photo ${n} of ${count})`,
      caption: `${meta.catLabel} · ${String(n).padStart(2, '0')}`,
    };
  });
});

export const GALLERY_FILTERS = [
  { id: 'all', label: 'All photos' },
  { id: 'annualday', label: 'Annual Day' },
  { id: 'rathyatra', label: 'Rath Yatra' },
  { id: 'rabindrajayanti', label: 'Rabindra Jayanti' },
  { id: 'events', label: 'School Events' },
];

// Home page gallery preview (6 tiles, masonry). Scenes are described factually.
export const HOME_PREVIEW = [
  {
    slug: 'annual-day-02', cat: 'annualday', catLabel: 'Annual Day', caption: 'Annual Day · 02', aspect: '4 / 5',
    alt: 'Children in tricolour outfits performing at the Angel Dale Annual Day',
  },
  {
    slug: 'rath-yatra-01', cat: 'rathyatra', catLabel: 'Rath Yatra', caption: 'Rath Yatra · 01', aspect: '3 / 2',
    alt: 'Children and teachers sitting together with a marigold-decorated chariot for Rath Yatra',
  },
  {
    slug: 'events-01', cat: 'events', catLabel: 'School Events', caption: 'A sweet celebration', aspect: '4 / 5',
    alt: 'Children, mothers and teachers gathered around a cake at a school celebration',
  },
  {
    slug: 'preview-play', cat: 'events', catLabel: 'Learning moments', caption: 'Project day', aspect: '16 / 10',
    alt: 'Children standing proudly with a handmade project at Angel Dale',
  },
  {
    slug: 'rabindra-jayanti-01', cat: 'rabindrajayanti', catLabel: 'Rabindra Jayanti', caption: 'Rabindra Jayanti · 01', aspect: '3 / 2',
    alt: 'Children and teachers dressed in traditional Bengali attire for Rabindra Jayanti',
  },
  {
    slug: 'annual-day-05', cat: 'annualday', catLabel: 'Annual Day', caption: 'Annual Day · 05', aspect: '4 / 3',
    alt: 'Children and teachers celebrating together at the Angel Dale Annual Day',
  },
];

export const LEGAL = {
  effective: 'December 2026',
};
