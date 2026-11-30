# Day 28 tutorial: earthquakes you can feel

**Theme: Senses: Feeling.** *The most abstract of the senses series. How would you map a feeling?* On 26 April 1966, the ground under Tashkent shook and destroyed much of the old town. On 21 March 2023, people in Tashkent felt their buildings sway because of an earthquake 580 km away, deep under Afghanistan. Today you download **every earthquake** in Central Asia since 1900 from the **USGS**, map them by **magnitude** and **depth**, look **inside the Earth** under the Hindu Kush, find the biggest earthquakes **in Uzbekistan**, count how often the ground shakes near each region centre, and map where people **felt** the 2023 earthquake, from their own reports. You work in **Google Colab**. No account and no installs are needed. It takes about 20 minutes.

📄 **Printable PDF:** [English](pdf/Day28_Tutorial_EN.pdf) · [Русский](pdf/Day28_Tutorial_RU.pdf) · [Oʻzbekcha](pdf/Day28_Tutorial_UZ.pdf)

![Every earthquake of magnitude 4 or more in Central Asia since 1900](images/final-earthquakes.jpg)

**What you'll learn**
- How to download data from a web service with a simple address (an **API**).
- The difference between **magnitude** (how strong an earthquake is) and **intensity** (how strongly you feel it).
- How to draw a **cross-section**: a slice through the Earth, seen from the side.
- How to count points within a distance of a place.

## Part 0. Three ideas before you start

1. **Why the ground shakes.** The outer shell of the Earth is broken into big **plates** that move a few cm a year. The Indian plate pushes into Asia, and that's why the Pamir and the Tian Shan exist. When rocks get stuck and then suddenly slip, the ground shakes: an earthquake.
2. **Magnitude.** How much energy an earthquake releases where it starts. Each step up means about **32 times more energy**: a magnitude 6 is about 1,000 times stronger than a magnitude 4.
3. **Intensity.** How strongly the shaking is **felt** at one place, from 1 (not felt) to 10 (very heavy damage). One earthquake has one magnitude but many intensities: strong close to it, weak far away.

## Part 1. Open the notebook and run it

1. Click this button: [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/NodiraTillayeva/30DayMapChallengeUzbekistan/blob/main/2026/Day%2028%20Senses%20Feeling/tutorial/day28_earthquakes_you_can_feel.ipynb)
2. Sign in with your Google account and click **Copy to Drive** (**1**), so your changes are saved.

   ![The notebook in Colab](images/i01_open.jpg)

3. Click **Run all** (**1**), then **Run anyway** (**2**). The whole notebook takes less than a minute.

   ![Run all, then Run anyway](images/i02_runall.jpg)

4. Step 0 loads the borders of Central Asia (the same file as on Day 24) and the 14 region centres of Uzbekistan. When it says **Ready!** (**1**), everything is loaded.

   ![Ready](images/i03_ready.jpg)

## Part 2. Download the earthquakes

The **USGS** (United States Geological Survey) keeps a catalogue of earthquakes all over the world, recorded by seismometers. You can ask it for earthquakes with a web address. The parts after `?` are the question: since 1900, magnitude 4 or more, inside our box.

```python
url = ("https://earthquake.usgs.gov/fdsnws/event/1/query?format=csv"
       "&starttime=1900-01-01&minmagnitude=4"
       "&minlatitude=34&maxlatitude=47&minlongitude=55&maxlongitude=80")
quakes = pd.read_csv(url, parse_dates=["time"])
```

![The earthquake table](images/i04_table.jpg)

**14,474 earthquakes** from 1902 until a few days ago (**1**). The catalogue is updated every day, so you will get a few more. The columns we use:
- `mag`: the magnitude.
- `depth`: how deep under the ground it started, in km.
- `place`: the nearest town in the catalogue (it can be across a border).

## Part 3. Map them all

Step 2 draws every earthquake. Bigger dots are bigger earthquakes, and the colour is the depth: **red** for shallow (less than 70 km), **orange** for 70–150 km, **yellow** for deeper.

![All the earthquakes](images/i05_map.jpg)

The earthquakes draw the **mountains**: the Tian Shan in the north, the Pamir in the middle and the Hindu Kush in the south. The red cluster in the middle of Uzbekistan is **Gazli**, in the Bukhara region. The yellow cluster in north-eastern Afghanistan is special: there, the earthquakes are **deep**.

## Part 4. Look inside the Earth

Step 3 cuts the Earth like the cake from Day 25: it takes the earthquakes between 69° and 73° east and draws each one at its **latitude** (left: south, right: north) and its **depth**.

![A slice through the Earth](images/i06_depth.jpg)

Under the **Hindu Kush** (around 36.5° north), the earthquakes go down to more than **200 km**. A piece of plate is sinking into the Earth there, and it breaks as it sinks. **22%** of all the earthquakes are deeper than 150 km. Deep earthquakes are felt **very far away**: remember this for Part 7.

> The straight lines at 10 and 33 km aren't real layers. When the depth of an earthquake couldn't be measured well, the catalogue uses one of these standard depths.

## Part 5. The biggest earthquakes in Uzbekistan

Step 4 keeps only the earthquakes inside Uzbekistan with a **spatial join**, and sorts them by magnitude.

![The biggest earthquakes in Uzbekistan](images/i07_uzbekistan.jpg)

**453** earthquakes of magnitude 4+ were inside Uzbekistan. The three biggest, all **magnitude 7.0**, were near **Gazli** (**1**), in the desert of the Bukhara region, in 1976 and 1984. They badly damaged the young gas town, but few people lived there. The 1966 Tashkent earthquake was much smaller (5.3), but it was only 10 km deep and right under the city.

## Part 6. How often does it shake near your city?

Step 5 counts, for each region centre, the earthquakes of magnitude 4+ since 1970 within **100 km**. To measure distances in metres, it switches to **UTM**, like on Day 21 and Day 24.

```python
cities["quakes_100km"] = [int((recent.distance(point) < 100_000).sum()) for point in cities_m.geometry]
```

![Earthquakes near each region centre](images/i08_cities.jpg)

The cities of the **Fergana valley** feel the ground move most often: **Andijan** has 224 earthquakes within 100 km since 1970, Fergana 199 and Namangan 179. The valley is surrounded by mountains on three sides. **Nukus** has none, and Urgench only one.

## Part 7. Did you feel it?

Magnitude is the same everywhere, but what you **feel** depends on where you are. The USGS asks people all over the world: "**Did you feel it?**" Everyone who answers describes what happened around them (did the lamp swing? did dishes fall?), and the USGS turns the answers into an **intensity**.

Step 6 downloads the answers for the earthquake of **21 March 2023**: magnitude 6.5, **192 km** under the Hindu Kush.

```python
event = requests.get("https://earthquake.usgs.gov/fdsnws/event/1/query?eventid=us7000jln7&format=geojson").json()
files = event["properties"]["products"]["dyfi"][0]["contents"]
felt = pd.read_csv(files["cdi_geo.txt"]["url"], skiprows=1, header=None, names=[...])
```

![Answers about the 2023 earthquake](images/i09_answers.jpg)

**1,033** answers came from 384 squares of 10 km × 10 km, and **53** of them from Uzbekistan (**1**).

![Where people felt it](images/i10_felt.jpg)

The colour of each dot is the intensity there, and bigger dots have more answers. People felt it in Tashkent, Samarkand, Fergana, Bukhara and even **Nukus**, more than 1,000 km away. In Tashkent, about 580 km away, the intensity was about **4**. The chart shows that the further away, the weaker the feeling, but because the earthquake was so deep, the shaking spread over a very large area.

| Intensity | What people feel |
|---|---|
| 2–3 | Weak: felt by a few people at rest, hanging lamps swing |
| 4 | Light: felt indoors by many, dishes and windows rattle |
| 5 | Moderate: felt by almost everyone, some dishes break |
| 6 | Strong: felt by all, furniture moves, light damage |
| 7+ | Very strong: damage to buildings |

## Part 8. Save your poster

Step 7 draws all the earthquakes on a dark map, each dot drawn three times (big and faint, medium, small and bright) so they **glow**. No title, no labels. It downloads **earthquakes.png**.

![The poster](images/i11_poster.jpg)

## Part 9. Around your city

Step 8 finds every earthquake since 1900 within `radius_km` of a place, and shows the five biggest. Change `lat, lng` to your town: on [openstreetmap.org](https://www.openstreetmap.org), right-click and choose **Show address**. By default, it's **Andijan**: 422 earthquakes within 150 km, the biggest a magnitude 7.5 in 1946, 121 km away in Kyrgyzstan.

![Around Andijan](images/i12_mine.jpg)

## What the data can't tell you

- **Old earthquakes are missing.** Before about 1960, there were few seismometers, so only big earthquakes were recorded. Since then, many more small ones are caught every year. Don't compare the number of earthquakes in 1930 and 2020.
- **Small earthquakes aren't in it.** We asked for magnitude 4 or more. Thousands of smaller ones happen every year, and some of them can be felt too.
- **Not a danger map.** Counting past earthquakes doesn't tell you how strong the next one will be. Real hazard maps also use the faults, the ground and the buildings.
- **Few answers.** "Did you feel it?" depends on people who know about it and answer. 53 answers from Uzbekistan is a good picture, not a measurement.
- **Simplified borders.** The places near a border can fall on the wrong side, so a few earthquakes "inside Uzbekistan" are just across the border.

## Try it yourself

- **Bigger ones only:** change `minmagnitude=4` to `minmagnitude=5` in Step 1. How does the map change?
- **Another slice:** in Step 3, take the earthquakes between 60° and 66° east instead. Where is Gazli?
- **Another event:** in Step 6, try the earthquake of 26 October 2015 (magnitude 7.5): `eventid=us10003re5`.
- **Your district:** in Step 8, try `radius_km = 50` for your own town.

## Ideas for your own map

- **The year of earthquakes:** all the earthquakes of 2025, one dot each, coloured by month.
- **Felt in Uzbekistan:** a map of every earthquake that people in Uzbekistan reported feeling.
- **The 1966 Tashkent earthquake:** an old map of the city with the earthquake's centre and its aftershocks.
- **Earthquakes and mountains:** the earthquakes on top of the heights from Day 25.

## When you share

Please credit:
> Earthquakes and "Did You Feel It?" reports: U.S. Geological Survey (USGS). Borders: Natural Earth.

## Troubleshooting

| Problem | What to do |
|---|---|
| `HTTPError` or `URLError` in Step 1 | The USGS website is busy. Wait a minute and run the cell again. |
| `HTTP Error 400` in Step 1 | The address has a typo, or you asked for more than 20,000 earthquakes. Use a smaller box, a later `starttime` or a bigger `minmagnitude`. |
| `KeyError: 'dyfi'` in Step 6 | That earthquake has no "Did you feel it?" answers. Choose a bigger or more recent one. |
| Step 8 shows `0 earthquakes` | Your place is far from the mountains. Make `radius_km` bigger. |
| The file doesn't download | Your browser blocked it. Allow downloads for colab.research.google.com, or find **earthquakes.png** in the **Files** panel on the left. |

## Credits

- **Earthquakes:** U.S. Geological Survey, [ANSS Comprehensive Earthquake Catalog (ComCat)](https://earthquake.usgs.gov/earthquakes/search/), public domain. It includes the ISC-GEM catalogue for older earthquakes.
- **"Did You Feel It?":** Wald, D. J., Quitoriano, V., Worden, C. B., Hopper, M., Dewey, J. W. (2011). *USGS "Did You Feel It?" internet-based macroseismic intensity maps.* Annals of Geophysics, 54(6). [earthquake.usgs.gov/data/dyfi](https://earthquake.usgs.gov/data/dyfi/)
- **Country borders:** [Natural Earth](https://www.naturalearthdata.com), 1:50m Admin 0 Countries, public domain.
- **Software:** [pandas](https://pandas.pydata.org), [geopandas](https://geopandas.org), [requests](https://requests.readthedocs.io), [numpy](https://numpy.org), [matplotlib](https://matplotlib.org), [Google Colab](https://colab.research.google.com).
