const EMPTY_SLOT = {
  name: "",
  types: [],
  role: "",
  sprite: "",
  pokemonId: null
};

function createEmptyTeam() {
  return Array.from({ length: 6 }, () => ({ ...EMPTY_SLOT, types: [] }));
}

function getFilledSlots(team) {
  return team.filter(slot => slot && slot.types && slot.types.length);
}

function analyzeTeam(team, format = "story") {
  const filled = getFilledSlots(team);

  const defensiveCounts = Object.fromEntries(TYPES.map(type => [
    type.id,
    { weak: 0, resist: 0, immune: 0, neutral: 0, multipliers: [] }
  ]));

  const offensiveTypes = new Set();
  const roles = new Map();

  filled.forEach(slot => {
    slot.types.forEach(type => offensiveTypes.add(type));
    if (slot.role) roles.set(slot.role, (roles.get(slot.role) || 0) + 1);

    TYPES.forEach(attacker => {
      const multiplier = getDefensiveMultiplier(attacker.id, slot.types);
      defensiveCounts[attacker.id].multipliers.push(multiplier);

      if (multiplier === 0) defensiveCounts[attacker.id].immune++;
      else if (multiplier > 1) defensiveCounts[attacker.id].weak++;
      else if (multiplier < 1) defensiveCounts[attacker.id].resist++;
      else defensiveCounts[attacker.id].neutral++;
    });
  });

  const weaknesses = Object.entries(defensiveCounts)
    .map(([type, info]) => ({
      type,
      count: info.weak,
      severity: info.weak * 2 - info.resist - info.immune * 2,
      maxMultiplier: Math.max(1, ...info.multipliers)
    }))
    .filter(item => item.count > 0)
    .sort((a, b) => b.severity - a.severity || b.count - a.count);

  const resistances = Object.entries(defensiveCounts)
    .map(([type, info]) => ({ type, count: info.resist, immune: info.immune }))
    .filter(item => item.count > 0 || item.immune > 0)
    .sort((a, b) => (b.immune + b.count) - (a.immune + a.count));

  const offensiveCoverage = getOffensiveCoverage([...offensiveTypes]);
  const missingOffensiveCoverage = TYPES
    .map(type => type.id)
    .filter(type => !offensiveCoverage.includes(type));

  const roleNeeds = getRoleNeeds([...roles.keys()], format);

  const coverageScore = Math.round(
    Math.min(100,
      (offensiveCoverage.length / TYPES.length) * 55 +
      Math.min(45, resistances.reduce((sum, item) => sum + item.count + item.immune * 1.5, 0) * 3)
    )
  );

  return {
    filledCount: filled.length,
    defensiveCounts,
    weaknesses,
    resistances,
    offensiveTypes: [...offensiveTypes],
    offensiveCoverage,
    missingOffensiveCoverage,
    roles: Object.fromEntries(roles),
    roleNeeds,
    coverageScore
  };
}

function getRoleNeeds(existingRoles, format) {
  const normalized = existingRoles.join(" ").toLowerCase();
  const needs = [];

  function lacks(words, label, reason) {
    const has = words.some(word => normalized.includes(word.toLowerCase()));
    if (!has) needs.push({ label, reason });
  }

  if (format === "singles") {
    lacks(["sweeper", "attacker"], "Atacante principal", "Necesitás una win condition clara.");
    lacks(["wall", "tank"], "Wall o Tank", "Alguien debe entrar seguro a golpes fuertes.");
    lacks(["hazard"], "Hazard Setter", "Stealth Rock/Spikes castigan cambios.");
    lacks(["pivot"], "Pivot", "Te ayuda a no regalar momentum.");
  } else if (format === "vgc") {
    lacks(["support"], "Support", "En dobles Protect, redirección y Fake Out ganan turnos.");
    lacks(["speed"], "Speed Control", "Tailwind, Trick Room o Icy Wind son claves.");
    lacks(["sweeper", "attacker"], "Presión ofensiva", "Necesitás amenazar KOs rápido.");
    lacks(["tank", "wall"], "Bulk", "Dobles castiga mucho los Pokémon de papel.");
  } else if (format === "raids") {
    lacks(["raid", "tank", "wall"], "Bulk/Sustain", "En raids no alcanza con pegar: hay que sobrevivir.");
    lacks(["support"], "Debuffer/Support", "Bajar stats o curar puede ganar raids.");
    lacks(["sweeper", "attacker"], "Daño consistente", "Necesitás daño confiable y con buen PP.");
  } else {
    lacks(["sweeper", "attacker"], "Atacante fuerte", "Para historia conviene tener daño claro.");
    lacks(["tank", "wall"], "Pokémon resistente", "Siempre salva partidas difíciles.");
    lacks(["support", "speed"], "Soporte o velocidad", "Ayuda contra líderes, raids y jefes.");
  }

  return needs.slice(0, 4);
}
