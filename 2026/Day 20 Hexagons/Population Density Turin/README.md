# Day 20 — Where do people live in Turin?

**2026 #30DayMapChallenge · Hexagons**

**Author**: Umidjon Khabibullaev · https://www.linkedin.com/in/umidjon-khabibullaev/

For Day 4, I mapped where cafés, restaurants and fast-food venues cluster in Turin. For Day 20, I wanted to see how much that pattern overlaps with where people live.

![Estimated residential population density across Turin in hexagons](Population%20Density%20Turin.png)

**The legend shows estimated residents per km².** The dark lines mark district boundaries.

## What I found

Reading this map alongside the Day 4 dining-cluster map, there is some overlap around **San Salvario**. Dense residential areas also extend into the west and north, including around **Parella–Campidoglio** and **Barriera di Milano**, where the dining map shows more dispersed venues and no cluster comparable to Centro–San Salvario.

Residential density gives some context, but the maps alone leave open why dining venues cluster where they do. This is a visual comparison. The population grid estimates where people live, and the venue dataset reflects places mapped in OpenStreetMap. The comparison also depends on the hexagon size and the DBSCAN settings.

## How I made it in QGIS

1. Loaded the **GHS-POP 2025** raster at **100 m resolution**. The pixel values represent estimated residents.
2. Created a hexagon grid in **EPSG:32632** with **500 m spacing**. Dissolved Turin’s district polygons into a city outline and clipped the grid to it.
3. Ran **Zonal statistics** to sum the population raster within each clipped cell. Divided that sum by the cell’s actual area in km² to calculate estimated residents per km².
4. Styled the density in five classes and drew the original district boundaries over the grid.

## What I would check next

- Count dining venues in the same hexagons and compare **venue density with residential density**, including hexagons with zero venues.
- Compare how close dining venues are to **university sites, transit stops, shopping areas and visitor attractions**. Footfall data, if available, could help distinguish residential demand from people coming into an area during the day.
- Compare **cuisine and venue types around Cenisia** with nearby areas, and check whether the pattern holds with different clustering settings.

**Population estimates** — [European Commission Joint Research Centre, GHS-POP R2023A, 2025 epoch](https://human-settlement.emergency.copernicus.eu/ghs_pop2023.php)

**Basemap** — [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
