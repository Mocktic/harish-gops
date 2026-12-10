// All invitation content lives here. Edit this file to change names, the event or the timing.

export default {
  bride: { name: 'Gopika', ta: 'கோபிகா', home: 'Chennai', homeTa: 'சென்னை' },
  groom: { name: 'Harish', ta: 'ஹரீஷ்', home: 'Trichy', homeTa: 'திருச்சி' },

  event: {
    title: 'Reception',
    titleTa: 'திருமண வரவேற்பு',
    date: '2027-01-19',
    // 24-hour IST. Only the countdown uses it. PLACEHOLDER until the reception time is confirmed.
    start: '19:00',
    venue: 'The Savera',
    area: 'Mylapore, Chennai',
    map: 'https://maps.app.goo.gl/kBxr4ChZmVJtroEg8',
  },

  // The wedding (muhurtham) the next morning, shown on the last page
  wedding: {
    title: 'Wedding',
    titleTa: 'திருமணம்',
    date: '2027-01-20',
    time: '9:00 AM onwards',
    venue: 'Arulmigu Ashtalakshmi Temple',
    area: 'Besant Nagar, Chennai',
    // PLACEHOLDER: a Maps search. Replace with the exact Google Maps link if you have one.
    map: 'https://www.google.com/maps/search/?api=1&query=Arulmigu+Ashtalakshmi+Temple+Besant+Nagar+Chennai',
  },

  // Seconds each chapter plays. Trichy and Chennai (the names) are in every invite; then the
  // events this link is for. The invite stays on the last chapter at the end.
  chapters: { trichy: 4, chennai: 4.5, reception: 4.5, wedding: 5 },

  // One link per guest list: https://<site>/?invite=<name>. No ?invite= means `defaultInvite`.
  invites: {
    all: ['reception', 'wedding'],
    reception: ['reception'],
    wedding: ['wedding'],
  },
  defaultInvite: 'all',

  // Google Apps Script web-app URL that records the name typed on the cover (see GUEST-SHEET.md).
  // Empty = not connected yet: names are only kept in the guest's own browser.
  guestLog: { endpoint: 'https://script.google.com/macros/s/AKfycbykflfK1V-MibASYRmjOhylDRm0t_da0_mRtm1cGAP6ym1J2K-bG_LpxERykuEXCGr-/exec' },

  musicVolume: 0.85,
};
