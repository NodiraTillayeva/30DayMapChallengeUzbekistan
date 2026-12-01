# Day 29 tutorial: 25 years of Tashkent, pixel by pixel

**Theme: Raster.** *Do something cool with pixels.* A satellite picture is a **raster**: a grid of pixels, each with a number. With a picture of the same place every summer for 25 years, every pixel has its own story. Today you follow the centre of Tashkent from 2000 to 2025 with **Landsat**, and two places that changed a lot: **Amir Temur Square**, where the old trees were cut down in 2009, and **Tashkent City**, built from 2017 on land that used to be old neighbourhoods. You make one picture per summer, subtract rasters, follow single pixels through time, make a map of **when** every pixel changed, and look closer with sharper **Sentinel-2** pixels. You work in **Google Colab** with the **Microsoft Planetary Computer**. No account and no installs are needed. It takes about 25 minutes.

📄 **Printable PDF:** [English](pdf/Day29_Tutorial_EN.pdf) · [Русский](pdf/Day29_Tutorial_RU.pdf) · [Oʻzbekcha](pdf/Day29_Tutorial_UZ.pdf)

![Every pixel of central Tashkent that changed between 2000 and 2025, coloured by the year it changed](images/final-pixels.jpg)

**What you'll learn**
- What a **raster** and a **pixel** are, and how pixel size changes what you can see.
- How to combine many pictures into one with a **median**, so clouds and gaps disappear.
- How to do **map algebra**: maths with whole rasters at once.
- How to follow one pixel through time, and find **when** every pixel changed.

## Part 0. Three ideas before you start

1. **A raster.** A grid of square **pixels**, each with a number. In a satellite picture, the number is how much light came back from that square of ground. Landsat pixels are **30 m × 30 m**, so a football field is about 2 × 3 pixels.
2. **A cube.** Put the rasters of many years on top of each other and you get a **cube**: years × rows × columns. Each pixel becomes a little time series.
3. **NDVI.** The greenness index from Day 13: plants send back a lot of near-infrared light and little red light. **NDVI** is near 0 for roofs, roads and bare ground, and 0.5 or more for trees and grass.

## Part 1. Open the notebook and run it

1. Click this button: [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/NodiraTillayeva/30DayMapChallengeUzbekistan/blob/main/2026/Day%2029%20Raster/tutorial/day29_tashkent_pixel_by_pixel.ipynb)
2. Sign in with your Google account and click **Copy to Drive** (**1**), so your changes are saved.

   ![The notebook in Colab](images/i01_open.jpg)

3. Click **Run all** (**1**), then **Run anyway** (**2**). The whole notebook takes about 5 minutes.

   ![Run all, then Run anyway](images/i02_runall.jpg)

4. Step 0 installs the tools from Day 13, Day 23 and Day 27. When it says **Ready!** (**1**), everything is loaded.

   ![Ready](images/i03_ready.jpg)

`BOX = [69.235, 41.300, 69.295, 41.325]` covers the centre of Tashkent, from Tashkent City in the west to Amir Temur Square in the east: about 5 km × 3 km.

## Part 2. Find the summer pictures

Step 1 asks for every Landsat picture of our box from **June to September**, 2000 to 2025, with less than 20% clouds.

![Pictures per summer](images/i04_pictures.jpg)

**156 pictures** (**1**) from four satellites. **Landsat 7** has had a broken part since 2003, so its pictures have empty stripes. We use it only in the years when no other satellite took at least two pictures (2001–2007 and 2012).

## Part 3. One picture per summer

Each picture has some clouds or stripes. So for every pixel and every summer, Step 2 takes the **median**, the middle value of all its clear pictures:

```python
clear = (ds["qa_pixel"] & 0b11111) == 0                  # no fill, cloud or shadow
for b in ["red", "green", "blue", "nir08"]:
    ds[b] = ds[b].where(clear) * 0.0000275 - 0.2         # numbers → reflectance

summers = ds[["red", "green", "blue", "nir08"]].groupby("time.year").median().compute()
```

- `qa_pixel` is a small raster that comes with every Landsat picture and marks clouds, shadows and empty pixels.
- `* 0.0000275 - 0.2` turns the stored numbers into **reflectance** (0 to 1).
- `groupby("time.year").median()` makes one picture per year.

![26 summers](images/i05_summers.jpg)

**26 summers**, each **168 × 94 pixels** (**1**). This step takes about 3 minutes. (You can ignore the `All-NaN slice` warning: it means some pixels had no clear picture in a summer.)

## Part 4. 2000 and 2025 in colour

Step 3 shows four summers in true colour:

![2000, 2009, 2018 and 2025](images/i06_colour.jpg)

Each little square is one 30 m pixel. You can see the big streets, the round Amir Temur Square on the right, and on the left a block with a straight road around it: **Tashkent City**. In 2018, it's bare ground.

## Part 5. Subtract two rasters

Step 4 shows the **NDVI** of 2000 and 2025, and then does the best trick with rasters: **map algebra**. One line subtracts the 2000 raster from the 2025 raster, pixel by pixel, for about 16,000 pixels at once:

```python
change = ndvi_2025 - ndvi_2000
```

![NDVI 2000, 2025 and the change](images/i07_ndvi.jpg)

**Red** pixels lost green, **blue** pixels gained it: **14%** of the pixels got much less green, and **14%** got much greener (**1**). The big red block on the left is Tashkent City. But many streets and parks are greener than in 2000, because their trees grew up.

## Part 6. One pixel, 25 years

Step 5 follows the two places through time. For each one, it takes the pixels within **100 m** of its centre (Amir Temur Square is about 200 m across) and draws their average NDVI for every summer.

![Two places, 25 summers](images/i08_story.jpg)

- **Amir Temur Square**: in November 2009, the old plane trees around the monument were cut down. In 2010, the NDVI falls from about **0.49 to 0.41**. Young trees were planted, and it slowly came back to about 0.45, but not quite to where it was.
- **Tashkent City**: from 2000 to 2017, the gardens of the old neighbourhood grew greener (0.37 → 0.50). In 2018–2019 the NDVI falls to almost bare ground (**0.13**): everything was cleared for building. Then it comes back to about **0.4**: that's **Tashkent City Park**, planted on the cleared land.

## Part 7. When did each pixel change?

Step 6 asks **every pixel** in which year it changed the most. For each year, it compares the average NDVI of the 3 summers before and the 3 summers after. The year with the biggest difference is the pixel's **year of change**. Only big changes (more than 0.15) are kept.

```python
for t in range(3, len(years) - 2):
    before = np.nanmean(ndvi[t - 3:t], axis=0)
    after = np.nanmean(ndvi[t:t + 3], axis=0)
    jump = after - before
    ...
```

![When each pixel changed](images/i09_when.jpg)

Every colour is a year: blue for the early 2000s, green around 2010, orange and red for the late 2010s. The orange block on the left is Tashkent City, cleared around 2018. Small patches everywhere are building sites, new car parks or new trees: the city changes a little every year.

## Part 8. Sharper pixels: Sentinel-2

Landsat pixels are 30 m. Since 2017, **Sentinel-2** gives **10 m** pixels: 9 times more pixels for the same area. Step 7 compares Tashkent City in **2017** and **2025**.

![Tashkent City in 2017 and 2025](images/i10_sentinel.jpg)

In August 2017, the northern part is already cleared, but in the south you can still see the small roofs and gardens of the old neighbourhood. In 2025: the park with its lake, the big towers and their long shadows.

## Part 9. Save your poster and follow your own pixel

Step 8 saves the "when did it change" map as a poster on a dark background, with no title and no labels: **tashkent_pixels.png**.

![The poster](images/i11_poster.jpg)

Step 9 follows any place inside the box. On [openstreetmap.org](https://www.openstreetmap.org), right-click a place and choose **Show address** to see its coordinates, then change `lng, lat`. By default, it's the **Alisher Navoi Opera and Ballet Theatre**: its greenest summer was 2013 and its least green 2001.

![Your own pixel](images/i12_mine.jpg)

## What the data can't tell you

- **30 m is coarse.** One Landsat pixel mixes trees, roofs and road. A single tree is invisible; a row of trees changes the pixel a little.
- **Green isn't everything.** NDVI only sees plants. A new building on a car park doesn't change the NDVI much, so not every building site shows up in Part 7.
- **Different satellites.** Landsat 5, 7, 8 and 9 have slightly different sensors, so small jumps between years can come from the satellite, not from the city.
- **Summer only.** We used June to September. A dry summer or a summer with fewer pictures can make the NDVI a bit lower.

## Try it yourself

- **Another place:** in Step 9, try a park, a street you know or your school (inside the box).
- **Another threshold:** in Step 6, change `0.15` to `0.1` or `0.25`. More pixels, or only the biggest changes?
- **Your district:** change `BOX` to your part of Tashkent, or another city. (Keep it small: a few km.)
- **Other years:** in Step 7, compare Sentinel-2 in 2019 and 2021. When did the park appear?

## Ideas for your own map

- **Tashkent in 25 frames:** one small true-colour picture per summer, as a grid or a GIF.
- **New Tashkent:** the year-of-change map for the whole city.
- **Lost and found trees:** only the pixels that lost green, coloured by year, on a map of the streets.
- **Two squares:** Amir Temur Square and Independence Square side by side, 2000 to 2025.

## When you share

Please credit:
> Landsat images courtesy of the U.S. Geological Survey. Contains modified Copernicus Sentinel-2 data (2017, 2025). Both accessed through the Microsoft Planetary Computer.

## Troubleshooting

| Problem | What to do |
|---|---|
| `APIError` or `timed out` while searching | The Planetary Computer is busy. Wait a minute and run the cell again. |
| Step 2 is slow | It loads 156 pictures. In Colab it usually takes about 3 minutes. Don't click anything until it's done. |
| Warnings like `All-NaN slice` or `Mean of empty slice` | Some pixels had no clear picture in some years. They're only warnings. |
| The chart in Step 9 is empty | Your point is outside `BOX`. Check that `lng` is between 69.235 and 69.295 and `lat` between 41.300 and 41.325. |
| The file doesn't download | Your browser blocked it. Allow downloads for colab.research.google.com, or find **tashkent_pixels.png** in the **Files** panel on the left. |

## Credits

- **Landsat:** Landsat Collection 2 Level-2 (Landsat 5, 7, 8 and 9), U.S. Geological Survey, accessed through the [Microsoft Planetary Computer](https://planetarycomputer.microsoft.com).
- **Sentinel-2:** Copernicus Sentinel-2 Level-2A (2017, 2025), European Space Agency, accessed through the Microsoft Planetary Computer.
- **Places:** coordinates from [OpenStreetMap](https://www.openstreetmap.org) contributors.
- **Software:** [pystac-client](https://pystac-client.readthedocs.io), [odc-stac](https://odc-stac.readthedocs.io), [xarray](https://xarray.dev), [pyproj](https://pyproj4.github.io/pyproj), [numpy](https://numpy.org), [pandas](https://pandas.pydata.org), [matplotlib](https://matplotlib.org), [Google Colab](https://colab.research.google.com).
