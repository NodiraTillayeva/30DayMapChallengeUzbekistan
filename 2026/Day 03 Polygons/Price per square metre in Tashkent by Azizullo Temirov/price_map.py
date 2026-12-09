"""Price of one square metre of an apartment in each Tashkent district, 1 September 2026.

Input (same folder): tashkent_districts_price_per_m2.geojson
Output: price_map_light.png, a simple light map you can restyle.
Needs: matplotlib. Runs in Google Colab as is.
Years of salary = price of a 50 m2 flat / (12 x 12.3 million soums, the average monthly
wage in Tashkent city in January-September 2026, before tax).
"""
import json, math
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon
from matplotlib.colors import LinearSegmentedColormap, Normalize

gj = json.load(open("tashkent_districts_price_per_m2.geojson"))
cmap = LinearSegmentedColormap.from_list("p", ["#FFF4D6", "#F5B041", "#C0392B"])
norm = Normalize(11, 25.3)
fig, ax = plt.subplots(figsize=(8, 9), dpi=200)
for f in gj["features"]:
    pts = f["geometry"]["coordinates"][0]; p = f["properties"]
    ax.add_patch(Polygon(pts, closed=True, fc=cmap(norm(p["price_mln_soum_per_m2"])), ec="white", lw=1.5))
    # label at the vertex average (good enough for these compact districts)
    cx = sum(x for x, y in pts[:-1]) / (len(pts) - 1); cy = sum(y for x, y in pts[:-1]) / (len(pts) - 1)
    ax.text(cx, cy + 0.004, p["district_en"], ha="center", fontsize=7, color="#333")
    ax.text(cx, cy - 0.006, f'{p["price_mln_soum_per_m2"]}', ha="center", fontsize=10, weight="bold", color="#111")
ax.set_aspect(1 / math.cos(math.radians(41.3))); ax.autoscale(); ax.axis("off")
ax.set_title("Price of 1 m² of an apartment, million soums, 1 Sep 2026", fontsize=12)
fig.text(0.5, 0.03, "Prices: Cadastre Agency valuation centre. Borders: © OpenStreetMap contributors.", ha="center", fontsize=7, color="#666")
fig.savefig("price_map_light.png", bbox_inches="tight", facecolor="white")
print("saved price_map_light.png")
