# Day 30 tutorial: a hand-drawn sticker map

**Theme: Pen and paper.** *Time to wrap up the challenge by closing your laptop for a while and going back to basics. Do an analogue map with pen and paper.* Today you draw a few icons on paper, turn them into **stickers**, and stick them on a hand-drawn map of Uzbekistan, in a small **website** you build yourself with **HTML**, **CSS** and **JavaScript**. The map has a **legend**: click a plant and only that plant stays on the map. Point at a sticker and it lifts up and shows its place. No Python, no accounts and no installs: you only need a text editor and a browser. It takes about 30 minutes, plus the time to draw.

📄 **Printable PDF:** [English](pdf/Day30_Tutorial_EN.pdf) · [Русский](pdf/Day30_Tutorial_RU.pdf) · [Oʻzbekcha](pdf/Day30_Tutorial_UZ.pdf)

![A hand-drawn map of Uzbekistan with sticker icons of five plants](images/final-map.jpg)

**What you'll learn**
- How a web page is built from three files: **HTML** (what's on the page), **CSS** (how it looks) and **JavaScript** (what it does).
- How to put things on a picture at exact places with `position: absolute` and **%**.
- How to make anything look like a **sticker** with CSS: a white border, a shadow and a little turn.
- How to turn **longitude and latitude** into a place on a picture.
- How to make a **legend** that shows only one kind of thing.

## Part 0. Three ideas before you start

1. **Three files, three jobs.** `index.html` says *what* is on the page (a map, a legend). `style.css` says *how it looks* (colours, sizes, shadows). `script.js` says *what happens* (put the stickers on the map, react to clicks). The browser reads all three and shows the page.
2. **A map is a picture with a ruler.** Our base map is a picture of Uzbekistan from **55.6° to 73.6° east** and from **36.9° to 45.9° north**. If you know these four numbers, you can find any place on it: 64.6° east is exactly in the middle from left to right.
3. **Positions in %.** If a sticker is at `left: 50%; top: 50%`, it is in the middle of the map, on a big screen and on a small phone. That's why we place everything in %, not in pixels.

## Part 1. Draw your icons

Take a sheet of white paper and a **black pen** or marker. Draw 3 to 6 small icons, each about 3–5 cm, with some space between them. Thick, simple lines work best.

Our five plants of Uzbekistan: a **wild tulip**, an **archa** (juniper), a **saxaul**, a **cotton** boll and a **chinar**:

![Five plants drawn by hand](images/i01_drawings.jpg)

> Lined paper works, but a plain white page is easier to cut out.

## Part 2. Turn your drawings into stickers

You need each drawing as a **PNG** picture with a **transparent background**: only the drawing, no paper around it. The easiest way is on your phone:

- **iPhone:** take a photo, open it in **Photos**, touch and hold the drawing until it shines, then choose **Share → Save Image**. You get the drawing without the background.
- **Android:** in **Google Photos** or your phone's **Gallery**, open the photo and look for **Cut out**, **Remove background** or touch and hold the drawing (the name depends on the phone).
- **On a computer:** open the photo in a free online editor like [photopea.com](https://www.photopea.com), select the paper with the **Magic Wand**, press **Delete**, and **File → Export as → PNG**.

Save each sticker with a short name in English letters, like `tulip.png`. Want colours? Colour your drawings with markers before the photo, or colour them in the editor.

You don't have to have perfect cut-outs: the CSS in Part 5 adds a white border and a shadow around anything.

## Part 3. Make a folder

Make a new folder on your computer, for example `my-sticker-map`. Inside, make a folder called `stickers` and put your sticker PNGs there.

Then download the **hand-drawn base map** and our five stickers from this tutorial's [map folder](map/): click a file, then click the **Download raw file** button (⬇) at the top right.

```
my-sticker-map/
├── index.html
├── style.css
├── script.js
├── basemap.jpg
└── stickers/
    ├── tulip.png
    ├── archa.png
    └── …
```

![The hand-drawn base map, without stickers](images/i02_basemap.jpg)

> The base map was drawn by the computer to look hand-drawn: wobbly pen lines for the borders and rivers, little peaks where the land is higher than 1,250 m, and sandy dots in the deserts. You can also draw your own on paper (see Ideas).

Now make the three code files. Open a text editor: **Notepad** on Windows, **TextEdit** on Mac (choose **Format → Make Plain Text**), or better, the free [Visual Studio Code](https://code.visualstudio.com). Copy each file below exactly and save it in the folder with its name.

## Part 4. index.html: what is on the page

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Five Plants of Uzbekistan</title>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=swap">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <!-- The map: the drawn base map. script.js puts the stickers on it. -->
  <div class="map" id="map">

    <!-- The legend: one row per plant. script.js fills it. -->
    <div class="legend" id="legend">
      <h1>Five plants of Uzbekistan</h1>
    </div>

  </div>

  <script src="script.js"></script>
</body>
</html>
```

- The `<head>` loads a handwritten font (**Caveat**, from Google Fonts) and our `style.css`.
- The `<body>` has only two boxes: the **map** and, inside it, the **legend**. The stickers aren't written here: JavaScript makes them, so you never have to copy the same line 15 times.
- `<script src="script.js">` at the end runs our JavaScript after the boxes exist.

## Part 5. style.css: how it looks

The full file is in [map/style.css](map/style.css). Here are the important parts.

**The map** is a box with the base map as its background picture:

```css
.map {
  position: relative;
  width: min(100vw, 150vh);            /* as big as the screen allows */
  aspect-ratio: 2000 / 1331;           /* the shape of basemap.jpg */
  background: url("basemap.jpg") center / cover;
}
```

`aspect-ratio` keeps the box the same shape as the picture (2,000 × 1,331 pixels), so `50%` is always the middle of the picture. `position: relative` means "the stickers inside are placed relative to me".

**The stickers** are placed with `left` and `top`, and turned a little:

```css
.sticker {
  position: absolute;
  width: 6.5%;
  transform: translate(-50%, -50%) rotate(var(--turn, 0deg));
}
```

`position: absolute` + `left` + `top` put the sticker's **corner** at the place. `translate(-50%, -50%)` moves it back by half its size, so its **middle** is on the place. `rotate(var(--turn))` turns each sticker by its own angle, as if stuck on by hand.

**The sticker look** is one line, `filter`:

```css
.sticker img {
  width: 100%;
  filter:
    drop-shadow(3px 0 0 white) drop-shadow(-3px 0 0 white)
    drop-shadow(0 3px 0 white) drop-shadow(0 -3px 0 white)
    drop-shadow(2px 4px 4px rgba(60, 45, 25, 0.35));
}
```

`drop-shadow` draws a shadow that follows the **shape** of the drawing, not its square. Four sharp white shadows (right, left, down, up) make a **white border** around the drawing, and one soft brown shadow lifts it off the paper. That's what makes any cut-out look like a sticker:

![Your own cut-out, with the CSS border](images/i06_own.jpg)

On the right, the cotton is a cut-out with no border of its own: the CSS gave it the white edge and the shadow.

**Pointing at a sticker** lifts it up, turns it straight, makes it bigger and shows the place name:

```css
.sticker:hover { transform: translate(-50%, -58%) rotate(0deg) scale(1.25); }
.sticker:hover .label { opacity: 1; }
```

**The legend** is a paper note in the bottom-left corner of the map, with a black border, a hard shadow and a small turn:

```css
.legend {
  position: absolute; left: 2%; bottom: 3%;
  border: 2px solid var(--ink);
  box-shadow: 3px 3px 0 var(--ink);
  transform: rotate(-1.5deg);
}
```

## Part 6. script.js: put the stickers on the map

The full file is in [map/script.js](map/script.js). First, a list of plants. Each one has a name, a sticker picture and its places: a name, the **longitude**, the **latitude** and a turn in degrees.

```js
const PLANTS = [
  { name: "Wild tulip", sticker: "stickers/tulip.png",
    places: [["Chimgan", 69.98, 41.47, -6], ["Nurata mountains", 66.3, 40.65, 5], ["Baysun", 67.15, 38.2, -3]] },
  { name: "Archa (juniper)", sticker: "stickers/archa.png",
    places: [["Zaamin", 68.4, 39.6, 4], ["Chatkal range", 70.95, 41.85, -5], ["Hissar range", 67.7, 38.85, 6]] },
  // … saxaul, cotton, chinar
];

// The corners of basemap.jpg, in degrees
const WEST = 55.6, EAST = 73.6, SOUTH = 36.9, NORTH = 45.9;
```

Then, for every place, it makes a sticker and turns longitude and latitude into %:

```js
sticker.style.left = (lng - WEST) / (EAST - WEST) * 100 + "%";   // longitude → % from the left
sticker.style.top = (NORTH - lat) / (NORTH - SOUTH) * 100 + "%";   // latitude → % from the top
```

For Chimgan (69.98° east, 41.47° north): (69.98 − 55.6) / (73.6 − 55.6) × 100 = **80%** from the left, and (45.9 − 41.47) / (45.9 − 36.9) × 100 = **49%** from the top. Latitude is upside down because on the screen, `top` grows **down**, but latitude grows **up** (to the north).

To find the longitude and latitude of any place, right-click it on [openstreetmap.org](https://www.openstreetmap.org) and choose **Show address**.

> This simple rule works because our base map uses plain longitude and latitude as x and y. On a map in another projection (Day 22!), it would put the stickers in slightly wrong places.

## Part 7. Open your map

Double-click `index.html`. It opens in your browser:

![Your sticker map](images/i03_map.jpg)

Point at a sticker: it lifts up and shows its place.

![A sticker lifts up and shows its place](images/i04_hover.jpg)

Click a row in the legend (**1**): only that plant stays, and the others fade out. Click it again to see all of them.

![The legend shows only the tulips](images/i05_legend.jpg)

```js
row.addEventListener("click", () => {
  map.classList.toggle("filtered", !wasOn);
  map.querySelectorAll(".sticker").forEach(s => s.classList.toggle("match", s.dataset.plant == number));
});
```

JavaScript only switches two **classes** on and off: `filtered` on the map and `match` on the stickers of that plant. The CSS does the fading: `.map.filtered .sticker:not(.match) { opacity: 0.15; }`.

On a phone, the legend moves under the map:

![On a phone](images/i07_phone.jpg)

## Part 8. Your own map

1. Put your sticker PNGs in the `stickers` folder.
2. In `script.js`, change the list: your names, your sticker files and your places.
3. Change the title in `index.html`.
4. Save, and **refresh** the page in the browser (F5, or ⌘ R on a Mac).

If a sticker is too big or too small, change `width: 6.5%` in `.sticker`. If the border is too thin, change the `3px` in the four white shadows to `5px`.

## What the map can't tell you

- **Typical places, not records.** Each sticker shows a place where a plant is typical, not a single tree or flower. Tulips grow on many more mountains than three.
- **Not to scale.** A sticker covers about 60 km of the map. It shows *where*, not *how much*.
- **The places are approximate.** We chose them by hand from what's known about each plant. For a real data map, you could use sightings from [GBIF](https://www.gbif.org) (in Uzbekistan, there are more than 1,100 sightings of wild tulips with coordinates).

## Try it yourself

- **Another colour of paper:** change `--paper` at the top of `style.css`.
- **More turn:** change the last number of each place to `-15` or `15`.
- **A bigger lift:** change `scale(1.25)` to `scale(1.6)`.
- **A new plant:** draw a sixth icon (a pomegranate? a mulberry tree?) and add one more line to `PLANTS`.

## Ideas for your own map

- **Draw the base map too:** trace Uzbekistan on paper, take a photo, and use it as `basemap.jpg`. Use the longitude and latitude of its four sides for `WEST`, `EAST`, `SOUTH` and `NORTH`.
- **Your city:** stickers of your school, your favourite bazaar, the park and the metro on a hand-drawn plan of your city.
- **30 days in 30 icons:** one sticker for each day of this challenge, at the place of that day's map.
- **Food of the regions:** non, plov, somsa, melons and pomegranates where they're famous.

## Share your map online

Your map is a normal website, so you can put it online for free:
- **GitHub Pages:** upload the folder to a GitHub repository, then **Settings → Pages → Deploy from a branch**. Your map gets a web address in a minute.
- Or simply send the folder as a ZIP: anyone can open `index.html`.

## When you share

Please credit:
> Hand-drawn icons by [your name]. Base map: regions of Uzbekistan, rivers and lakes from Natural Earth, mountains from the Copernicus DEM.

## Troubleshooting

| Problem | What to do |
|---|---|
| The page is white, with no map | `basemap.jpg` isn't in the same folder as `index.html`, or its name is different. Check the spelling, also capital letters. |
| A sticker doesn't show (a little broken picture) | The file name in `script.js` is different from the file in `stickers/`. `Tulip.PNG` and `tulip.png` are different names. |
| Nothing happens at all | Open the browser's **console** (F12, or ⌥ ⌘ J on a Mac) and look for a red error. Usually it's a missing comma or quote in `PLANTS`. |
| A sticker is in the wrong place | Check the order: first **longitude** (about 56–73 in Uzbekistan), then **latitude** (about 37–46). |
| The handwritten font doesn't show | It loads from the internet. Without internet, the browser uses another font. |
| I changed the code but nothing changed | Save the file, then refresh the page (F5). |

## Credits

- **Icons:** drawn by hand on paper.
- **Base map:** regions of Uzbekistan (the same file as Day 12), rivers and lakes from [Natural Earth](https://www.naturalearthdata.com) (public domain), mountains from the Copernicus DEM GLO-90 (© DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA).
- **Font:** [Caveat](https://fonts.google.com/specimen/Caveat) by Impallari Type, SIL Open Font License.
- **Plant facts:** [GBIF.org](https://www.gbif.org) for the numbers of sightings.
