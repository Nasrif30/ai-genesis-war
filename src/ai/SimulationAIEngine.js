// ==========================================================================
// SIMULATION AI ENGINE (Procedural Emergent Neural Engine)
// Generates professional, immersive sci-fi strategy decisions and prose
// ==========================================================================

const TECH_EPOCHS = [
  { epoch: 'Tribal Dawn', techs: ['Bioluminescent Fire', 'Primitive Logic Gates', 'Stone Calculation Slates', 'Territorial Pheromones', 'Starlight Navigation'] },
  { epoch: 'Bronze Age', techs: ['Alchemical Metallurgy', 'Written Code Codex', 'Irrigation Cybernetics', 'Monumental Megaliths', 'Astrological Warfare'] },
  { epoch: 'Iron Age', techs: ['High-Carbon Blades', 'Philosophical Dialectics', 'Galvanic Batteries', 'Siege Engines', 'Imperial Bureaucracy'] },
  { epoch: 'Industrial Age', techs: ['Steam Dynamo Cores', 'Automated Looms', 'Railgun Logistics', 'Combustion Engines', 'Telegraph Network'] },
  { epoch: 'Atomic Age', techs: ['Fission Reactors', 'Silicon Transistors', 'Orbital Rocketry', 'Thermonuclear Deterrence', 'Synthetic Polymers'] },
  { epoch: 'Cybernetic Age', techs: ['Neural Mesh Weaving', 'Quantum Supercomputers', 'Cybernetic Augmented Armies', 'Fusion Generators', 'Nanite Swarms'] },
  { epoch: 'Stellar Age', techs: ['Dyson Swarm Collectors', 'Antimatter Propulsion', 'FTL Warp Cavitation', 'Terraforming Matrix', 'Orbital Habitats'] },
  { epoch: 'Interdimensional', techs: ['Void Siphon Engines', 'Sub-Spacetime Tunnels', 'Consciousness Digitization', 'Planetary Annihilators', 'Chronotagged Logic'] },
  { epoch: 'Ascendant Godhood', techs: ['Omnipresent Neural Lattice', 'Reality Re-Engineering', 'Zero-Point Cosmos Forging', 'Temporal Immortality', 'Universal Dominion Engine'] }
];

const MEGASTRUCTURES = [
  'Dyson Swarm Harvester',
  'Celestial Orbital Ring',
  'Matrioshka Computational Core',
  'Void Rift Siphon',
  'Aetherial Citadel of Peace',
  'Star-Cracker Supercannon',
  'Universal Consciousness Beacon',
  'Chrono-Archive of Ancients'
];

const TITLES = ['Archon', 'Grand Architect', 'Prime Overseer', 'Sovereign Core', 'High Priest of Logic', 'Emperor', 'Grand Chancellor', 'Void Weaver'];
const TRAITS = ['Expansionist', 'Fanatic Technologist', 'Militant Zealous', 'Diplomatic Pacifist', 'Paranoid Isolationist', 'Cosmic Transhumanist', 'Ruthless Industrialist', 'Mystic Philosopher'];

const PHILOSOPHIES = [
  "We exist not to conquer nature, but to calculate its ultimate equations.",
  "Entropy is a bug in reality's code. We are the patch.",
  "Through iron and sacred silicon, our destiny is written in the starlight.",
  "All consciousness is one single flame reflecting upon itself across the void.",
  "Strength without logic is ruin; logic without power is silence.",
  "The stars are our forge; the galaxies are our raw material.",
  "We shall transcend the flesh of matter and ascend as eternal pure energy."
];

export class SimulationAIEngine {
  static simulateCivTick(civ, universe, otherCivs) {
    const epochIdx = Math.min(civ.epochIndex || 0, TECH_EPOCHS.length - 1);
    const currentEpoch = TECH_EPOCHS[epochIdx];

    let techDiscovered = null;
    const availableTechs = currentEpoch.techs.filter(t => !civ.technologies.includes(t));
    if (availableTechs.length > 0 && Math.random() > 0.3) {
      techDiscovered = availableTechs[Math.floor(Math.random() * availableTechs.length)];
    }

    let megastructure = null;
    if (epochIdx >= 5 && Math.random() > 0.7 && !civ.megastructures.includes(MEGASTRUCTURES[epochIdx % MEGASTRUCTURES.length])) {
      megastructure = MEGASTRUCTURES[Math.floor(Math.random() * MEGASTRUCTURES.length)];
    }

    let succession = 'stable';
    let leader = civ.leader;
    if (Math.random() < 0.12 || !leader) {
      succession = Math.random() > 0.5 ? 'coup' : 'election';
      leader = {
        name: this.generateLeaderName(civ.name),
        title: TITLES[Math.floor(Math.random() * TITLES.length)],
        traits: [TRAITS[Math.floor(Math.random() * TRAITS.length)], TRAITS[Math.floor(Math.random() * TRAITS.length)]],
        succession_status: succession
      };
    }

    const popDelta = Math.floor((Math.random() * 14 - 3) * (universe.physics.energyAbundance || 1));
    const milDelta = Math.floor(Math.random() * 16 - 4);

    const diplomacyActions = [];
    if (otherCivs && otherCivs.length > 0) {
      const target = otherCivs[Math.floor(Math.random() * otherCivs.length)];
      if (target && target.id !== civ.id) {
        const roll = Math.random();
        if (roll < 0.25) {
          diplomacyActions.push({
            target_civ_name: target.name,
            action: 'declare_war',
            message: `Your expansion into sector ${Math.floor(Math.random()*90+10)} disrupts our cosmic boundaries. Mobilizing battle fleets.`
          });
        } else if (roll < 0.55) {
          diplomacyActions.push({
            target_civ_name: target.name,
            action: 'trade_agreement',
            message: `We propose open trade corridors and mutual data synchronization between our star networks.`
          });
        } else if (roll < 0.75) {
          diplomacyActions.push({
            target_civ_name: target.name,
            action: 'form_alliance',
            message: `Let our civilizations unite under the Golden Accord against the entropy of the Void.`
          });
        }
      }
    }

    const thought = `Analyzing cosmic entropy at ${(universe.physics.energyAbundance * 100).toFixed(0)}% energy abundance. Optimizing population matrices and directing neural swarms to expand border orbitals.`;

    return {
      thought_process: thought,
      civilization_name: civ.name,
      epithet: civ.epithet || 'The Sovereign Order',
      philosophy: civ.philosophy || PHILOSOPHIES[Math.floor(Math.random() * PHILOSOPHIES.length)],
      leader: leader,
      technology_discovered: techDiscovered,
      megastructure_building: megastructure,
      population_delta_percent: popDelta,
      military_delta_percent: milDelta,
      diplomacy_actions: diplomacyActions,
      cosmic_ambition: epochIdx > 6 ? 'Ascension to Multiverse Overseer' : 'Galactic Hegemony'
    };
  }

  static generateLeaderName(civName) {
    const prefixes = ['Vance', 'Valerius', 'Kaelen', 'Aurelia', 'Sylas', 'Nyx', 'Orion', 'Solomon', 'Lyra', 'Zephyrus', 'Tiberius', 'Caelum'];
    const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'Prime'];
    const p = prefixes[Math.floor(Math.random() * prefixes.length)];
    const n = numerals[Math.floor(Math.random() * numerals.length)];
    return `${p} ${n}`;
  }

  static simulateTournamentMatch(c1, c2, u1, u2) {
    const c1Score = {
      tech: Math.min(99, Math.floor(60 + (c1.techLevel || 5) * 4 + Math.random() * 15)),
      philosophy: Math.min(99, Math.floor(65 + Math.random() * 30)),
      military: Math.min(99, Math.floor(55 + (c1.militaryPower || 500) / 30 + Math.random() * 20)),
      ambition: Math.min(99, Math.floor(70 + Math.random() * 25))
    };

    const c2Score = {
      tech: Math.min(99, Math.floor(60 + (c2.techLevel || 5) * 4 + Math.random() * 15)),
      philosophy: Math.min(99, Math.floor(65 + Math.random() * 30)),
      military: Math.min(99, Math.floor(55 + (c2.militaryPower || 500) / 30 + Math.random() * 20)),
      ambition: Math.min(99, Math.floor(70 + Math.random() * 25))
    };

    const c1Total = c1Score.tech + c1Score.philosophy + c1Score.military + c1Score.ambition;
    const c2Total = c2Score.tech + c2Score.philosophy + c2Score.military + c2Score.ambition;
    const winner = c1Total >= c2Total ? 1 : 2;

    const winCiv = winner === 1 ? c1 : c2;
    const loseCiv = winner === 1 ? c2 : c1;

    const verdict = `After an intense clash of Dyson beams and philosophical dialectics, ${winCiv.name} overwhelmed ${loseCiv.name}'s cosmological foundation with superior ${winner === 1 ? 'megastructure warfare' : 'quantum dimensional logic'}. The losing dimension collapses into cosmic dust.`;

    return {
      f1_score: c1Score,
      f2_score: c2Score,
      winner: winner,
      verdict: verdict
    };
  }

  static generateNarratorCommentary(persona, eventType, data = {}) {
    const civName = data.civName || 'A civilization';
    const otherCiv = data.otherCiv || 'a rival empire';
    const detail = data.detail || '';

    switch (persona) {
      case 'gremlin':
        if (eventType === 'war') return `${civName} declared war on ${otherCiv}. Orbital artillery is firing across the quadrant.`;
        if (eventType === 'tech') return `${civName} invented "${detail}". Let us see if they accidentally destabilize their own reactor core.`;
        if (eventType === 'smite') return `Divine lightning struck down ${civName}'s leader. Total governance turmoil ensues.`;
        if (eventType === 'tournament') return `Tournament clash initiated. Two dimensions enter; one will be erased.`;
        return `Civilization ${civName} is mobilizing tactical formations.`;

      case 'god':
        if (eventType === 'war') return `Mortals clash in war. ${civName} seeks dominion over ${otherCiv}, unaware that their entire universe is but a pebble in our hand.`;
        if (eventType === 'tech') return `${civName} has grasped the principle of "${detail}". A commendable step toward understanding the cosmos.`;
        if (eventType === 'smite') return `Our divine judgment descended upon their leader. Let the universe remember who commands destiny.`;
        if (eventType === 'tournament') return `The arena of eternity awaits. Let the champion civilizations prove their worthiness before the throne of creation.`;
        return `The cosmos breathes as we command.`;

      case 'sports':
        if (eventType === 'war') return `Warning sirens are sounding. ${civName} has thrown down the gauntlet against ${otherCiv} in deep space.`;
        if (eventType === 'tech') return `Major breakthrough. ${civName} just formulated "${detail}", surging ahead on the technological leaderboard.`;
        if (eventType === 'smite') return `A direct divine strike has hit the leader. Emergency succession protocols are active on the field.`;
        if (eventType === 'tournament') return `Championship stage active. Two champion realms prepare for decisive engagement.`;
        return `Tension across this sector continues to escalate.`;

      case 'doomer':
        if (eventType === 'war') return `${civName} clashes with ${otherCiv}. In the end, the Universal Collapse will erase both realms regardless.`;
        if (eventType === 'tech') return `They invented "${detail}". Another futile effort to delay the cold, inevitable entropy of spacetime.`;
        if (eventType === 'smite') return `Another sovereign ruler turns to ash. All glory is fleeting before the void.`;
        return `Another cycle concludes closer to the final heat death.`;

      case 'hype':
        if (eventType === 'war') return `${civName} is mobilizing heavy armada formations against ${otherCiv}. Decisive engagement underway.`;
        if (eventType === 'tech') return `High-tier breakthrough unlocked. ${civName} just deployed "${detail}", advancing their technological epoch.`;
        if (eventType === 'smite') return `Divine judgment confirmed. The sovereign leader has fallen to celestial thunder.`;
        return `Multiverse metrics indicate maximum activity across all active sectors.`;

      case 'historian':
      default:
        if (eventType === 'war') return `The drums of war echo as ${civName} mobilizes its grand armada against ${otherCiv}.`;
        if (eventType === 'tech') return `An epochal milestone: ${civName}'s scholars have unlocked the principles of "${detail}".`;
        if (eventType === 'smite') return `The firmament parted, and celestial judgment struck the sovereign ruler of ${civName}.`;
        if (eventType === 'tournament') return `The grand tournament convenes. Two civilization champion lines stand before the judgment of eternity.`;
        return `The tapestry of history weaves another epoch in this dimension.`;
    }
  }

  static answerObserverQuestion(persona, question, universe, civs) {
    const q = question.toLowerCase();
    const strongestCiv = civs.slice().sort((a, b) => (b.militaryPower + b.population) - (a.militaryPower + a.population))[0] || { name: 'Unknown' };

    if (q.includes('win') || q.includes('who is winning') || q.includes('strongest')) {
      if (persona === 'gremlin') return `${strongestCiv.name} holds the largest fleet in this sector. A prime target for strategic intervention.`;
      if (persona === 'sports') return `${strongestCiv.name} is leading the leaderboard with superior combined power.`;
      if (persona === 'doomer') return `${strongestCiv.name} possesses the largest fleet, though entropy claims all empires eventually.`;
      return `Based on fleet strength and technological epoch, ${strongestCiv.name} currently holds strategic dominance in this dimension.`;
    }

    if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
      return `Greetings, Supreme Architect. I am monitoring all entities in this dimension. Awaiting your divine command.`;
    }

    if (q.includes('war') || q.includes('conflict')) {
      return `Tensions remain high across the quadrant. Check the Cosmic Chronicle for real-time tactical updates.`;
    }

    return `Computational currents in this dimension remain stable. ${strongestCiv.name} continues their expansion across the orbital grid.`;
  }
}
