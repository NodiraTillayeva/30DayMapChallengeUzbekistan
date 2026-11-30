# Day 06: Vintage – The Hunger Steppe on a 1987 Soviet map

Part of the [#30DayMapChallenge](https://30daymapchallenge.com/) · #30DayMapChallengeUzbekistan

Why I chose this map: this is where my parents are from, and I was curious about the history of this region. Old names of cities and regions. And how the borders have changed. One thing that surprised me was the proximity of Tajikistan to where I am from.

![Soviet 1:100,000 sheet K-42-138 over OpenStreetMap](./map.png)

## What is on the map

A Soviet General Staff topographic sheet **K-42-138** at **1:100,000**, showing the
southern **Mirzachul (Hunger Steppe)** in today's Sirdaryo and Jizzakh regions:
Yangiyer, Zafarobod, Pakhtakor, Mekhnatabad, the South Golodnaya Steppe canal, the
dense grid of irrigation canals and sovkhoz fields, and the Uzbek–Tajik border in the
southeast.

- Survey state ("Состояние местности"): **1984** · Edition ("Издание"): **1987**
- Sheet frame: 40°00′–40°20′ N, 68°30′–69°00′ E

## How I made it

1. Downloaded a scan of sheet K-42-138 from [satmaps.info](https://satmaps.info/).
2. Georeferenced it in **QGIS** (Georeferencer) to WGS 84 (EPSG:4326).
3. Laid it over the **OpenStreetMap** basemap in QGIS to compare the 1980s canal and field
   grid with today.

## Files

| File | What it is |
|---|---|
| `map.png` | Final map image, exported from QGIS |
| `K-42-138_georeferenced.tif` | My georeferenced sheet, GeoTIFF, EPSG:4326 |
| `K-42-138_scan.gif` | The original scan, before georeferencing |

## Data & tools

| Data | Tools |
|---|---|
| Soviet General Staff topographic map K-42-138, 1:100,000 (1984/1987). Scan from [satmaps.info](https://satmaps.info/) (Soviet topographic maps collection) | QGIS (Georeferencer) |
| © OpenStreetMap contributors (basemap) | |

Author: Ibrohim Iskandarov ([@I-brohim](https://github.com/I-brohim))
