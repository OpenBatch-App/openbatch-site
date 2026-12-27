/* The calendar files: one per feed, which calendar apps check again on their own, and one per event for "Add to calendar". */
const { moment, day } = require('../tools/calendar-lib.js');
module.exports = class {
  data() { return { pagination: { data: 'calendar.files', size: 1, alias: 'cal' }, permalink: d => `/calendar/${d.cal.file}.ics`, eleventyExcludeFromCollections: true } }
  async render({ cal, site }) {
    const { ICalCalendar } = await import('ical-generator');
    const out = new ICalCalendar({ name: cal.name, prodId: { company: 'OpenBatch', product: 'OpenCalendar', language: 'EN' }, ...(cal.feed ? { ttl: 60 * 60 * 24, url: `${site.url}/calendar/${cal.file}.ics` } : {}) });
    for (const e of cal.events) {
      const next = new Date(+day(e.last) + 864e5); /* an all-day event ends on the morning after its last day */
      const time = e.from ? { start: moment(e.start, e.from, e.zone), end: e.to ? moment(e.last, e.to, e.zone) : new Date(+moment(e.start, e.from, e.zone) + 72e5) } : { start: day(e.start), end: next, allDay: true, timezone: 'UTC' };
      out.createEvent({ id: e.id + '@openbatch.app', stamp: day(e.checked), ...time, summary: e.title, location: [e.venue, e.city].filter(Boolean).join(', '), url: e.url,
        description: `${e.note}\n\nOrganizer: ${e.organizer}\n${e.from && !e.to ? 'The organizer lists only a start time.\n' : ''}Checked ${e.checkedOn}. Confirm with the organizer before you travel: ${e.url}` });
    }
    return out.toString();
  }
};
