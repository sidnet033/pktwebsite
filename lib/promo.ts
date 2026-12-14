// Promo box: a pop-up on the home page for exhibitions, awards and other news.
//
// To turn it off, set `enabled: false`. It also switches itself off at `until` (leave empty for no end date).
// To change the pictures, put images in public/promo/ and edit `slides` (give each picture's width and height in pixels).
// The pop-up takes the shape of the first picture, up to `width` px wide on big screens.
// One slide shows a single picture; two or more become a carousel. The words shown to screen readers are in lib/i18n/en.ts and pt.ts.
export const PROMO = {
  enabled: true,
  until: "2027-02-25T00:00:00+05:30", // ELECRAMA 2027 ends 24 February: hidden from midnight India time
  intervalMs: 5000,
  width: 1100,
  slides: [
    { src: "/promo/elecrama-2027.jpg", width: 1600, height: 533, alt: "Meet Pai Kane Transformers at ELECRAMA 2027, 20 to 24 February 2027, India Expo Mart, Greater Noida, Delhi NCR. Hall 14-15, Stall H15-C40" },
  ],
};
