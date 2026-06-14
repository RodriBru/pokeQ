function recommendTypesForTeam(team, format = "story") {
  const analysis = analyzeTeam(team, format);
  const filledTypes = new Set(getFilledSlots(team).flatMap(slot => slot.types));
  const topThreats = analysis.weaknesses.slice(0, 6);

  const recommendations = TYPES.map(candidate => {
    const candidateProfile = getDefensiveProfile([candidate.id]);
    const candidateOffense = getOffensiveCoverage([candidate.id]);

    let score = 0;
    const reasons = [];

    topThreats.forEach(threat => {
      const incoming = getDefensiveMultiplier(threat.type, [candidate.id]);

      if (incoming === 0) {
        score += 12 + threat.count * 2;
        reasons.push(`inmune a ${typeLabel(threat.type)}`);
      } else if (incoming < 1) {
        score += 7 + threat.count * 2;
        reasons.push(`resiste ${typeLabel(threat.type)}`);
      } else if (incoming > 1) {
        score -= 8 + threat.count * 2;
      }
    });

    candidateOffense.forEach(type => {
      if (analysis.missingOffensiveCoverage.includes(type)) {
        score += 3;
      }
    });

    if (!filledTypes.has(candidate.id)) {
      score += 2;
    }

    if (format === "singles" && ["steel", "ground", "water", "fairy", "dark", "ghost"].includes(candidate.id)) score += 2;
    if (format === "vgc" && ["steel", "fairy", "water", "grass", "fire", "dark"].includes(candidate.id)) score += 2;
    if (format === "raids" && ["steel", "water", "fairy", "fighting", "electric"].includes(candidate.id)) score += 2;

    const defensiveWeaknesses = [...candidateProfile.x2, ...candidateProfile.x4];
    score -= defensiveWeaknesses.length * 0.65;

    return {
      type: candidate.id,
      score: Math.round(score * 10) / 10,
      reasons: [...new Set(reasons)].slice(0, 3),
      covers: candidateOffense.filter(type => analysis.missingOffensiveCoverage.includes(type)).slice(0, 4),
      weaknesses: defensiveWeaknesses
    };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);

  return recommendations;
}

function suggestMovesForTeam(team, format = "story") {
  const filled = getFilledSlots(team);
  const types = [...new Set(filled.flatMap(slot => slot.types))];
  const moves = [];

  types.forEach(type => {
    (MOVE_RECOMMENDATIONS[type] || []).forEach(move => moves.push(move));
  });

  MOVE_RECOMMENDATIONS.general.forEach(move => moves.push(move));

  if (format === "vgc") {
    moves.unshift(
      { name: "Protect", type: "normal", note: "Casi obligatorio en dobles para manejar turnos." },
      { name: "Tailwind", type: "flying", note: "Speed control brutal para VGC." },
      { name: "Fake Out", type: "normal", note: "Compra turnos y corta amenazas." }
    );
  }

  if (format === "raids") {
    moves.unshift(
      { name: "Drain Punch", type: "fighting", note: "Daño + sustain, muy útil en raids." },
      { name: "Nasty Plot / Swords Dance", type: "normal", note: "Setup para romper escudos." },
      { name: "Acid Spray", type: "poison", note: "Baja Defensa Especial de forma consistente." }
    );
  }

  const seen = new Set();
  return moves.filter(move => {
    const key = move.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 10);
}
