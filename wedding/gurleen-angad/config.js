/* ------------------------------------------------------------------
   KAIRO · Chhatri, Anand Karaj invitation
   Naye client ke liye sirf YE file badlo.
   (index.html me <title> aur WhatsApp preview ke meta tags bhi.)
------------------------------------------------------------------- */
window.INVITE = {
  bride: "Gurleen", groom: "Angad",
  brideFull: "Gurleen Kaur Dhillon", groomFull: "Angad Singh Grewal",
  brideParents: "Daughter of Harpreet & Balwinder Dhillon", groomParents: "Son of Manjit & Kulwant Grewal",
  date: "2027-11-21", start: "2027-11-21T10:00:00+05:30", city: "Amritsar, Punjab",
  blessing: ["With the blessings of", "Guru Nanak Dev Ji"],
  invite: ["With Waheguru’s grace,", "the Dhillon and Grewal families ask you", "to join the Anand Karaj of"],
  times: "Milni at 9 am · Anand Karaj at 10 am", place: "Gurdwara Sahib, Ranjit Avenue, Amritsar",
  after: "Stay for langar with both families.",
  heroPhoto: "img/hero.webp",                       // couple ki photo, gold frame ke andar
  days: "19 – 21 November",
  // maps = Google Maps me jo likhkar jagah milti hai. from/to = calendar ka time (India time)
  events: [
    { name: "Mehndi", when: "Friday 19 November · 12 noon", place: "Haveli Gulzar", address: "Airport Road, Amritsar", note: ["Henna, chole kulche", "and old songs in the sun."], maps: "Airport Road, Amritsar", from: "20271119T120000", to: "20271119T160000", photo: "img/e1.webp",
      look: "Marigold & sage", wear: ["A Patiala suit or a light kurta.", "Short sleeves help with the henna."], outfit: "img/o1.webp", ribbon: ["#e2a413", "#6d7a45"] },
    { name: "Jaggo", when: "Saturday 20 November · 7 pm", place: "Haveli Gulzar", address: "Airport Road, Amritsar", note: ["Wear shoes you can dance in.", "The dhol starts before dinner."], maps: "Airport Road, Amritsar", from: "20271120T190000", to: "20271120T233000", photo: "img/e2.webp",
      look: "Magenta & orange", wear: ["Phulkari, parandi, bright turbans.", "The louder the colour, the better."], outfit: "img/o2.webp", ribbon: ["#b5135f", "#dc6a1c"] },
    { name: "Anand Karaj", when: "Sunday 21 November · 10 am", place: "Gurdwara Sahib", address: "Ranjit Avenue, Amritsar", note: ["Milni at 9 am, the Anand Karaj", "at 10 am, then langar."], maps: "Ranjit Avenue, Amritsar", from: "20271121T090000", to: "20271121T140000", photo: "img/e3.webp",
      look: "Powder blue & peach", wear: ["Soft colours, please cover your head.", "We keep spare scarves at the door."], outfit: "img/o3.webp", ribbon: ["#a9c1e6", "#f0b895"] },
    { name: "Reception", when: "Sunday 21 November · 7:30 pm", place: "The Glass Court", address: "Mall Road, Amritsar", note: ["Dinner, a few speeches", "and one very long dance floor."], maps: "Mall Road, Amritsar", from: "20271121T193000", to: "20271121T233000", photo: "img/e4.webp",
      look: "Wine & midnight", wear: ["Velvet, silk or a dark suit.", "Dress for a long evening."], outfit: "img/o4.webp", ribbon: ["#6d1330", "#20264f"] },
  ],
  film: [
    { photo: "img/f1.webp", line: "Quietly certain" },
    { photo: "img/f2.webp", line: "Hand in hand" },
    { photo: "img/f3.webp", line: "One more dance" },
  ],
  replyBy: "20 October 2027",
  whatsapp: "",               // country code ke saath, + ke bina. jaise "919876543210"
  song: "music/song.mp3",     // khaali "" = koi gaana nahi
};
