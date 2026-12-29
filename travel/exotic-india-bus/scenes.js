/* Places, colours, flying pieces and where the lamps and the LED board sit on the bus picture. */
window.SCENES = {
 "stops": [
  {
   "id": "delhi",
   "name": "Delhi",
   "word": "DELHI",
   "low": 0.66,
   "led": [
    "DELHI",
    "TO THE HILLS"
   ],
   "src": "img/delhi.webp",
   "ink": "#ffb21a",
   "tone": "linear-gradient(#1b124a66,#1b124a22 60%)",
   "road": false,
   "bits": [
    {
     "n": 1,
     "a": 3.578,
     "z": 0.1,
     "s": 0.9,
     "r": -14
    },
    {
     "n": 6,
     "a": -0.349,
     "z": 0.3,
     "s": 1.05,
     "r": 12
    },
    {
     "n": 0,
     "a": 2.793,
     "z": 0.62,
     "s": 0.8,
     "r": 0
    },
    {
     "n": 0,
     "a": 0.489,
     "z": 0.2,
     "s": 0.7,
     "r": 40
    }
   ]
  },
  {
   "id": "rishikesh",
   "name": "Rishikesh",
   "word": "RISHIKESH",
   "src": "img/rishikesh.webp",
   "pos": "40% 60%",
   "ink": "#ffffff",
   "tone": "linear-gradient(#00a39c30,#007f8a00 45%,#00555c40)",
   "road": "sepia(.45) hue-rotate(120deg) saturate(1.3)",
   "bits": [
    {
     "n": 3,
     "a": 3.491,
     "z": 0.26,
     "s": 1.1,
     "r": -18
    },
    {
     "n": 0,
     "a": -0.384,
     "z": 0.1,
     "s": 0.8,
     "r": 0
    },
    {
     "n": 3,
     "a": 0.384,
     "z": 0.02,
     "s": 0.9,
     "r": 24
    },
    {
     "n": 0,
     "a": 2.618,
     "z": 0.66,
     "s": 0.8,
     "r": 30
    }
   ]
  },
  {
   "id": "mussoorie",
   "name": "Mussoorie",
   "word": "MUSSOORIE",
   "src": "img/mussoorie.webp",
   "pos": "50% 40%",
   "ink": "#fff3f6",
   "tone": "linear-gradient(#d3215fc8,#d92f6c80 34%,#e2447f1f 58%,#6b124066)",
   "road": "sepia(.55) hue-rotate(285deg) saturate(1.7) brightness(.9)",
   "bits": [
    {
     "n": 5,
     "a": 3.491,
     "z": 0.26,
     "s": 1.05,
     "r": -16
    },
    {
     "n": 8,
     "a": -0.454,
     "z": 0.24,
     "s": 1,
     "r": 10
    },
    {
     "n": 4,
     "a": 0.524,
     "z": 0.05,
     "s": 0.95,
     "r": -10
    },
    {
     "n": 8,
     "a": 2.758,
     "z": 0.68,
     "s": 0.8,
     "r": 50
    }
   ]
  },
  {
   "id": "nainital",
   "name": "Nainital",
   "word": "NAINITAL",
   "src": "img/nainital.webp",
   "pos": "50% 40%",
   "ink": "#ffc63d",
   "tone": "linear-gradient(#1a4fc03c,#1746a812 50%,#0a256666)",
   "road": "sepia(.5) hue-rotate(180deg) saturate(1.7) brightness(.9)",
   "bits": [
    {
     "n": 2,
     "a": 3.491,
     "z": 0.24,
     "s": 1.05,
     "r": -20
    },
    {
     "n": 7,
     "a": -0.419,
     "z": 0.16,
     "s": 1.1,
     "r": 14
    },
    {
     "n": 0,
     "a": 0.454,
     "z": 0.05,
     "s": 0.8,
     "r": 0
    },
    {
     "n": 2,
     "a": 2.653,
     "z": 0.64,
     "s": 0.8,
     "r": 60
    }
   ]
  }
 ],
 "bus": {
  "vars": { "--bw": 1314, "--bh": 1429 },
  "led": { "left": "22.37%", "top": "11.2%", "width": "54.49%", "height": "9.24%" },
  "lamps": [{ "left": "16.74%", "top": "76.28%" }, { "left": "84.02%", "top": "76.28%" }]
 },
 "road": "img/road.webp",
 "compare": {
  "rishikesh": {
   "src": "img/c-rishikesh.webp",
   "alt": "Orange temple on the river bank in Rishikesh",
   "who": "Anyone, solo travellers most welcome",
   "what": "River rafting, Neer Waterfall, Triveni Ghat aarti, Ram Jhula and Lakshman Jhula",
   "inc": "Resort stay, DJ night and bonfire"
  },
  "mussoorie": {
   "src": "img/c-mussoorie.webp",
   "alt": "Mist over the roofs of Mussoorie",
   "who": "Girls only",
   "what": "New Year in the mountains with a new gang",
   "inc": "1 night stay"
  },
  "nainital": {
   "src": "img/c-nainital.webp",
   "alt": "Kainchi Dham temple in the pine hills",
   "who": "Anyone who wants darshan and lakes",
   "what": "Kainchi Dham, Golu Devta, Mukteshwar, Nainital and Naukuchiatal",
   "inc": "Stay, breakfast and dinner"
  }
 },
 "moments": [
  [
   0,
   "Pick-up"
  ],
  [
   4,
   "Intro on the bus"
  ],
  [
   7,
   "Dinner time"
  ],
  [
   9.1,
   "Ganga aarti"
  ],
  [
   12.5,
   "Neer Waterfall"
  ],
  [
   14.2,
   "Resort check-in"
  ],
  [
   16,
   "Lunch"
  ],
  [
   21.6,
   "River rafting"
  ],
  [
   26.9,
   "Face painting"
  ],
  [
   28.8,
   "DJ night"
  ]
 ],
 "square": [
  "DhS4MqqKPnV",
  "DhSBhaQqR88",
  "DhUic7ZuYYh"
 ],
 "credits": [
  [
   "PXL 20231127 142319433 India Gate at Night Kartavya Path, New Delhi, Delhi 110001 04",
   "Sourabh.biswas003",
   "CC BY-SA 4.0",
   "https://commons.wikimedia.org/wiki/File:PXL_20231127_142319433_India_Gate_at_Night_Kartavya_Path,_New_Delhi,_Delhi_110001_04.jpg"
  ],
  [
   "Ganga ghats, Laxman jhula, Rishikesh",
   "आशीष_भटनागर",
   "CC BY-SA 3.0",
   "https://commons.wikimedia.org/wiki/File:Ganga_ghats,_Laxman_jhula,_Rishikesh.jpg"
  ],
  [
   "Mussoorie town from top",
   "Raanation",
   "CC BY-SA 4.0",
   "https://commons.wikimedia.org/wiki/File:Mussoorie_town_from_top.jpg"
  ],
  [
   "Nainital Lake 02",
   "Slyronit",
   "CC BY-SA 4.0",
   "https://commons.wikimedia.org/wiki/File:Nainital_Lake_02.jpg"
  ],
  [
   "Ganga ghats, Laxman jhula, Rishikesh 2",
   "आशीष_भटनागर",
   "CC BY-SA 3.0",
   "https://commons.wikimedia.org/wiki/File:Ganga_ghats,_Laxman_jhula,_Rishikesh_2.jpg"
  ],
  [
   "Mussoorie town 01",
   "Nrr1729",
   "CC BY-SA 4.0",
   "https://commons.wikimedia.org/wiki/File:Mussoorie_town_01.jpg"
  ],
  [
   "Kainchi Dhaam Neem Karoli Temple",
   "Nickk Bisht",
   "CC BY-SA 4.0",
   "https://commons.wikimedia.org/wiki/File:Kainchi_Dhaam_Neem_Karoli_Temple.jpg"
  ]
 ]
};
