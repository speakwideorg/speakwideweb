import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);

export interface ICalendarEvent {
  uid: string;
  title: string;
  description: string;
  location: string;
  start: string | Date;
  end: string | Date;
}

/**
 * Calendar-friendly UTC timestamp: 20261210T190000Z.
 * Convert to UTC before formatting; formatting local time and appending `Z`
 * shifts the event by the viewer's UTC offset (e.g. 2:00 PM EST saved as 2:00 PM UTC).
 */
export const toCalendarUtc = (date: string | Date) =>
  dayjs(date).utc().format('YYYYMMDDTHHmmss[Z]');

export const buildGoogleCalendarUrl = (event: ICalendarEvent) => {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${toCalendarUtc(event.start)}/${toCalendarUtc(event.end)}`,
    details: event.description,
    location: event.location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

/** RFC 5545 §3.3.11 TEXT escaping. */
const escapeIcsText = (value: string) =>
  value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n');

/** RFC 5545 §3.1: fold lines longer than 75 octets with CRLF + a single space. */
const foldIcsLine = (line: string) => {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;

  const parts: string[] = [];
  let current = '';
  let currentBytes = 0;
  // Iterate by code point so multi-byte characters are never split.
  for (const char of Array.from(line)) {
    const charBytes = encoder.encode(char).length;
    const limit = parts.length === 0 ? 75 : 74; // continuation lines start with a space
    if (currentBytes + charBytes > limit) {
      parts.push(current);
      current = '';
      currentBytes = 0;
    }
    current += char;
    currentBytes += charBytes;
  }
  parts.push(current);
  return parts.join('\r\n ');
};

export const buildIcsContent = (event: ICalendarEvent) => {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SpeakWide//Sessions//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${escapeIcsText(event.uid)}`,
    `DTSTAMP:${toCalendarUtc(new Date())}`,
    `DTSTART:${toCalendarUtc(event.start)}`,
    `DTEND:${toCalendarUtc(event.end)}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `LOCATION:${escapeIcsText(event.location)}`,
    `DESCRIPTION:${escapeIcsText(event.description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return `${lines.map(foldIcsLine).join('\r\n')}\r\n`;
};

/** Triggers a browser download of the event as an .ics file (Apple Calendar, Outlook). */
export const downloadIcsFile = (event: ICalendarEvent, fileName: string) => {
  const blob = new Blob([buildIcsContent(event)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName.endsWith('.ics') ? fileName : `${fileName}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/** Google Maps driving directions to a street address (works on desktop and mobile browsers). */
export const buildMapsDirectionsUrl = (location: string) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(location.trim())}`;
