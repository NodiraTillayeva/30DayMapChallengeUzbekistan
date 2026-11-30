# Day 27 tutorial: an AI draws the fields

**Theme: New tool.** *The challenge has always been about learning things. Try out a new tool in your mapmaking workflow.* The Fergana valley is a patchwork of thousands of fields, and drawing them by hand would take days. Today you try a new tool: **Segment Anything (SAM)**, an AI model made by Meta that finds the outline of any object in a picture, even though nobody taught it what a field is. You download a **Sentinel-2** picture of the Fergana valley, let **SAM 2** outline every field, turn the outlines into shapes, measure them, find out which fields are green, outline one field with a single point, and compare with the big fields of **Mirzachul**. You work in **Google Colab** with **segment-geospatial**, on a free GPU. No account and no installs are needed. It takes about 25 minutes.

📄 **Printable PDF:** [English](pdf/Day27_Tutorial_EN.pdf) · [Русский](pdf/Day27_Tutorial_RU.pdf) · [Oʻzbekcha](pdf/Day27_Tutorial_UZ.pdf)

![Fields in the Fergana valley outlined by SAM, and the same fields coloured from green to bare](images/final-fields.jpg)

**What you'll learn**
- What **segmentation** is, and how Segment Anything finds objects by itself.
- How to run an AI model in Colab on a free **GPU**.
- Why the **settings** of an AI model matter, and how to change them.
- How to turn a picture of objects into **polygons** and measure them.
- How to ask the AI about **one** object with a point.

## Part 0. Three ideas before you start

1. **Segmentation.** To segment a picture means to cut it into objects: this group of pixels is one field, that group is another. A person does it without thinking; a computer needs to learn it.
2. **Segment Anything.** In 2023, Meta trained a model on 11 million photos and 1 billion outlines. It learned what the edge of *a thing* looks like, of any kind. So it can outline fields, roofs or ponds, even though it never saw a field from space. **SAM 2** (2024) is the second version.
3. **A GPU.** AI models do millions of small calculations at the same time. A **GPU** (graphics card) is made for that, and it's many times faster than a normal processor. Colab lends you one for free.

## Part 1. Open the notebook and run it

1. Click this button: [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/NodiraTillayeva/30DayMapChallengeUzbekistan/blob/main/2026/Day%2027%20New%20tool/tutorial/day27_ai_draws_the_fields.ipynb)
2. Sign in with your Google account and click **Copy to Drive** (**1**), so your changes are saved.

   ![The notebook in Colab](images/i01_open.jpg)

3. Click **Run all** (**1**), then **Run anyway** (**2**). The whole notebook takes about 7 minutes.

   ![Run all, then Run anyway](images/i02_runall.jpg)

4. Step 0 installs **segment-geospatial** and the Sentinel-2 tools from Day 13 and Day 23. This takes about **4 minutes**, because one of the tools is built on the spot. When it says **GPU: yes, Tesla T4** and **Ready!** (**1**), everything is loaded.

   ![Ready, with a GPU](images/i03_ready.jpg)

> **No GPU?** The notebook asks Colab for a GPU by itself. If Step 0 says **GPU: no**, click **Runtime → Change runtime type → T4 GPU → Save** and run the notebook again. It also works without a GPU, just slower.

## Part 2. A picture of the fields

Step 1 finds the clearest day in July 2025 over our box, a piece of the Fergana valley about 6 km × 6 km, and saves it as a **GeoTIFF**: a normal photo (red, green and blue, from 0 to 255) that also knows where on the Earth it is. SAM wants exactly that kind of picture.

```python
BOX = [71.58, 40.58, 71.65, 40.635]      # west, south, east, north
ndvi = save_picture(BOX, "2025-07-01", "2025-07-31", "fields.tif")
```

![The fields on 4 July 2025](images/i04_picture.jpg)

Each pixel is 10 m × 10 m. In July, the green fields have plants, the pale ones were already harvested, and the brown ones were just ploughed. We also keep the **NDVI**, the greenness index, for Part 6.

## Part 3. Ask the AI

Step 2 loads SAM 2 and asks it to outline everything:

```python
sam = SamGeo2(model_id="sam2-hiera-large", automatic=True)
sam.generate("fields.tif", "masks_first.tif")
```

The first time, it downloads the model (about **900 MB**). With `automatic=True`, SAM puts a grid of 32 × 32 points over the picture. For each point it asks itself "what object is this point in?", and keeps the outlines it's sure about.

![SAM's first try](images/i05_first.jpg)

It found only **88** objects (**1**). Our fields are small: a field of 5 hectares is only about 22 × 22 pixels, so most of them got no point, or SAM wasn't sure enough. (You can ignore the warnings about `HF_TOKEN` and `torch.jit.script` above it.)

## Part 4. Look closer

Step 3 changes three settings:

```python
sam = SamGeo2(model_id="sam2-hiera-large", automatic=True,
              points_per_side=64, pred_iou_thresh=0.7, stability_score_thresh=0.85)
```

- `points_per_side=64`: 64 × 64 = 4,096 points instead of 1,024, so small fields get a point too.
- `pred_iou_thresh=0.7`: keep an outline if the AI is at least 70% sure it's good (the default is 80%).
- `stability_score_thresh=0.85`: keep an outline even if it changes a little when the AI is a bit more or less strict (the default is 0.95).

![SAM with more points](images/i06_closer.jpg)

Now it finds **434** objects (**1**), and almost every field has an outline. Trying different settings is a normal part of working with AI: the first answer is rarely the best one.

## Part 5. From pixels to shapes

`masks.tif` is still a picture where every object has its own number. Step 4 turns every number into a **polygon** with `rasterio.features.shapes`, measures it in **hectares** (1 ha = 100 m × 100 m), and throws away the crumbs (less than 0.5 ha) and the giants (more than 60 ha), which are usually roads, villages or the gaps between fields.

![How big are the fields?](images/i07_sizes.jpg)

**359 fields**, together 2,798 ha. A typical field is **6.8 ha**, about 260 m × 260 m. Most are between 3 and 12 ha.

## Part 6. Which fields are green?

Step 5 takes the average NDVI of every field. Above 0.5 means plenty of green plants. Below 0.3 means bare soil: in July, that's usually a wheat field that was harvested in June.

![Fields from green to bare](images/i08_green.jpg)

**120** fields are green, **150** are bare, and 89 are in between. Many farmers here grow two crops a year: wheat until June, then something else on the same field.

## Part 7. One field, one click

SAM can also outline just **one** thing. Step 6 gives it a single point, and it finds the field around it:

```python
sam = SamGeo2(model_id="sam2-hiera-large", automatic=False)
sam.set_image("fields.tif")
sam.predict(point_coords=[[lng, lat]], point_labels=[1], point_crs="EPSG:4326", output="one_field.tif")
```

![One field from one point](images/i09_click.jpg)

The field around the red point is **12.8 ha** (**1**). This is how SAM works in apps where you click on a photo. Change `lng, lat` to another field and run the cell again.

## Part 8. Save your poster

Step 7 draws only the fields the AI found, coloured from green to bare, on a dark background, with no title and no labels. It downloads **ai_fields.png**.

![The poster](images/i10_poster.jpg)

## Part 9. Another place: Mirzachul

**Mirzachul** (the Hungry Steppe), in the Syrdarya region, was turned into farmland mostly from the 1950s to the 1970s, with long straight canals and big, regular fields. Step 8 does Steps 1, 3 and 4 again for a box there.

![Mirzachul](images/i11_mirzachul.jpg)

**156 fields**, and a typical field is **14.8 ha** (**1**): more than twice the size of the fields in our piece of the Fergana valley. Change `place` to `"Khorezm"`, or add your own box from [bboxfinder.com](http://bboxfinder.com) (about 6 km × 6 km).

## What the AI can't tell you

- **It doesn't know what a field is.** SAM outlines *anything* that looks like one object: a field, but also a village, a pond, a shadow or a patch of bare soil inside a field. We removed most mistakes by size, not by meaning.
- **It makes mistakes.** Some fields are missed, two fields with the same crop are sometimes joined into one, and one field with two colours is sometimes split. Always look at the outlines before you trust the numbers.
- **10 m is coarse.** Sentinel-2 can't see field edges, ditches and paths narrower than about 10 m, and very small fields (less than 0.5 ha) disappear.
- **One day only.** The outlines are from one July day. On another day, a different crop pattern can give different outlines.

## Try it yourself

- **Stricter or looser:** in Step 3, try `points_per_side=96`, or `pred_iou_thresh=0.6`. More fields, or more mistakes?
- **A smaller model:** change `"sam2-hiera-large"` to `"sam2-hiera-small"` everywhere. It's faster. Is it worse?
- **Another month:** in Step 1, try `"2025-05-01", "2025-05-31"`. In May, the wheat is still green. How many fields are bare now?
- **Two points:** in Step 6, give two points in two fields next to each other: `[[lng1, lat1], [lng2, lat2]]` with `point_labels=[1, 1]`. What does SAM do?

## Ideas for your own map

- **The fields of your district:** outline the fields near your town and colour them by size.
- **Old and new farmland:** compare the field sizes of the Fergana valley, Mirzachul, Karshi and Khorezm.
- **Two harvests:** outline the same fields in May and in August, and find which ones grow two crops a year.
- **Not only fields:** try a box over the ponds of Arnasay, the greenhouses near Tashkent or the roofs of a mahalla.

## When you share

Please credit:
> Contains modified Copernicus Sentinel-2 data (2025), accessed through the Microsoft Planetary Computer. Fields outlined with SAM 2 (Meta) and segment-geospatial.

## Troubleshooting

| Problem | What to do |
|---|---|
| Step 0 says **GPU: no** | Click **Runtime → Change runtime type → T4 GPU → Save**, then **Run all** again. If Colab has no free GPU right now, it still works on the CPU, just slower. |
| Step 0 takes more than 5 minutes | It's building one of the tools. Wait until it says **Ready!**. |
| Warnings about `HF_TOKEN` or `torch.jit.script` | They're only warnings. You can ignore them. |
| `CUDA out of memory` | The GPU is full. Click **Runtime → Restart session**, then **Run all** again. Or use a smaller box. |
| `TypeError: 'NoneType' object is not subscriptable` in Step 1 or 8 | No clear day covered the whole box in that month. Try another month or move the box a little. |
| The file doesn't download | Your browser blocked it. Allow downloads for colab.research.google.com, or find **ai_fields.png** in the **Files** panel on the left. |

## Credits

- **Satellite pictures:** Copernicus Sentinel-2 Level-2A (2025), European Space Agency, accessed through the [Microsoft Planetary Computer](https://planetarycomputer.microsoft.com).
- **SAM 2:** Ravi, N. et al. (2024). *SAM 2: Segment Anything in Images and Videos.* Meta AI. [github.com/facebookresearch/sam2](https://github.com/facebookresearch/sam2), Apache 2.0 license.
- **segment-geospatial:** Wu, Q., Osco, L. (2023). *samgeo: A Python package for segmenting geospatial data with the Segment Anything Model (SAM).* Journal of Open Source Software, 8(89), 5663.
- **Software:** [segment-geospatial](https://samgeo.gishub.org), [PyTorch](https://pytorch.org), [rasterio](https://rasterio.readthedocs.io), [geopandas](https://geopandas.org), [scikit-image](https://scikit-image.org), [pystac-client](https://pystac-client.readthedocs.io), [odc-stac](https://odc-stac.readthedocs.io), [matplotlib](https://matplotlib.org), [Google Colab](https://colab.research.google.com).
