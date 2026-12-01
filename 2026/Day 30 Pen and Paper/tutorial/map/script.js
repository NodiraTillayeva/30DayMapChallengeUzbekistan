// The plants: a name, a sticker picture,
// and the places: [place name, longitude, latitude, turn in degrees]
const PLANTS = [
  { name: "Wild tulip", sticker: "stickers/tulip.png",
    places: [["Chimgan", 69.98, 41.47, -6], ["Nurata mountains", 66.3, 40.65, 5], ["Baysun", 67.15, 38.2, -3]] },
  { name: "Archa (juniper)", sticker: "stickers/archa.png",
    places: [["Zaamin", 68.4, 39.6, 4], ["Chatkal range", 70.95, 41.85, -5], ["Hissar range", 67.7, 38.85, 6]] },
  { name: "Saxaul", sticker: "stickers/saxaul.png",
    places: [["Kyzylkum", 63.8, 42.0, -4], ["Dry Aral seabed", 59.65, 44.35, 5], ["Bukhara desert", 62.7, 40.3, -2]] },
  { name: "Cotton", sticker: "stickers/cotton.png",
    places: [["Mirzachul", 68.45, 40.42, 3], ["Fergana valley", 71.75, 40.6, -5], ["Khorezm", 60.75, 41.45, 4], ["Kashkadarya", 65.75, 38.85, -3]] },
  { name: "Chinar (plane tree)", sticker: "stickers/chinar.png",
    places: [["Tashkent", 69.28, 41.25, 5], ["Samarkand", 66.96, 39.65, -4]] },
];

// The corners of basemap.jpg, in degrees
const WEST = 55.6, EAST = 73.6, SOUTH = 36.9, NORTH = 45.9;

const map = document.getElementById("map");
const legend = document.getElementById("legend");

PLANTS.forEach((plant, number) => {

  // 1. One sticker on the map for every place
  for (const [place, lng, lat, turn] of plant.places) {
    const sticker = document.createElement("div");
    sticker.className = "sticker";
    sticker.dataset.plant = number;
    sticker.style.left = (lng - WEST) / (EAST - WEST) * 100 + "%";   // longitude → % from the left
    sticker.style.top = (NORTH - lat) / (NORTH - SOUTH) * 100 + "%";   // latitude → % from the top
    sticker.style.setProperty("--turn", turn + "deg");
    sticker.innerHTML = `<img src="${plant.sticker}" alt="${plant.name}"><span class="label">${place}</span>`;
    map.appendChild(sticker);
  }

  // 2. One row in the legend: the sticker and the name
  const row = document.createElement("button");
  row.className = "row";
  row.innerHTML = `<img src="${plant.sticker}" alt="">${plant.name}`;
  legend.appendChild(row);

  // 3. Click a row: show only this plant. Click it again: show all plants.
  row.addEventListener("click", () => {
    const wasOn = row.classList.contains("on");
    legend.querySelectorAll(".row").forEach(r => r.classList.remove("on"));
    map.classList.toggle("filtered", !wasOn);
    if (!wasOn) row.classList.add("on");
    map.querySelectorAll(".sticker").forEach(s => s.classList.toggle("match", s.dataset.plant == number));
  });
});
