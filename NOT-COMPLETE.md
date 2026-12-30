# Not complete

Unfinished work only. **When a task is finished, delete it from this file in the same commit.** Follow `CLAUDE.md`.

To carry on from any computer, open the repo in Claude Code and paste:

> Read CLAUDE.md and NOT-COMPLETE.md. Switch to the dev branch, install the tools if this computer does not have them, then do the first task. Show me the result on a local link before anything goes live.

---

## 0. Taamir, the construction company film: the owner's look, then a real phone

**Where:** `real-estate/taamir/`, on `dev` only, **not live** and not on the hub. Open `http://127.0.0.1:8471/real-estate/taamir/` after `python tools/serve.py`. The owner sent the reel DhchfClT-ln (a construction company site where scrolling plays one long camera flight) on 29 December 2026 and wants the same with a different building. Same order and motions: clouds, city, ground, wet concrete, a turning piece of stone, wall, frame, tower finishes itself, closer, through the glass, bare room, plaster, furnished home. Below the film: works, process with prices, studio, contact (the reel does not show these, they are ours).

**How it works:** `film.js` holds the list of scenes (picture, camera, how long, how it changes into the next) and draws them with WebGL; `main.js` moves the words, the stone block and the scroll. `?p=7.5` holds the film at that moment (0 to about 25.7). The building stays the same because `rise`, `near`, `door` and `night` are made from the picture `tw-a-jaali` (`"from"` in `tools/ai-images/prompts/tower.json`). Pictures: `make.py`, then `layers-taamir.py`. The stone block: `blender/block.py`, then `layers-taamir.py block`. Originals are only in `tools/out/` on the owner's PC.

**Done:** everything on the page; the checker is ok at all five sizes; 120 pictures a second on the owner's PC.

**Left to do:** the owner's opinion; a try on a real phone; if the owner wants real AI video (Kling was suggested, not bought), each change between two scenes can become a clip, with the two pictures as first and last frame. That needs a player for clips in `film.js`, which does not exist yet.

## 0e. Raghav weds Naina, the papercut theatre invitation: try on a real phone

**Where:** `wedding/raghav-naina/`, **live** and on the hub since 30 December 2026. Open `http://127.0.0.1:8471/wedding/raghav-naina/` after `python tools/serve.py`. The owner sent the reel Dhaw_xtNans (Missing Piece, 30 December 2026) and wants the same: same sections, order and motions, our own names, words and pictures. Order: starry sky with the names, curved paper theatre (balloon tied to a palace on clouds, moon, diamond ring with a waterfall, hills, two Ganeshas, Om), woven blue invitation, six functions in ovals, aqua silk with the route medallion and a locket on a chain, night roses with the RSVP medallion and "Things to know", gold paper with the Instagram medallion and the countdown.

**How it works:** the client's details are in `config.js`. All positions in the sky are in `style.css` in `--u` (1vw) from the top of the theatre, with a second set for upright screens; `data-z` in `main.js` is how fast a piece moves with the scroll. The song (the same as in the other weddings) starts by itself where the browser allows it, else at the first click or touch; scrolling with a mouse wheel does not count, so the button says "Play song" until then. Pictures: `tools/ai-images/prompts/raghav.json` with `make.py`, then `layers-raghav.py` (not at the same time, both need the graphics card); the originals, also of the photos (`rn-photos/`), are only in `tools/out/` on the owner's PC.

**Couples:** none are generated (owner's rule). The functions and the locket show real photos, the couple on the hills is an old print of Radha and Krishna. The reel has drawn couples in the ovals; ask the owner whether the photos are fine.

**Done:** the whole page; the checker is ok at all five sizes; reply form, map link, song button and changing pictures were tried at PC and phone size.

**Left to do:** a try on a real phone. Known: on the very first visit the scroll stops a few times for up to 0.25 s on the owner's PC while the graphics card prepares; a second pass has none.

## 0f. Reyansh & Myra, the 35-second announcement film: the owner's look, then a decision on the photos

- `wedding/reyansh-myra/`, on `dev`, not live, not on the hub. Same scenes and order as reel DhiVSXrxXWY. Names, jokes and photo names are in `config.js`; pictures come from `tools/ai-images/layers-reyansh.py` (photo links are in its `CREDITS.md`).
- The owner asked for photos of celebrity couples who are really married. The photo licences allow business use, but they do not cover the stars' own rights in their pictures. Before going live the owner must decide: keep them, or swap in a real client couple or licensed models.
- Left: the owner's look, a real phone, then the usual go-live steps (hub entry, thumbs, README row, share picture).
- Check: `node tools/check/check.js wedding/reyansh-myra`, and watch it once from start to end.

## 0a. Gurleen & Angad, the chhatri invitation: try on a real phone

**Where:** `wedding/gurleen-angad/`, **live** and on the hub since 29 December 2026. Open `http://127.0.0.1:8471/wedding/gurleen-angad/` after `python tools/serve.py`. The owner sent the reel Dhhr1ySI0-m (EverAfter, a Sikh wedding invitation) on 29 December 2026 and wants the same: same sections, order and motions, our own names, words and pictures. Order: chhatri on satin, Golden Temple lake with the couple, Save the Date calendar, invitation, Celebrations, Dress code, Us on Film. Our only addition is the last screen (reply and footer).

**Owner's rule for this site:** never generate pictures of couples, use real ones. They are Wikimedia Commons photos, listed in `CREDITS.md`. Real people are not cut out and put in front of the Golden Temple: the hero shows the untouched photo in a gold frame.

**How it works:** the client's details are in `config.js`. `dome.js` draws the chhatri as a real 3D dome (plain WebGL), `opening()` in `main.js` holds its timing, measured from the reel. `?open` skips the opening, `?t=2.9` freezes it at that second. Pictures: `tools/ai-images/prompts/gurleen.json` with `make.py`, then `layers-gurleen.py` (not at the same time, both need the graphics card); the originals are only in `tools/out/` on the owner's PC.

**Done:** the whole page with all pictures; the checker is ok at all five sizes; spin, page lift, swipes, ribbons, film, menu and reply were tried with real drags at phone size.

**Left to do:** a try on a real phone: at phone size on the owner's PC the opening still stops once for about 0.13 s when the satin fades.

## 0b. Aparna & Shivansh: try on a real phone

**Where:** `wedding/aparna-shivansh/`, **live** and on the hub since 28 December 2026. Look at it with `python tools/serve.py`, `http://127.0.0.1:8471/wedding/aparna-shivansh/` (`?open` skips the opening). It follows the owner's reel DhGBLMZtMnd: same sections, order and motions, no ideas of our own. The client's details are in `config.js`. Pictures: `tools/ai-images/prompts/aparna.json`, then `fix/aparna.py`, then `layers-aparna.py`; the originals are only in `tools/out/` on the owner's PC. **Left to do:** a try on a real phone.

## 0c. Pankhudi, flower shop: try on a real phone

**Where:** `Products/pankhudi/`, **live** and on the hub since 29 December 2026. Open `http://127.0.0.1:8471/Products/pankhudi/` after `python tools/serve.py`. The owner sent the Instagram reel Dgcn4lfB3XV ("BLOOM, The Art of Flowers") and asked for **the same website**: same sections, order and motions, our own pictures, name and words. For screenshots: `?open` skips the opening, `?s=3` starts on that bouquet, `?s=0&p=0.4&to=1` freezes a slide change (its writing stays the old one; that is only in this mode).

**Done:** the whole page with real pictures; the checker is ok at all five sizes. The opening rose is one photo unfolded by `rose.js`. On 29 December 2026 the owner had the ribbon round the bouquet replaced: single petals circle it all the time (`circle()` in `stage.js`), and in a slide change the same petals close round the old bouquet, burst outwards and uncover the new one.

**To change it:** words, flowers and prices are in `data.js` (`whatsapp` is empty: a real number goes there). Pictures: prompts `tools/ai-images/prompts/pankhudi.json`, made with `make.py`, cut with `layers-pankhudi.py`; the originals are only in `tools/out/` on the owner's PC.

**Left to do:** a try on a real phone.

## 0d. Exotic India Travel Planner: two themes live, facts to confirm

**Where:** `travel/exotic-india/` (theme 1) and `travel/exotic-india-bus/` (theme 2), both **live** and on the hub since 29 December 2026 at the owner's request, with the booking phone, email and photos from the business's public Instagram `exotic_travel_india`. Open `http://127.0.0.1:8471/travel/exotic-india/` after `python tools/serve.py`. A real business, so nothing is invented and the footer says it is a proposal. If they ask for a photo or number to be taken off, do it at once on `main` too.

**How it works:** `config.js` holds trips, dates, prices and the 24 posts; `photos.js` the pictures, hero positions and credits. In the hero the place name rises from behind the hills (the `-cut.webp` pictures come from `tools/ai-images/sky.py`). A trip whose `start` has passed changes to "ask for the next date" by itself. Every fact is from their public posts of 22 to 28 December 2026. Place photos are from Wikimedia Commons, credited in the footer.

**Nature between the sections (owner's wish, 29 December 2026):** clouds rise over the hero, a Ganga wave opens Rishikesh, sunset clouds Mussoorie, pines Nainital, a night hill "One trip". Each is a `.seam` in `index.html`; `climb()` in `main.js` lifts its layers with the scroll. Sizes, the join (`--cut`) and the colour above (`--from`) are in `style.css`. Pictures: `tools/ai-images/prompts/nature.json`, then `tools/ai-images/seam.py`; `nt-valley.png` is `nt-pine.png` mirrored and joined to itself. Known: on the very first visit the scroll stops once for about 0.4 s near the end of the hero (GTX 1650); it does so without the new layers too, and `decoding: 'async'` on the hero photos did not help.

**Each place on the full screen (owner's wish, 29 December 2026: show nature and city well):** a `.view` in every trip shows its nature, then clouds roll up and the town comes out of them. Photos and words are in `views` in `photos.js`, the movement is `look()` in `main.js`. Wikimedia blocks many large downloads: ask for 1920 or 3840 px versions, one every few seconds. `v-mist` and `v-lake` are 1920 px wide; larger originals exist.

**Left to do:** 1. Ask the client: their second booking number (posts show two different ones), the Mussoorie price (one reel says 4,999, the others 6,999), the next trip dates, the usual advance, a large logo (ours is 150 px), original photos, and permission for photos with travellers. 2. Older posts: Instagram shows only 24 of 244 without signing in. 3. A real phone.

**Theme 2, "the night bus":** `travel/exotic-india-bus/`, `http://127.0.0.1:8471/travel/exotic-india-bus/`. The owner liked theme 1 and asked on 29 December 2026 for a second, better one with booking, to choose one or keep both. A bus stays in the centre while scrolling drives it out of Delhi through tunnels to the three places; its LED board shows place and date. Then a comparison, the real reel with jump points, a seat picker with a live ticket that goes to WhatsApp, and the 24 posts. It reads trips, prices and posts from theme 1 (`../exotic-india/config.js` and `img/posts/`), so **do not delete theme 1 without moving those**. `scenes.js` holds places, colours and flying pieces. On 29 December 2026 the owner had the yellow minibus replaced by a dark blue night coach with a lit cabin; the colour film over the places is lighter now. Bus, road and small objects: `tools/ai-images/prompts/exotic-bus.json`. The seat plan (16 seats) is a guess: ask the client for the real one.

**Backend, later (owner's wish):** new Instagram posts should appear by themselves. That needs the client's account to be Professional and one login to allow the official Instagram API; tokens last 60 days and must be refreshed by the server. Trip dates and prices should be drafted from captions and approved by a person, because the captions contradict each other. Real seat availability also needs the backend.

## 3. BARAF: try on a real phone

**Where:** `Products/baraf-website/`, **live**. The page scroll changes the flavour (the owner did not want swiping; a Scroll and Slide switch was tried on 2026-12-25 and removed): one bar leaves through the top and the next rises out of a crown of milk. `stage.js` turns the scroll into one number, `pos`; `milk.js` bends one AI photo (`img/milk.webp`, prompt `milk-crown` in `tools/ai-images/prompts/baraf.json`). **Left to do:** a try on a real phone.

## 4. ROOH perfume site

**Where:** `Products/rooh/`, **live** since 2026-12-25 (`main` has it without `blender/`). Open it with `python tools/serve.py`, then `http://127.0.0.1:8471/Products/rooh/`. Blender scenes are in `blender/`, all steps in `final.sh` (one render at a time; Blender's Python module `bpy` is needed only to render again, not to work on the site).

**Direction the owner chose:** the palace story with smoke, rose and gold mist, sea and rain between scents, very smooth; the bottle makes its full turn; the ROOH plate is part of the 3D bottle on the front and the back only, never the sides; only the five scents have sound, always low and always nature, never music or bells, and the rest of the page is silent; no sound button (burning coal, birds, wind, sea, rain; `TRACK` and `soundMaker` in `main.js`, `rms` sets how loud); the hall behind the bottle stays dark so the bottle stands out (`WT` in `stage.js`); drops on the glass run down. Last page: carved gold doors open into a calm, classy marble palace with the live bottle, always sharp. No full-screen flower fill.

**Left to do**
1. Try it on a real phone. On a computer with a GTX 1650 it runs at about 110 fps. Still there on a first visit: two stops of about 0.2 s near the Blend Table and one of 0.2 to 0.3 s when the gold doors (`door.webp`, `hall.webp`, 3840 px) first appear; a second pass has none. The Blend Table bottle is not the cause, and neither are the 4K collection pictures (same stops with the small ones). The owner does not want a slow site.
2. The owner's review. They still have to give the real WhatsApp number, prices and reviews (the reviews are marked samples).
3. `Products/rooh-3d-landing/` and `Products/rooh-website/` are the two versions ROOH was merged from. Ask the owner before deleting them.

## 5. Hotel Celebrations, Mandawa

**Where:** `hotel/celebrations-mandawa/` on `dev` and live since 25 December 2026 (the owner asked). Open `http://127.0.0.1:8471/hotel/celebrations-mandawa/`. A real hotel, so nothing is invented: the facts come from its Instagram (`hotelcelebrationsmandawa`), its flyer there and its Agoda page.

**How it works (new site, 25 December 2026):** the idea is Mandawa's painted gates. Scrolling walks through the elephant gate to the real hotel front (lights and fireworks), in at the door, through the peacock gate into the hotel's real hall (`img/hall.webp`, joined from 35 frames of the reel Dg49iKqvngC by jhunjhunuhamara; **ask the hotel and that creator for permission**, or swap in a photo of the hall from the hotel; the image maker is not used on it because it changed the wall carving and the faces); later the golden gate opens on the real terrace, which turns to night. `film.js` draws it (WebGL: gates, hotel light, fireworks, lanterns), `main.js` moves it. Where each gate's opening sits is in `G` in `main.js`; the numbers come from `tools/ai-images/gate.py`. The four celebration paintings and the procession fill with colour when reached (`linework.py` makes the uncoloured version). The paintings are made from `tools/ai-images/prompts/hotel.json` and the footer says they are illustrations. Hotel photos are real; never make fake ones, never enlarge above strength 0.3. `config.js` holds rooms, contacts, Google rating, reviews and reels.

Reels play in Instagram's own player. Two of the hotel's own reels do not allow that: the 227K one is therefore a card that opens Instagram, the 21K one (`DfwutBCTXZw`) is left out. Captions keep an opacity between .004 and .99 on purpose: going to 0 or 1 stopped the scroll for half a second.

**Left to do**
1. The owner's changes, if any.
2. Google review texts. Google hides them without sign-in, so only the 4.7 rating with a link and two public quotes from Instagram creators are shown. Ask the owner or hotel for screenshots and put the exact words in `reviews` in `config.js`; they then show first.
3. The contact numbers. They are left out because this repo is public. With the hotel's OK put them in `people` in `config.js`. Until then WhatsApp opens with the message ready and the guest picks the contact.
4. Ask the hotel: may its photos and reels be used; is it 7 rooms (flyer, used on the site) or 4 bedrooms (Agoda); are Wi-Fi, staff languages and the check-in times (all from Agoda) right. Ask for the original Deluxe and Twin photos: ours were about 530 px wide and only enlarged.
5. Try it on a real phone.

**Check:** `node tools/check/check.js hotel/celebrations-mandawa`.

## 6. Sketchfab and Spline: first real try

**Where:** `tools/3d/sketchfab.js`, notes in `tools/README.md`. Search, the licence check and the compression are tested. Poly Haven (`tools/3d/polyhaven.js`) works without an account, so 3D work does not wait for this. **Left to do**
1. The owner could not sign up with Google or email on 2026-12-26; users report only Epic Games works for new accounts. If they get in: the owner puts their Sketchfab token in `tools/3d/.env` (once on each computer). Then run `node tools/3d/sketchfab.js check` and one real `get`: the download itself is not tested yet, and Sketchfab's pages do not clearly promise that a personal token is enough for it.
2. Spline is signed in on the office computer (26 December 2026). Its tools appear in a new chat: try one small scene there. On another computer sign in again: `/mcp` in Claude Code, spline, Authenticate.

## 7. Parked: start only when the owner asks

- `wedding/ishani-vihaan/` (Saat Dwar, seven doors) is live since 26 December 2026. Not yet tried on a real phone. `main.js` is built from `src.js` with esbuild and three (both are in `tools/build`). The music is the built-in one until a song is given.
- Gulmohar (called Shubh until 2026-12-25; `wedding/shubh/` now only sends old links on) is live with all six functions. Not yet tried on a real phone.
- `product/vera/` and `product/rooh-3d/` on `wip/home`: older perfume tries, both rejected. The owner still wants two more perfume moods one day: quiet Paris luxury, and bold single colours.
