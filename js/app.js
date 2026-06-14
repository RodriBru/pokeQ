const STORAGE_KEY = "teamforge.pokemon.team.v1";
const FORMAT_KEY = "teamforge.pokemon.format.v1";
const THEME_KEY = "teamforge.theme.v1";

let team = createEmptyTeam();
let selectedSlotIndex = 0;

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

document.addEventListener("DOMContentLoaded", initApp);

function initApp() {
  loadTheme();
  loadTeam();
  setupNavigation();
  setupSelectors();
  renderTypeCards();
  renderStrategies();
  renderTeamSlots();
  bindEvents();
  updateTypeCalculator();
  renderAnalysis();
  routeTo(location.hash.replace("#", "") || "home");
}

function bindEvents() {
  $("#themeToggle").addEventListener("click", toggleTheme);
  $("#resetAllBtn").addEventListener("click", () => {
    if (confirm("¿Limpiar equipo y datos guardados?")) {
      localStorage.removeItem(STORAGE_KEY);
      team = createEmptyTeam();
      selectedSlotIndex = 0;
      renderTeamSlots();
      loadSelectedSlotIntoEditor();
      renderAnalysis();
      toast("Datos limpiados.");
    }
  });

  $("#calcTypeOne").addEventListener("change", updateTypeCalculator);
  $("#calcTypeTwo").addEventListener("change", updateTypeCalculator);

  $("#saveSlotBtn").addEventListener("click", saveEditorToSlot);
  $("#emptySlotBtn").addEventListener("click", emptySelectedSlot);
  $("#clearTeamBtn").addEventListener("click", () => {
    team = createEmptyTeam();
    saveTeam();
    renderTeamSlots();
    loadSelectedSlotIntoEditor();
    renderAnalysis();
    toast("Equipo limpiado.");
  });
  $("#analyzeBtn").addEventListener("click", () => {
    renderAnalysis();
    toast("Análisis actualizado.");
  });

  $("#battleFormat").addEventListener("change", () => {
    localStorage.setItem(FORMAT_KEY, $("#battleFormat").value);
    renderAnalysis();
  });

  $("#quickDexBtn").addEventListener("click", () => importPokemonIntoSlot($("#quickDexSearch").value));
  $("#quickDexSearch").addEventListener("keydown", event => {
    if (event.key === "Enter") importPokemonIntoSlot($("#quickDexSearch").value);
  });

  $("#dexSearchBtn").addEventListener("click", () => searchDex($("#dexSearchInput").value));
  $("#dexSearchInput").addEventListener("keydown", event => {
    if (event.key === "Enter") searchDex($("#dexSearchInput").value);
  });
}

function setupNavigation() {
  window.addEventListener("hashchange", () => routeTo(location.hash.replace("#", "") || "home"));
}

function routeTo(route) {
  const valid = ["home", "types", "builder", "dex", "strategies"];
  const selected = valid.includes(route) ? route : "home";

  $$(".view").forEach(view => view.classList.toggle("is-visible", view.dataset.view === selected));
  $$("[data-route]").forEach(link => link.classList.toggle("is-active", link.dataset.route === selected));
}

function setupSelectors() {
  const selects = ["#calcTypeOne", "#calcTypeTwo", "#slotTypeOne", "#slotTypeTwo"];

  selects.forEach(selector => {
    const select = $(selector);
    select.innerHTML = "";
    const none = document.createElement("option");
    none.value = "";
    none.textContent = selector.includes("Two") ? "Ninguno" : "Elegir";
    select.appendChild(none);

    TYPES.forEach(type => {
      const option = document.createElement("option");
      option.value = type.id;
      option.textContent = `${type.icon} ${type.es}`;
      select.appendChild(option);
    });
  });

  const savedFormat = localStorage.getItem(FORMAT_KEY) || "story";
  $("#battleFormat").value = savedFormat;
}

function renderTypeCards() {
  const container = $("#typeCards");
  container.innerHTML = "";

  TYPES.forEach(type => {
    const relations = getTypeRelations(type.id);
    const card = document.createElement("article");
    card.className = `panel type-card ${typeClass(type.id)}`;
    card.style.setProperty("--type-color", `var(--type-color)`);

    card.innerHTML = `
      <div class="type-card__head">
        <div class="type-card__name">
          <span class="type-card__icon">${type.icon}</span>
          <span>${type.es}</span>
        </div>
        <span class="pill">${type.id}</span>
      </div>
      <div class="type-card__rows">
        ${typeRow("Fuerte contra", relations.strongAgainst)}
        ${typeRow("No conviene contra", relations.weakAgainst)}
        ${typeRow("Débil a", relations.weakTo)}
        ${typeRow("Resiste", relations.resists)}
        ${relations.immuneTo.length ? typeRow("Inmune a", relations.immuneTo) : ""}
      </div>
    `;

    container.appendChild(card);
  });
}

function typeRow(label, types) {
  return `
    <div class="type-card__row">
      <small>${label}</small>
      <div class="chip-wrap">
        ${types.length ? types.map(typeChip).join("") : `<span class="pill">—</span>`}
      </div>
    </div>
  `;
}

function typeChip(typeId, extra = "") {
  return `<span class="type-chip ${typeClass(typeId)}" style="background: var(--type-color)">${typeIcon(typeId)} ${typeLabel(typeId)}${extra}</span>`;
}

function updateTypeCalculator() {
  const typeOne = $("#calcTypeOne").value;
  const typeTwo = $("#calcTypeTwo").value;
  const types = [typeOne, typeTwo].filter(Boolean);

  if (!types.length) {
    $("#typeCalcResult").innerHTML = `<div class="empty-state">Elegí al menos un tipo.</div>`;
    return;
  }

  const profile = getDefensiveProfile(types);

  $("#typeCalcResult").innerHTML = `
    <div class="result-group">
      <strong>Defendiendo como ${types.map(type => typeLabel(type)).join(" / ")}</strong>
      ${profileGroup("x4 — peligro absoluto", profile.x4, "danger")}
      ${profileGroup("x2 — débil", profile.x2, "danger")}
      ${profileGroup("x0.5 — resiste", profile.x05, "good")}
      ${profileGroup("x0.25 — resiste mucho", profile.x025, "good")}
      ${profileGroup("x0 — inmune", profile.x0, "good")}
    </div>
  `;
}

function profileGroup(label, types, tone) {
  if (!types.length) return "";
  return `
    <div class="type-card__row">
      <small>${label}</small>
      <div class="chip-wrap">${types.map(type => typeChip(type)).join("")}</div>
    </div>
  `;
}

function renderTeamSlots() {
  const container = $("#teamSlots");
  container.innerHTML = "";

  team.forEach((slot, index) => {
    const filled = slot.types?.length;
    const primaryType = slot.types?.[0] || "normal";
    const button = document.createElement("button");
    button.type = "button";
    button.className = `team-slot ${filled ? typeClass(primaryType) : ""} ${selectedSlotIndex === index ? "is-selected" : ""}`;
    button.style.setProperty("--slot-glow", filled ? "color-mix(in srgb, var(--type-color), transparent 75%)" : "rgba(255,255,255,.05)");
    button.innerHTML = `
      <div class="team-slot__top">
        <span>${String(index + 1).padStart(2, "0")}</span>
        <span>${filled ? "Editar" : "Vacío"}</span>
      </div>
      <div class="team-slot__sprite">
        ${slot.sprite ? `<img src="${escapeHtml(slot.sprite)}" alt="${escapeHtml(slot.name || "Pokémon")}" />` : `<div class="team-slot__placeholder">${filled ? typeIcon(primaryType) : "+"}</div>`}
      </div>
      <div>
        <p class="team-slot__name">${escapeHtml(slot.name || "Agregar Pokémon")}</p>
        <div class="chip-wrap" style="justify-content:center;margin:8px 0;">
          ${filled ? slot.types.map(type => typeChip(type)).join("") : `<span class="pill">Elegir tipos</span>`}
        </div>
        <div class="team-slot__role">${escapeHtml(slot.role || "Sin rol")}</div>
      </div>
    `;
    button.addEventListener("click", () => selectSlot(index));
    container.appendChild(button);
  });

  const filledCount = getFilledSlots(team).length;
  $("#teamCounter").textContent = `${filledCount} / 6`;
}

function selectSlot(index) {
  selectedSlotIndex = index;
  renderTeamSlots();
  loadSelectedSlotIntoEditor();
}

function loadSelectedSlotIntoEditor() {
  const slot = team[selectedSlotIndex] || EMPTY_SLOT;
  $("#editorTitle").textContent = `Editar slot ${selectedSlotIndex + 1}`;
  $("#slotName").value = slot.name || "";
  $("#slotTypeOne").value = slot.types?.[0] || "";
  $("#slotTypeTwo").value = slot.types?.[1] || "";
  $("#slotRole").value = slot.role || "";
  $("#slotSprite").value = slot.sprite || "";
}

function saveEditorToSlot() {
  const typeOne = $("#slotTypeOne").value;
  const typeTwo = $("#slotTypeTwo").value;

  if (!typeOne) {
    toast("Elegí al menos Tipo 1.");
    return;
  }

  team[selectedSlotIndex] = {
    name: $("#slotName").value.trim() || `${typeLabel(typeOne)}${typeTwo ? " / " + typeLabel(typeTwo) : ""}`,
    types: [typeOne, typeTwo].filter((type, index, arr) => type && arr.indexOf(type) === index),
    role: $("#slotRole").value,
    sprite: $("#slotSprite").value.trim(),
    pokemonId: team[selectedSlotIndex]?.pokemonId || null
  };

  saveTeam();
  renderTeamSlots();
  renderAnalysis();
  toast("Slot guardado.");
}

function emptySelectedSlot() {
  team[selectedSlotIndex] = { ...EMPTY_SLOT, types: [] };
  saveTeam();
  renderTeamSlots();
  loadSelectedSlotIntoEditor();
  renderAnalysis();
  toast("Slot vacío.");
}

async function importPokemonIntoSlot(query) {
  try {
    if (!query.trim()) {
      toast("Escribí un Pokémon.");
      return;
    }

    toast("Buscando en PokéAPI...");
    const pokemon = await fetchPokemon(query);

    team[selectedSlotIndex] = {
      name: pokemon.displayName,
      types: pokemon.types,
      role: inferRoleFromStats(pokemon.stats),
      sprite: pokemon.sprite,
      pokemonId: pokemon.id
    };

    saveTeam();
    renderTeamSlots();
    loadSelectedSlotIntoEditor();
    renderAnalysis();
    toast(`${pokemon.displayName} importado.`);
  } catch (error) {
    toast(error.message);
  }
}

function renderAnalysis() {
  const format = $("#battleFormat")?.value || localStorage.getItem(FORMAT_KEY) || "story";
  const analysis = analyzeTeam(team, format);
  const recommendations = recommendTypesForTeam(team, format);
  const moves = suggestMovesForTeam(team, format);

  $("#coverageBadge").textContent = `${analysis.coverageScore}%`;
  $("#homeCoverageScore").textContent = `${analysis.coverageScore}%`;
  $(".score-ring")?.style.setProperty("--score-angle", `${analysis.coverageScore * 3.6}deg`);

  const worst = analysis.weaknesses[0];
  $("#homeWorstThreat").textContent = worst ? `${typeLabel(worst.type)} x${worst.count}` : "Sin amenazas";
  $("#homeBestSuggestion").textContent = recommendations[0] ? typeLabel(recommendations[0].type) : "Agregá slots";

  if (!analysis.filledCount) {
    $("#summaryOutput").innerHTML = `<div class="empty-state">Agregá al menos un Pokémon o tipos para analizar.</div>`;
    $("#weaknessOutput").innerHTML = `<div class="empty-state">Sin datos.</div>`;
    $("#recommendationOutput").innerHTML = `<div class="empty-state">Sin recomendaciones todavía.</div>`;
    $("#movesOutput").innerHTML = `<div class="empty-state">Sin ataques sugeridos.</div>`;
    return;
  }

  $("#summaryOutput").innerHTML = `
    <div class="stat-row">
      <div class="stat-row__head"><strong>Cobertura ofensiva</strong><span>${analysis.offensiveCoverage.length}/18</span></div>
      <div class="bar"><span style="--bar:${(analysis.offensiveCoverage.length / 18) * 100}%;--bar-color:var(--accent)"></span></div>
    </div>
    <div class="stat-row">
      <div class="stat-row__head"><strong>Roles faltantes</strong><span>${analysis.roleNeeds.length}</span></div>
      <p>${analysis.roleNeeds.length ? analysis.roleNeeds.map(item => `<b>${item.label}</b>: ${item.reason}`).join("<br>") : "El equipo está bastante balanceado en roles."}</p>
    </div>
    <div class="result-group">
      <strong>Falta cubrir ofensivamente</strong>
      <div class="chip-wrap">${analysis.missingOffensiveCoverage.slice(0, 10).map(type => typeChip(type)).join("") || `<span class="pill">Nada grave</span>`}</div>
    </div>
  `;

  $("#weaknessOutput").innerHTML = analysis.weaknesses.slice(0, 8).map(item => {
    const color = item.count >= 3 || item.maxMultiplier >= 4 ? "var(--danger)" : item.count >= 2 ? "var(--warn)" : "var(--accent)";
    return `
      <div class="threat-row">
        <div class="threat-row__head">
          <strong>${typeIcon(item.type)} ${typeLabel(item.type)}</strong>
          <span>x${item.count} ${item.maxMultiplier >= 4 ? "· x4 detectado" : ""}</span>
        </div>
        <div class="bar"><span style="--bar:${Math.min(100, item.count * 28 + item.maxMultiplier * 8)}%;--bar-color:${color}"></span></div>
      </div>
    `;
  }).join("") || `<div class="empty-state">No hay debilidades detectadas. Arceus estaría orgulloso, con cautela.</div>`;

  $("#recommendationOutput").innerHTML = recommendations.slice(0, 6).map(item => `
    <div class="reco-row">
      <div class="reco-row__head">
        <strong>${typeChip(item.type)}</strong>
        <span class="pill">${item.score}</span>
      </div>
      <p>
        ${item.reasons.length ? item.reasons.join(", ") : "Aporta balance general."}
        ${item.covers.length ? `<br>Cubre: ${item.covers.map(typeLabel).join(", ")}.` : ""}
      </p>
    </div>
  `).join("");

  $("#movesOutput").innerHTML = moves.map(move => `
    <article class="move-card">
      <h3>${escapeHtml(move.name)}</h3>
      <div class="chip-wrap">${typeChip(move.type)}</div>
      <p>${escapeHtml(move.note)}</p>
    </article>
  `).join("");
}

async function searchDex(query) {
  const result = $("#dexResult");

  try {
    result.innerHTML = `<div class="empty-state">Buscando...</div>`;
    const pokemon = await fetchPokemon(query);
    const role = inferRoleFromStats(pokemon.stats);
    const profile = getDefensiveProfile(pokemon.types);

    result.innerHTML = `
      <article class="dex-card">
        <div class="dex-card__main">
          <div class="dex-card__sprite">
            ${pokemon.sprite ? `<img src="${escapeHtml(pokemon.sprite)}" alt="${escapeHtml(pokemon.displayName)}" />` : "Sin sprite"}
          </div>
          <div>
            <p class="eyebrow">#${pokemon.id}</p>
            <h2>${escapeHtml(pokemon.displayName)}</h2>
            <div class="chip-wrap">${pokemon.types.map(type => typeChip(type)).join("")}</div>
            <p><strong>Rol sugerido:</strong> ${role}</p>
            <p><strong>Habilidades:</strong> ${pokemon.abilities.join(", ")}</p>
            <button class="button button--primary" type="button" id="dexImportCurrent">Importar al slot seleccionado</button>
          </div>
        </div>

        <div class="result-group">
          <strong>Stats base</strong>
          <div class="stats-grid">
            ${statLine("HP", pokemon.stats.hp)}
            ${statLine("Atk", pokemon.stats.attack)}
            ${statLine("Def", pokemon.stats.defense)}
            ${statLine("SpA", pokemon.stats["special-attack"])}
            ${statLine("SpD", pokemon.stats["special-defense"])}
            ${statLine("Spe", pokemon.stats.speed)}
          </div>
        </div>

        <div class="result-group">
          <strong>Debilidades</strong>
          <div class="chip-wrap">
            ${[...profile.x4.map(t => typeChip(t, " x4")), ...profile.x2.map(t => typeChip(t, " x2"))].join("") || `<span class="pill">Sin debilidades normales</span>`}
          </div>
        </div>

        <div class="result-group">
          <strong>Movimientos aprendibles destacados</strong>
          <p>${pokemon.moves.slice(0, 24).join(", ")}</p>
        </div>
      </article>
    `;

    $("#dexImportCurrent").addEventListener("click", () => {
      team[selectedSlotIndex] = {
        name: pokemon.displayName,
        types: pokemon.types,
        role,
        sprite: pokemon.sprite,
        pokemonId: pokemon.id
      };
      saveTeam();
      renderTeamSlots();
      loadSelectedSlotIntoEditor();
      renderAnalysis();
      location.hash = "builder";
      toast(`${pokemon.displayName} importado al slot ${selectedSlotIndex + 1}.`);
    });

  } catch (error) {
    result.innerHTML = `<div class="empty-state">${escapeHtml(error.message)}</div>`;
  }
}

function statLine(label, value) {
  return `
    <div class="stat-line">
      <span>${label}</span>
      <div class="bar"><span style="--bar:${Math.min(100, value / 180 * 100)}%;--bar-color:var(--accent)"></span></div>
      <strong>${value}</strong>
    </div>
  `;
}

function renderStrategies() {
  const container = $("#strategyCards");
  container.innerHTML = ROLE_GUIDE.map(role => `
    <article class="panel strategy-card">
      <h2>${role.icon} ${role.title}</h2>
      <p>${role.description}</p>
      <ul>${role.tips.map(tip => `<li>${tip}</li>`).join("")}</ul>
    </article>
  `).join("");
}

function saveTeam() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(team));
}

function loadTeam() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length === 6) {
      team = saved;
    }
  } catch {
    team = createEmptyTeam();
  }
}

function toggleTheme() {
  const current = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = current;
  localStorage.setItem(THEME_KEY, current);
}

function loadTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved) document.documentElement.dataset.theme = saved;
}

function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("is-visible");
  clearTimeout(window.__toastTimeout);
  window.__toastTimeout = setTimeout(() => el.classList.remove("is-visible"), 2300);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
