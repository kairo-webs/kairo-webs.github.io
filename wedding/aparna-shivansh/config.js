/* ------------------------------------------------------------------
   KAIRO · Shiv Parvati wedding invitation
   Naye client ke liye sirf YE file badlo.
   (index.html me <title> aur WhatsApp preview ke 3 meta tags bhi.)
   Guest ka naam link me: ?to=Sharma%20Family
------------------------------------------------------------------- */
window.INVITE = {
  bride: "Aparna", groom: "Shivansh",
  day: "25", month: "April 2027",
  dateLine: "25 April 2027", city: "Triyuginarayan, Uttarakhand",
  countdownTo: "2027-04-25T17:00:00+05:30",
  blessings: ["Smt. Savitri & Shri Ramesh Dixit", "Smt. Vimla & Shri Govind Bahuguna"],
  inviteLine: "With full hearts, the Dixit family invites you and your family to the wedding of our son",
  groomFamily: ["Grandson of Smt. Savitri & Shri Ramesh Dixit", "Son of Mrs. Rekha & Mr. Anil Dixit"],
  brideFamily: ["Granddaughter of Smt. Vimla & Shri Govind Bahuguna", "Daughter of Mrs. Sunita & Mr. Harish Bahuguna"],
  // Koi function nahi hai? Uski line hata do. maps = Google Maps me jo likhkar jagah milti hai.
  functions: [
    { name: "Ring Ceremony", date: "Friday, 23 April", time: "11 AM", place: "Deodar Lawn, Sonprayag", maps: "Sonprayag, Uttarakhand" },
    { name: "Haldi & Mehendi", date: "Friday, 23 April", time: "4 PM", place: "Riverside Garden, Sonprayag", maps: "Sonprayag, Uttarakhand" },
    { name: "Mayra", date: "Saturday, 24 April", time: "11 AM", place: "Bahuguna Home, Triyuginarayan", maps: "Triyuginarayan, Uttarakhand" },
    { name: "Sangeet Night", date: "Saturday, 24 April", time: "7 PM", place: "Deodar Lawn, Sonprayag", maps: "Sonprayag, Uttarakhand" },
    { name: "Wedding", date: "Sunday, 25 April", time: "5 PM", place: "Triyuginarayan Temple", maps: "Triyuginarayan Temple, Uttarakhand" },
    { name: "Reception", date: "Monday, 26 April", time: "7 PM", place: "Ganga View Lawns, Rishikesh", maps: "Rishikesh, Uttarakhand" },
  ],
  story: "It began with one missed bus in Rishikesh and two cups of chai while we waited for the next. Nine years later we are still sharing the chai. Now we want everyone we love in one valley, dancing, eating and arguing about the playlist. Come early, stay late, and walk the last hill with us.",
  small: ["img/m1.webp", "img/m2.webp", "img/m3.webp", "img/m4.webp", "img/m5.webp"],   // 5 chhoti photos
  photo: "img/photo.webp",                                                               // 1 badi photo
  calendar: { start: "20270423T053000Z", end: "20270426T163000Z" },
  replyBy: "25 March 2027",
  countdownLine: "Two families have been counting for months. We cannot wait to see you there.",
  whatsapp: "",            // country code ke saath, + ke bina. jaise "919876543210"
  hashtag: "#ShivanshKiAparna",
  song: "music/song.mp3",  // wahi gaana jo Anaya & Rudra, Meher & Aarav aur Saanvi & Vivaan me hai. Khaali "" = built-in music
};
