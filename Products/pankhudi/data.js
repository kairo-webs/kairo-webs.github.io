// Everything a shop owner would change is in this file: flowers, words, prices, phone.
export const SHOP = { name: 'pankhudi', whatsapp: '', city: 'Jaipur', from: 1450 };

// a, b: middle and edge of the background, wash: the colour that floods in first, ink: writing, rib: ribbon light and dark side
export const FL = [
  { id: 'rose', word: 'Roses', label: 'Laal Mehfil', head: ['Say it', 'in deep', 'red.'], line: 'For the words that stay stuck in the throat.', made: 'Fourteen red roses, gypsophila, eucalyptus', feel: 'Love', price: 2450, a: '#b0164f', b: '#4a0527', wash: '#d98aa8', ink: '#fff1ea', rib: ['#f7a9b8', '#a8103a'], dark: 1 },
  { id: 'peony', word: 'Peonies', label: 'Gulabi Subah', head: ['Soft as', 'a Sunday', 'morning.'], line: 'Big, sleepy flowers that open a little more each day.', made: 'Nine peonies in two pinks, buds, blush paper', feel: 'Tenderness', price: 3650, a: '#fffdfa', b: '#f3c9d2', wash: '#f0a9bf', ink: '#6a2740', rib: ['#f6cdd6', '#b56d80'] },
  { id: 'sun', word: 'Sunflowers', label: 'Dhoop', head: ['Post', 'someone', 'the sun.'], line: 'Seven of them, tall and cheerful, for a grey week.', made: 'Seven sunflowers, white filler, satin bow', feel: 'Joy', price: 1450, a: '#fffef2', b: '#f3d46a', wash: '#ecbe2b', ink: '#5c3b06', rib: ['#f7d774', '#a8780f'] },
  { id: 'lav', word: 'Lavender', label: 'Neeli Shaam', head: ['A quiet', 'room in', 'a bunch.'], line: 'Smells calm for weeks, and dries beautifully.', made: 'Ninety stems of lavender, lilac tissue', feel: 'Calm', price: 1950, a: '#6a50bd', b: '#271659', wash: '#a898ea', ink: '#f4efff', rib: ['#e3dcff', '#5b45b0'], dark: 1 },
  { id: 'lily', word: 'Lilies', label: 'Chaandni', head: ['White,', 'and nothing', 'to add.'], line: 'For respect, for prayer, for a clean new page.', made: 'Eight white lilies, long buds, cream silk', feel: 'Respect', price: 2250, a: '#fffffd', b: '#d9d8c4', wash: '#c6cab4', ink: '#3c4330', rib: ['#f3ead7', '#a3977b'] },
  { id: 'tulip', word: 'Tulips', label: 'Pehli Baarish', head: ['For a', 'brand new', 'start.'], line: 'New job, new home, new baby, new you.', made: 'Fourteen tulips in coral, orange and peach', feel: 'New beginnings', price: 2850, a: '#fffaf5', b: '#f7b79f', wash: '#f08a70', ink: '#7a2a1c', rib: ['#ffd2bd', '#c4614a'] },
];

// single stems for "make your own"; h: how tall the flower stands in the bunch
export const STEMS = [
  { id: 'rose', name: 'Rose', says: 'I love you', price: 90 }, { id: 'peony', name: 'Peony', says: 'You are precious', price: 320 }, { id: 'sun', name: 'Sunflower', says: 'You make me smile', price: 120 },
  { id: 'lav', name: 'Lavender', says: 'Rest a little', price: 45 }, { id: 'lily', name: 'Lily', says: 'With respect', price: 180 }, { id: 'tulip', name: 'Tulip', says: 'Here is to new things', price: 160 },
  { id: 'euca', name: 'Eucalyptus', says: 'Get well', price: 40 }, { id: 'gyp', name: 'Gypsophila', says: 'Always', price: 50 }, { id: 'fern', name: 'Fern', says: 'Honestly', price: 30 },
];
export const WRAP = 150, MAX = 15;

export const OCC = [
  { id: 'wedding', name: 'Weddings', text: 'Tables, stage, car and garlands. We visit the venue first.', from: 'from ₹18,000' },
  { id: 'birthday', name: 'Birthdays', text: 'A bunch in their favourite colour, with a handwritten card.', from: 'from ₹950' },
  { id: 'home', name: 'Flowers for home', text: 'A fresh vase every Monday. Stop or skip any week.', from: '₹2,400 a month' },
  { id: 'door', name: 'Just because', text: 'No date, no reason. These get the best reactions.', from: 'from ₹650' },
];
export const rs = (n) => '₹' + n.toLocaleString('en-IN');
export const wa = (t) => `https://wa.me/${SHOP.whatsapp}?text=` + encodeURIComponent(t);
