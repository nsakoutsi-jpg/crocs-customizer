const colors = [
  { name: "Corail", light: "#f8a990", dark: "#e97961", border: "#d36a56" },
  { name: "Crème", light: "#f1e9d8", dark: "#d9cdb5", border: "#cfc2a9" },
  { name: "Menthe", light: "#a7c7ae", dark: "#76a483", border: "#638c70" },
  { name: "Ciel", light: "#a8c9df", dark: "#76a9c8", border: "#6599b9" },
  { name: "Lavande", light: "#c2b5dc", dark: "#9889bd", border: "#8171a7" },
  { name: "Noir", light: "#595b55", dark: "#30322f", border: "#292b28" },
  { name: "Blanc", light: "#fffefa", dark: "#e8e5dd", border: "#d7d3ca" },
];

const charms = [
  { id: "daisy", name: "Elevated Daisy", icon: "🌼", group: "Fleurs", bg: "#fff4d9", face: "#ffd955" },
  { id: "tiny-daisy", name: "Tiny Daisy", icon: "🌼", group: "Fleurs", bg: "#fff8e9", face: "#fff2be" },
  { id: "heart", name: "Heart", icon: "❤️", group: "Symboles", bg: "#fff0ed", face: "#f58d91" },
  { id: "i-heart", name: "I Heart", icon: "💖", group: "Symboles", bg: "#fff0f3", face: "#ef8da7" },
  { id: "cherries", name: "Tiny Cherries", icon: "🍒", group: "Nature", bg: "#fff0eb", face: "#e9877c" },
  { id: "pizza", name: "Pizza Slice", icon: "🍕", group: "Nourriture", bg: "#fff4dc", face: "#f2bc64" },
  { id: "cat", name: "Black Cat", icon: "🐈‍⬛", group: "Animaux", bg: "#efedf5", face: "#b7a8cc" },
  { id: "clover", name: "Clover", icon: "🍀", group: "Nature", bg: "#eef6e9", face: "#9cc78c" },
  { id: "coke", name: "Coca-Cola Bottle", icon: "🥤", group: "Pop culture", bg: "#f9eeee", face: "#e68e8c" },
  { id: "patrick", name: "Patrick Star", icon: "⭐", group: "Pop culture", bg: "#fff2e9", face: "#f3a789" },
  { id: "stitch", name: "Stitch", icon: "👽", group: "Pop culture", bg: "#edf5fb", face: "#8eb9d9" },
  { id: "grogu", name: "Grogu", icon: "👽", group: "Pop culture", bg: "#eff5e8", face: "#a9c68a" },
  { id: "hemp", name: "Hemp Leaf", icon: "🍃", group: "Nature", bg: "#eef6e9", face: "#92bd82" },
];

const categories = ["Tout", "Fleurs", "Symboles", "Nature", "Animaux", "Nourriture", "Pop culture"];
const holePositions = [
  [197, 149], [251, 133], [307, 126], [364, 125], [421, 132], [475, 146],
  [179, 193], [237, 179], [296, 174], [354, 173], [412, 178], [466, 192],
];

const elements = {
  colorOptions: document.querySelector("#colorOptions"),
  filters: document.querySelector("#filters"),
  catalog: document.querySelector("#catalog"),
  search: document.querySelector("#search"),
  shoeWrap: document.querySelector("#shoeWrap"),
  shoe: document.querySelector("#shoe"),
  shoeUpper: document.querySelector("#shoeUpper"),
  strap: document.querySelector("#strap"),
  surfaceLight: document.querySelector("#surfaceLight"),
  surfaceDark: document.querySelector("#surfaceDark"),
  ventSlots: document.querySelector("#ventSlots"),
  placedCharms: document.querySelector("#placedCharms"),
  selectedNote: document.querySelector("#selectedNote"),
  charmCount: document.querySelector("#charmCount"),
  summaryText: document.querySelector("#summaryText"),
};

const state = {
  color: colors[0],
  category: "Tout",
  query: "",
  selectedCharm: null,
  placements: new Map(),
  rotate: 0,
  zoom: 100,
};

const svgNs = "http://www.w3.org/2000/svg";

function renderColors() {
  elements.colorOptions.replaceChildren();
  for (const color of colors) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "color-option";
    button.title = color.name;
    button.setAttribute("aria-label", color.name);
    button.setAttribute("aria-pressed", String(state.color.name === color.name));
    button.style.background = `linear-gradient(145deg, ${color.light}, ${color.dark})`;
    button.addEventListener("click", () => {
      state.color = color;
      renderColors();
      updateShoeColor();
      updateSummary();
    });
    elements.colorOptions.append(button);
  }
}

function renderCategories() {
  elements.filters.replaceChildren();
  for (const category of categories) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-chip";
    button.textContent = category;
    button.setAttribute("aria-pressed", String(state.category === category));
    button.addEventListener("click", () => {
      state.category = category;
      renderCategories();
      renderCatalog();
    });
    elements.filters.append(button);
  }
}

function renderCatalog() {
  const query = state.query.trim().toLocaleLowerCase("fr");
  const matches = charms.filter((charm) => {
    const matchesCategory = state.category === "Tout" || charm.group === state.category;
    const matchesQuery = !query || charm.name.toLocaleLowerCase("fr").includes(query);
    return matchesCategory && matchesQuery;
  });

  elements.catalog.replaceChildren();
  if (!matches.length) {
    const empty = document.createElement("p");
    empty.className = "empty-results";
    empty.textContent = "Aucun Jibbitz ne correspond à cette recherche.";
    elements.catalog.append(empty);
    return;
  }

  for (const charm of matches) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "catalog-card";
    button.setAttribute("aria-pressed", String(state.selectedCharm?.id === charm.id));
    button.setAttribute("aria-label", `Sélectionner ${charm.name}`);
    const art = document.createElement("span");
    art.className = "catalog-art";
    art.style.setProperty("--charm-bg", charm.bg);
    art.textContent = charm.icon;
    const name = document.createElement("span");
    name.className = "catalog-name";
    name.textContent = charm.name;
    const type = document.createElement("span");
    type.className = "catalog-type";
    type.textContent = "Jibbitz™";
    name.append(type);
    button.append(art, name);
    button.addEventListener("click", () => selectCharm(charm));
    elements.catalog.append(button);
  }
}

function renderSlots() {
  elements.ventSlots.replaceChildren();
  holePositions.forEach(([x, y], index) => {
    if (state.placements.has(index)) return;
    const group = document.createElementNS(svgNs, "g");
    group.classList.add("vent-slot");
    group.setAttribute("tabindex", "0");
    group.setAttribute("role", "button");
    group.setAttribute("aria-label", `Emplacement ${index + 1}${state.selectedCharm ? `, poser ${state.selectedCharm.name}` : ""}`);
    group.dataset.slot = String(index);
    const circle = document.createElementNS(svgNs, "circle");
    circle.setAttribute("cx", String(x));
    circle.setAttribute("cy", String(y));
    circle.setAttribute("r", "11");
    group.append(circle);
    group.addEventListener("click", () => placeSelected(index));
    group.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        placeSelected(index);
      }
    });
    elements.ventSlots.append(group);
  });
}

function renderPlacedCharms() {
  elements.placedCharms.replaceChildren();
  for (const [index, charm] of state.placements) {
    const [x, y] = holePositions[index];
    const group = document.createElementNS(svgNs, "g");
    group.classList.add("placed-charm");
    group.setAttribute("filter", "url(#charmShadow)");
    group.setAttribute("role", "button");
    group.setAttribute("tabindex", "0");
    group.setAttribute("aria-label", `Retirer ${charm.name}`);
    group.setAttribute("transform", `translate(${x} ${y})`);
    const face = document.createElementNS(svgNs, "circle");
    face.classList.add("charm-face");
    face.setAttribute("r", "15");
    face.setAttribute("fill", charm.face);
    const icon = document.createElementNS(svgNs, "text");
    icon.classList.add("charm-emoji");
    icon.setAttribute("y", "1");
    icon.textContent = charm.icon;
    group.append(face, icon);
    group.addEventListener("click", () => removeCharm(index));
    group.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        removeCharm(index);
      }
    });
    elements.placedCharms.append(group);
  }
}

function updateShoeColor() {
  elements.surfaceLight.setAttribute("stop-color", state.color.light);
  elements.surfaceDark.setAttribute("stop-color", state.color.dark);
  elements.shoeUpper.setAttribute("stroke", state.color.border);
  elements.strap.setAttribute("stroke", state.color.border);
  elements.strap.children[1].setAttribute("stroke", state.color.light);
}

function selectCharm(charm) {
  state.selectedCharm = state.selectedCharm?.id === charm.id ? null : charm;
  renderCatalog();
  renderSlots();
  if (state.selectedCharm) {
    setNote(`${charm.icon} ${charm.name} sélectionné. Choisissez un trou sur la chaussure.`);
  } else {
    setNote("Sélectionnez un charm, puis son emplacement sur la chaussure.");
  }
}

function placeSelected(index) {
  if (!state.selectedCharm) {
    setNote("Choisissez d’abord un Jibbitz dans la collection.");
    return;
  }
  if (state.placements.size >= holePositions.length) {
    setNote("Tous les emplacements sont occupés. Retirez un Jibbitz pour continuer.");
    return;
  }
  state.placements.set(index, state.selectedCharm);
  state.selectedCharm = null;
  renderCatalog();
  renderSlots();
  renderPlacedCharms();
  updateCounts();
  setNote("Charm ajouté ! Cliquez dessus pour le retirer, ou choisissez-en un autre.");
}

function removeCharm(index) {
  const charm = state.placements.get(index);
  state.placements.delete(index);
  renderSlots();
  renderPlacedCharms();
  updateCounts();
  setNote(`${charm.name} retiré. Choisissez un autre emplacement ou un nouveau charm.`);
}

function setNote(message) {
  elements.selectedNote.lastElementChild.textContent = message;
  elements.selectedNote.classList.toggle("has-selection", Boolean(state.selectedCharm));
}

function updateCounts() {
  elements.charmCount.textContent = `${state.placements.size} / ${holePositions.length}`;
  updateSummary();
}

function updateSummary() {
  const count = state.placements.size;
  elements.summaryText.textContent = `Classic Clog · ${state.color.name} · ${count} Jibbitz`;
}

function updateView() {
  elements.shoeWrap.style.transform = `perspective(1000px) rotateY(${state.rotate}deg) rotateZ(-5deg) scale(${state.zoom / 100})`;
  document.querySelector("#rotateValue").textContent = `${state.rotate}°`;
  document.querySelector("#zoomValue").textContent = `${state.zoom}%`;
}

function clearCharms() {
  state.placements.clear();
  state.selectedCharm = null;
  renderCatalog();
  renderSlots();
  renderPlacedCharms();
  updateCounts();
  setNote("Tous les charms ont été retirés. À vous de recommencer !");
}

function downloadRender() {
  const clone = elements.shoe.cloneNode(true);
  clone.setAttribute("xmlns", svgNs);
  clone.setAttribute("width", "3840");
  clone.setAttribute("height", "2370");
  clone.style.transform = "rotate(-5deg)";
  const exportStyles = document.createElementNS(svgNs, "style");
  exportStyles.textContent = `
    .shoe-mark { fill: rgba(96, 59, 49, .43); font: 700 8px Arial, sans-serif; letter-spacing: 2px; }
    .charm-face { stroke: rgba(75, 58, 46, .14); stroke-width: 2; }
    .charm-emoji { font-family: "Apple Color Emoji", "Segoe UI Emoji", sans-serif; font-size: 25px; text-anchor: middle; dominant-baseline: central; }
  `;
  clone.prepend(exportStyles);
  const source = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 3840;
    canvas.height = 2370;
    const context = canvas.getContext("2d");
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    const link = document.createElement("a");
    link.download = `crocs-studio-${state.color.name.toLocaleLowerCase("fr")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  image.onerror = () => {
    URL.revokeObjectURL(url);
    setNote("Le rendu n’a pas pu être exporté. Réessayez dans un navigateur récent.");
  };
  image.src = url;
}

elements.search.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderCatalog();
});

document.querySelector("#rotate").addEventListener("input", (event) => {
  state.rotate = Number(event.target.value);
  updateView();
});

document.querySelector("#zoom").addEventListener("input", (event) => {
  state.zoom = Number(event.target.value);
  updateView();
});

document.querySelector("#resetView").addEventListener("click", () => {
  state.rotate = 0;
  state.zoom = 100;
  document.querySelector("#rotate").value = "0";
  document.querySelector("#zoom").value = "100";
  updateView();
});

document.querySelector("#clearCharms").addEventListener("click", clearCharms);
document.querySelector("#download").addEventListener("click", downloadRender);

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    elements.search.focus();
  }
  if (event.key === "Escape" && state.selectedCharm) {
    state.selectedCharm = null;
    renderCatalog();
    renderSlots();
    setNote("Sélectionnez un charm, puis son emplacement sur la chaussure.");
  }
});

renderColors();
renderCategories();
renderCatalog();
renderSlots();
updateShoeColor();
updateView();
updateCounts();
