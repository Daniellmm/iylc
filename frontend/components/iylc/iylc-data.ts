const startTimeLabel = '4 PM';
const endTimeLabel = '8:30 PM';

export const iylc = {
  name: 'International Young Leaders Conference',
  year: 2027,
  theme: 'Revivals',
  startsAt: '2027-01-23T16:00:00+01:00',
  endsAt: '2027-01-23T20:30:00+01:00',
  dateLabel: 'Saturday 23 January 2027',
  shortDateLabel: '23 January',
  startTimeLabel,
  endTimeLabel,
  timeLabel: `${startTimeLabel} – ${endTimeLabel}`,
  timeZoneLabel: 'West Africa Time (WAT)',
  venue: 'Leadership & Missions Conference Centre',
  venueArea: 'Olororo, Ojoo, Ibadan',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Leadership%20and%20Missions%20Conference%20Centre%2C%20Olororo%2C%20Ojoo%2C%20Ibadan',
  audience: 'One evening for young ministers, campus and community leaders, professionals and builders who want their faith to shape how they lead.',
};

export const heroTaglines = ['An evening to be revived', 'An evening to be set on fire', 'An evening to be sent'];

export const about = {
  organiser: 'Organised by the Men of Issachar Vision',
  statement: 'We gather vibrant young leaders to be equipped for purpose-driven leadership and Kingdom relevance, so they leave as the impactful voices of their generation.',
  pillars: [
    { title: 'Leadership strategy', text: 'Practical insight for leading teams, ministries and organisations with clarity.' },
    { title: 'Spiritual fervency', text: 'Passionate teaching and worship that rekindle your fire for God.' },
    { title: 'National relevance', text: 'A clear view of how your faith can shape your city and your nation.' },
  ],
  // Two columns that move against each other as the page scrolls. Placeholders until the IYLC photos
  // arrive: swap the files here, any shape works (tiles alternate tall and square and crop to fit).
  photoColumns: [
    [
      { src: '/images/photos/lp-about-1.webp', alt: 'A young worship leader singing on stage' },
      { src: '/images/photos/lp-hero.webp', alt: 'Delegates filling the main hall' },
      { src: '/images/photos/lp-host-2.webp', alt: 'Rev. Stella Ajetomobi' },
      { src: '/images/church-building.jpeg', alt: 'The Leadership & Missions Conference Centre' },
    ],
    [
      { src: '/images/photos/lp-hero-m.webp', alt: 'A minister preaching to a full hall' },
      { src: '/images/photos/lp-about-2.webp', alt: 'A minister teaching from the stage' },
      { src: '/images/photos/lp-host-1.webp', alt: 'Rev. Samson Ajetomobi' },
      { src: '/images/photos/gallery-preaching.webp', alt: 'A minister preaching in the main hall' },
    ],
  ],
};

export const audience = {
  intro: 'If you lead anything, or are getting ready to, this evening is for you.',
  groups: [
    { title: 'General Overseers & Heads of Ministries', text: 'Young and emerging General Overseers committed to raising the next generation of transformative leaders.' },
    { title: 'Campus & Community Leaders', text: 'Ready to develop stronger leadership capacity and clarity of purpose.' },
    { title: 'Young Ministers', text: 'This is your launching ground for greater Kingdom relevance.' },
    { title: 'Vision-Driven Professionals', text: 'Ambitious individuals passionate about excellence in their careers.' },
    { title: 'Seekers of Spiritual Growth', text: 'Hungry for deeper fellowship, stronger faith, and renewed fire.' },
    { title: 'Entrepreneurs & Innovators', text: 'IYLC equips you to lead industries with wisdom and impact.' },
    { title: 'Emerging Purpose-Driven Leaders', text: 'Ready to grow spiritually, mentally, and strategically for a life of impact.' },
  ],
};

export const speakers = {
  portrait: { src: '/images/photos/hosts.webp', alt: 'Portrait of the hosts', width: 1145, height: 1373 },
  // Ordered as they stand in the portrait: Stella on the left, Samson on the right.
  hosts: [
    { name: 'Rev. Stella Ajetomobi', role: 'Vice-President, Men of Issachar Vision Inc.' },
    { name: 'Rev. Samson Ajetomobi', role: 'President, Men of Issachar Vision Inc.' },
  ],
  guests: {
    label: 'Guest ministers',
    title: 'More voices are on the way.',
    text: "The full line-up for IYLC 2027 will be announced soon. Register and we'll send it to you.",
  },
};

export const merch = {
  title: 'The Revivals collection',
  note: 'Pay online, collect at the venue.',
  pickup: 'Pay online, then collect your order at the venue on 23 January.',
  // The first item takes the tall feature tile, so it must be the portrait photo.
  items: [
    { name: 'Hoodie', price: 15000, image: '/images/merch/iylc/hoodie.webp', alt: 'Black Revivals hoodie, front and back', description: 'The Revivals hoodie in black, printed front and back.' },
    { name: 'Washed Roundneck Tee', price: 12000, image: '/images/merch/iylc/washed-tee.webp', alt: 'Acid-washed black Revivals tee, front and back', description: 'An acid-washed black roundneck tee with the Revivals print front and back.' },
    { name: 'Polo T-shirt', price: 11000, image: '/images/merch/iylc/polo.webp', alt: 'Navy Revivals polo shirt, front and back', description: 'A navy polo with white trim and the Revivals print front and back.' },
    { name: 'Baseball Jacket', price: 15000, image: '/images/merch/iylc/baseball-jacket.webp', alt: 'Cream Revivals baseball jacket, front and back', description: 'A cream button-up baseball jacket with navy trim and the Revivals print.' },
    { name: 'Regular Roundneck Tee', price: 8000, image: '/images/merch/iylc/regular-tee.webp', alt: 'Black Revivals tee, front and back', description: 'A black roundneck tee with the Revivals print front and back.' },
  ],
  // No photo yet, and the price is a range until the cap options are confirmed.
  cap: { name: 'Face Cap', priceLabel: '₦3,000 – ₦7,000' },
};

// The registration pop-up (components/iylc/RegistrationModal2.tsx).
export const registration = {
  // The backend's three roles. The label is what people see.
  roles: [
    { value: 'Delegate', label: 'Delegate' },
    { value: 'Minister', label: 'Minister' },
    { value: 'International delegate', label: 'From outside Nigeria' },
  ],
  // IYLC 2027 is one evening, in person only, with no accommodation, so these are sent for everyone.
  // The backend still requires a mode and at least one day (its allowed days include 'Sat 23').
  attendance: { mode: 'Onsite in Ibadan', days: ['Sat 23'], needsAccommodation: false },
};

// The shop pages (/shop, a product, the cart and the pickup pass after payment).
export const shop = {
  sizeNote: 'Choose your size when you collect.',
  // How buying works, start to finish.
  steps: [
    { title: 'Add to cart', text: 'Pick what you want. No account needed to browse.' },
    { title: 'Pay with Paystack', text: 'Confirm your email with a 6-digit code, then pay securely.' },
    { title: 'Collect on 23 January', text: 'Show your pickup code at the merch stand at the venue and choose your size.' },
  ],
  checkoutNote: "You'll confirm your email with a 6-digit code before paying. Payment is handled securely by Paystack.",
  pickupNote: 'Show this at the merch stand at the venue on 23 January.',
};

export const gallery = {
  title: 'Moments from past gatherings',
  // Add IYLC photos here as they arrive; width and height keep each tile in the photo's own shape.
  photos: [
    { src: '/images/photos/lp-about-1.webp', alt: 'A young worship leader singing on stage', caption: 'Worship', width: 538, height: 340 },
    { src: '/images/photos/gallery-preaching.webp', alt: 'A minister preaching in the main hall', caption: 'The word', width: 800, height: 500 },
    { src: '/images/photos/lp-about-2.webp', alt: 'A minister teaching from the stage', caption: 'Teaching', width: 527, height: 509 },
    { src: '/images/church-building.jpeg', alt: 'The Leadership & Missions Conference Centre', caption: 'The venue', width: 662, height: 577 },
  ],
};

export const involved = {
  title: "There's a place for you in this",
  volunteer: {
    label: 'Volunteer',
    title: 'Serve on the day',
    text: 'Join one of our volunteer units and contribute your skills to the success of the conference.',
    action: 'Join a volunteer unit',
    // The ministry's own short link, so it follows the form whenever they point it at a new one.
    href: 'https://bit.ly/iylcvolunteer',
  },
  partner: {
    label: 'Partner with us',
    title: 'Support the work',
    text: 'Back the conference and the wider work of the Men of Issachar Vision.',
    action: 'Start a conversation',
  },
  form: {
    title: 'Start a conversation',
    intro: "Tell us how you'd like to support IYLC 2027 and our partnership team will follow up.",
  },
};

export const seat = {
  title: 'Save your place at Revivals',
  // Kept as separate sentences so a line never breaks inside "life-changing".
  text: ['Seats fill up fast every year.', "Don't miss this life-changing encounter."],
  action: 'Register free',
  facts: ['Free', 'Takes a few minutes', 'No password, just a code by email'],
  returning: 'Already registered? Use the same email to see your pass.',
};

export const contact = {
  email: 'mivmandate2010@gmail.com',
  phone: { label: '0808 085 4818', href: 'tel:+2348080854818' },
  address: ['Leadership & Missions Conference Centre', 'Olororo, Ojoo, Ibadan, Nigeria'],
};

export const footer = {
  organisation: 'Men of Issachar Vision',
  legalName: 'Men of Issachar Vision Inc.',
  tagline: ['Understanding the times.', 'Knowing what to do.'],
  links: [
    { label: 'About', href: '#about' },
    { label: 'Who should attend', href: '#audience' },
    { label: 'Speakers', href: '#speakers' },
    { label: 'Schedule', href: '#schedule' },
    { label: 'Gallery', href: '#gallery' },
    { label: 'Get involved', href: '#get-involved' },
    { label: 'Register', href: '#register' },
    { label: 'Shop', href: '/shop' },
  ],
};

export const schedule = {
  dayLabel: 'Saturday 23 January 2027',
  programme: 'The full running order will be shared here and with registered delegates soon.',
};

export const heroImages = {
  feature: { src: '/images/photos/lp-about-1.webp', alt: 'A young worship leader singing on stage' },
  hosts: [
    { src: '/images/photos/lp-host-1m.webp', name: 'Rev. Samson Ajetomobi' },
    { src: '/images/photos/lp-host-2m.webp', name: 'Rev. Stella Ajetomobi' },
  ],
};
