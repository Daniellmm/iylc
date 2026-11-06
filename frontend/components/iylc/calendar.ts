import { iylc } from './iylc-data';

// One description of the evening, shared by the page, the .ics file and the Google Calendar link.
export const eventTitle = `${iylc.name} ${iylc.year}: ${iylc.theme}`;
export const eventLocation = `${iylc.venue}, ${iylc.venueArea}`;

// Calendar apps want UTC stamps such as 20270123T150000Z.
export const toUtcStamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

// Works in any browser, including WhatsApp and Instagram's in-app ones, which often can't open .ics files.
export const googleCalendarUrl = `https://calendar.google.com/calendar/render?${new URLSearchParams({
  action: 'TEMPLATE',
  text: eventTitle,
  dates: `${toUtcStamp(iylc.startsAt)}/${toUtcStamp(iylc.endsAt)}`,
  location: eventLocation,
  ctz: 'Africa/Lagos',
})}`;

// schema.org Event data, so search engines and phone assistants can recognise the evening.
export const eventJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: eventTitle,
  startDate: iylc.startsAt,
  endDate: iylc.endsAt,
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  isAccessibleForFree: true,
  location: {
    '@type': 'Place',
    name: iylc.venue,
    address: { '@type': 'PostalAddress', streetAddress: 'Olororo, Ojoo', addressLocality: 'Ibadan', addressRegion: 'Oyo', addressCountry: 'NG' },
  },
  organizer: { '@type': 'Organization', name: 'Men of Issachar Vision Inc.' },
};
