const TYPES = [
  { id: "normal", es: "Normal", icon: "●" },
  { id: "fire", es: "Fuego", icon: "🔥" },
  { id: "water", es: "Agua", icon: "💧" },
  { id: "electric", es: "Eléctrico", icon: "⚡" },
  { id: "grass", es: "Planta", icon: "🌿" },
  { id: "ice", es: "Hielo", icon: "❄️" },
  { id: "fighting", es: "Lucha", icon: "🥊" },
  { id: "poison", es: "Veneno", icon: "☠️" },
  { id: "ground", es: "Tierra", icon: "⛰️" },
  { id: "flying", es: "Volador", icon: "🪽" },
  { id: "psychic", es: "Psíquico", icon: "🔮" },
  { id: "bug", es: "Bicho", icon: "🐞" },
  { id: "rock", es: "Roca", icon: "🪨" },
  { id: "ghost", es: "Fantasma", icon: "👻" },
  { id: "dragon", es: "Dragón", icon: "🐉" },
  { id: "dark", es: "Siniestro", icon: "🌑" },
  { id: "steel", es: "Acero", icon: "⬡" },
  { id: "fairy", es: "Hada", icon: "✨" }
];

// Multiplicadores ofensivos: attacker -> defender.
const TYPE_CHART = {
  normal:   { rock: 0.5, ghost: 0, steel: 0.5 },
  fire:     { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water:    { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass:    { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice:      { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison:   { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground:   { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying:   { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic:  { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug:      { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock:     { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost:    { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon:   { dragon: 2, steel: 0.5, fairy: 0 },
  dark:     { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel:    { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy:    { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 }
};

const TYPE_BY_ID = Object.fromEntries(TYPES.map(type => [type.id, type]));

function typeLabel(typeId) {
  return TYPE_BY_ID[typeId]?.es ?? typeId;
}

function typeIcon(typeId) {
  return TYPE_BY_ID[typeId]?.icon ?? "•";
}

function typeClass(typeId) {
  return `type-${typeId}`;
}

function getAttackMultiplier(attackingType, defendingType) {
  return TYPE_CHART[attackingType]?.[defendingType] ?? 1;
}

function getDefensiveMultiplier(attackingType, defenderTypes) {
  return defenderTypes
    .filter(Boolean)
    .reduce((total, defenderType) => total * getAttackMultiplier(attackingType, defenderType), 1);
}

function getDefensiveProfile(defenderTypes) {
  const profile = { x4: [], x2: [], x1: [], x05: [], x025: [], x0: [] };

  TYPES.forEach(attacker => {
    const mult = getDefensiveMultiplier(attacker.id, defenderTypes);
    if (mult === 4) profile.x4.push(attacker.id);
    else if (mult === 2) profile.x2.push(attacker.id);
    else if (mult === 0.5) profile.x05.push(attacker.id);
    else if (mult === 0.25) profile.x025.push(attacker.id);
    else if (mult === 0) profile.x0.push(attacker.id);
    else profile.x1.push(attacker.id);
  });

  return profile;
}

function getOffensiveCoverage(attackingTypes) {
  const covered = new Set();

  attackingTypes.filter(Boolean).forEach(attacker => {
    TYPES.forEach(defender => {
      if (getAttackMultiplier(attacker, defender.id) > 1) {
        covered.add(defender.id);
      }
    });
  });

  return [...covered];
}

function getTypeRelations(typeId) {
  const strongAgainst = [];
  const weakAgainst = [];
  TYPES.forEach(defender => {
    const mult = getAttackMultiplier(typeId, defender.id);
    if (mult > 1) strongAgainst.push(defender.id);
    if (mult < 1) weakAgainst.push(defender.id);
  });

  const defensive = getDefensiveProfile([typeId]);

  return {
    strongAgainst,
    weakAgainst,
    weakTo: [...defensive.x2, ...defensive.x4],
    resists: [...defensive.x05, ...defensive.x025],
    immuneTo: defensive.x0
  };
}
