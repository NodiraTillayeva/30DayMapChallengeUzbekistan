# Day 4 — Where do cafés and restaurants cluster in Turin?

**2026 #30DayMapChallenge · Clusters**

**Author**: Umidjon Khabibullaev · https://www.linkedin.com/in/umidjon-khabibullaev/

After moving to Turin, I wanted to see where places to eat gather across the city. I mapped 2,651 cafés, restaurants and fast-food venues and used QGIS to find groups of venues close to one another.

![Six clusters of mapped dining venues in Turin](Turin%20Dineout%20Clusters%20Map%281%29.png)

## What I found

- **Six clusters contain 51% of the mapped venues** with the settings used here. The remaining venues are shown as gray dots.
- **Centro–San Salvario** is the largest cluster. It overlaps the area where I already had seven places on my Friday visit list. City-centre activity and university sites around San Salvario are possible leads.
- **Cenisia** has a small cluster close to Politecnico di Torino’s main campus. I noticed several international cafés and restaurants in the area. Comparing cuisine tags and checking how the pattern changes with distance from campus would help test the student-demand idea.
- **Lingotto** is another small cluster I want to visit. Shopping and cultural destinations, along with university activity in the area, are possible contributors to check.
- The other three clusters are **Cit Turin**, **Clessidra–Rosselli**, and **Dante**.

## A district-level view

![Mapped dining venues per square kilometre by Turin district](food%20places%20per%20sq%20km.png)

The district labelled **Centro** in the table has **924 venues**, about **35%** of all mapped venues, and **132 venues per km²**. The district labelled **San Paolo** comes next by density at **37 per km²**. These figures count all mapped venues inside each district. The cluster map instead groups venues by how close they are to each other and can cross district boundaries.

## How I made it

1. Loaded the dining venue points and Turin’s district polygons into QGIS.
2. Reprojected the venue points to **WGS 84 / UTM zone 32N (EPSG:32632)** so the distances were in metres.
3. Ran **DBSCAN clustering** with a **200 m neighbourhood distance** and a **minimum cluster size of 20**. Kept the unclustered points visible to show how much of the dataset lies outside the six groups.
4. Counted all venue points in each district and divided by district area in km² for the summary table.

The result depends on the mapped venue coverage and the DBSCAN settings. Placement alone leaves several explanations open. The **Day 20 — Hexagons** map follows up by comparing the dining clusters with residential density.

**Map data and basemap** — [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
