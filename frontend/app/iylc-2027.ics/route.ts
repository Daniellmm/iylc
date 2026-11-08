import { eventLocation, eventTitle, toUtcStamp } from '../../components/iylc/calendar';
import { iylc, portal } from '../../components/iylc/iylc-data';

// The "Add to calendar" file, built from the same data the page shows so the two never disagree.
const escapeText = (value: string) => value.replace(/[\\;,]/g, (character) => `\\${character}`);

export function GET(request: Request) {
  // Link the entry back to wherever the site is hosted, so people can find their way back in January.
  const siteUrl = new URL(request.url).origin;
  const body = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Men of Issachar Vision//IYLC 2027//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:iylc-2027@menofissacharvision.com',
    `DTSTAMP:${toUtcStamp(new Date().toISOString())}`,
    `DTSTART:${toUtcStamp(iylc.startsAt)}`,
    `DTEND:${toUtcStamp(iylc.endsAt)}`,
    `SUMMARY:${escapeText(eventTitle)}`,
    `LOCATION:${escapeText(eventLocation)}`,
    `DESCRIPTION:${escapeText(`Register free at ${portal.register}`)}`,
    `URL:${siteUrl}/`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="iylc-2027.ics"',
    },
  });
}
