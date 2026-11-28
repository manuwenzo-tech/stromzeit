import { buildIcs } from './ics';

describe('buildIcs', () => {
  const ics = buildIcs(
    {
      uid: 'wash-1',
      title: 'Waschmaschine starten; jetzt, bitte',
      description: 'Zeile 1\nZeile 2',
      start: Date.UTC(2026, 10, 29, 11),
      durationMinutes: 120,
    },
    Date.UTC(2026, 10, 28, 12),
  );

  it('creates a valid calendar with CRLF line endings', () => {
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics).toContain('END:VCALENDAR\r\n');
  });

  it('writes UTC times and the alarm', () => {
    expect(ics).toContain('DTSTART:20261129T110000Z');
    expect(ics).toContain('DTEND:20261129T130000Z');
    expect(ics).toContain('TRIGGER:PT0M');
  });

  it('escapes special characters', () => {
    const BS = '\\';
    expect(ics).toContain(`SUMMARY:Waschmaschine starten${BS}; jetzt${BS}, bitte`);
    expect(ics).toContain('DESCRIPTION:Zeile 1\\nZeile 2');
  });
});
