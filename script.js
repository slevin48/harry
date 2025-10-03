const API_BASE = "https://hp-api.onrender.com/api";
const characterTemplate = document.querySelector("#character-card-template");
const featuredCard = document.querySelector("#featured-card");
const characterGrid = document.querySelector("#character-results");
const randomButton = document.querySelector("#random-character");
const filterForm = document.querySelector("#filter-form");
const spellCard = document.querySelector("#spell-card");
const refreshSpellButton = document.querySelector("#refresh-spell");

let characters = [];
let spells = [];
let filteredCharacters = [];

showLoadingState();

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }
  return response.json();
}

async function loadCharacters() {
  try {
    characters = await fetchJSON(`${API_BASE}/characters`);
    filteredCharacters = characters;
    renderCharacterGrid();
    setRandomFeatured();
  } catch (error) {
    showError(featuredCard, "Couldn't fetch characters. Try again later.");
    showError(characterGrid, "No characters to display.");
    console.error(error);
  }
}

function showError(target, message) {
  target.innerHTML = `<p class="placeholder">${message}</p>`;
}

function renderCharacterGrid() {
  if (!filteredCharacters.length) {
    showError(characterGrid, "No matches. Try another spell, erm, search.");
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const character of filteredCharacters.slice(0, 24)) {
    fragment.appendChild(createCharacterCard(character));
  }
  characterGrid.innerHTML = "";
  characterGrid.appendChild(fragment);
}

function createCharacterCard(character) {
  const { name, house, image, actor, ancestry, patronus, species, alive, wizard } = character;
  const card = characterTemplate.content.cloneNode(true);
  const img = card.querySelector("img");
  img.src = image || "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&w=400&q=80";
  img.alt = image ? `${name}'s portrait` : `${name}'s portrait is not available`;

  card.querySelector(".card__title").textContent = name;
  const metaBits = [house || "No house", actor ? `Portrayed by ${actor}` : null];
  card.querySelector(".card__meta").textContent = metaBits.filter(Boolean).join(" • ");

  const details = card.querySelector(".card__details");
  const info = [
    ["Species", capitalise(species)],
    ["Ancestry", capitalise(ancestry) || "Unknown"],
    ["Patronus", patronus || "Unknown"],
    ["Status", alive ? "Alive" : "Deceased"],
    ["Wizard", wizard ? "Yes" : "No"],
  ];

  for (const [label, value] of info) {
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    details.append(dt, dd);
  }

  return card;
}

function capitalise(value) {
  if (!value) return "";
  return value
    .split(" ")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function setRandomFeatured() {
  if (!characters.length) return;
  const options = characters.filter((character) => character.image);
  const pool = options.length ? options : characters;
  const randomCharacter = pool[Math.floor(Math.random() * pool.length)];
  featuredCard.innerHTML = "";
  const card = createCharacterCard(randomCharacter);
  card.firstElementChild.classList.add("card--featured-inner");
  featuredCard.appendChild(card);
}

function applyFilters() {
  const formData = new FormData(filterForm);
  const query = (formData.get("search") || "").toLowerCase().trim();
  const house = formData.get("house");
  const aliveOnly = formData.get("alive") === "on";

  filteredCharacters = characters.filter((character) => {
    const matchesName = character.name.toLowerCase().includes(query);
    const matchesHouse = !house || character.house === house;
    const matchesAlive = !aliveOnly || character.alive;
    return matchesName && matchesHouse && matchesAlive;
  });

  renderCharacterGrid();
}

async function loadSpells() {
  try {
    spells = await fetchJSON(`${API_BASE}/spells`);
    setRandomSpell();
  } catch (error) {
    showError(spellCard, "Spells failed to load. Mischief managed?");
    console.error(error);
  }
}

function setRandomSpell() {
  if (!spells.length) return;
  const spell = spells[Math.floor(Math.random() * spells.length)];
  spellCard.innerHTML = `
    <h3>${spell.name}</h3>
    <p>${spell.description || "No description available."}</p>
  `;
}

randomButton.addEventListener("click", () => {
  randomButton.disabled = true;
  randomButton.textContent = "Consulting the Sorting Hat...";
  setTimeout(() => {
    setRandomFeatured();
    randomButton.disabled = false;
    randomButton.textContent = "Reveal a random witch or wizard";
  }, 600);
});

filterForm.addEventListener("input", () => applyFilters());
refreshSpellButton.addEventListener("click", setRandomSpell);

document.addEventListener("DOMContentLoaded", () => {
  loadCharacters();
  loadSpells();
});

function showLoadingState() {
  featuredCard.innerHTML = '<p class="placeholder">Summoning characters...</p>';
  characterGrid.innerHTML = '<p class="placeholder">Loading Hogwarts roster...</p>';
}
