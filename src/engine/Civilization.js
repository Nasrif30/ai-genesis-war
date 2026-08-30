// ==========================================================================
// CIVILIZATION AGENT (Stateful Evolving AI Entity)
// ==========================================================================

const EPOCHS = [
  'Tribal Dawn',
  'Bronze Age',
  'Iron Age',
  'Industrial Age',
  'Atomic Age',
  'Cybernetic Age',
  'Stellar Age',
  'Interdimensional',
  'Ascendant Godhood'
];

export class Civilization {
  constructor(options = {}) {
    this.id = options.id || `civ_${Math.random().toString(36).substring(2, 9)}`;
    this.name = options.name || 'Nova Primarch';
    this.epithet = options.epithet || 'The Star Seekers';
    this.epochIndex = options.epochIndex || 0;
    this.epoch = EPOCHS[this.epochIndex];
    
    // Core Attributes
    this.population = options.population || 10000; // in individuals / consciousness nodes
    this.militaryPower = options.militaryPower || 100; // in Gigawatts / fleet strength
    this.techLevel = options.techLevel || 1;
    this.technologies = options.technologies || ['Primitive Fire', 'Stone Calculation'];
    this.megastructures = options.megastructures || [];
    this.scriptures = options.scriptures || [];

    // Philosophy & Cultural Alignment
    this.philosophy = options.philosophy || 'In the darkness of the cosmos, logic is our only sanctuary.';
    this.color = options.color || '#00f0ff'; // Neon glow color
    this.sigilSvg = options.sigilSvg || this.generateProceduralSigil();

    // Map Position in Universe (2D Orbit Coordinate)
    this.x = options.x !== undefined ? options.x : (Math.random() - 0.5) * 600;
    this.y = options.y !== undefined ? options.y : (Math.random() - 0.5) * 600;
    this.orbitRadius = Math.sqrt(this.x * this.x + this.y * this.y);
    this.orbitAngle = Math.atan2(this.y, this.x);
    this.orbitSpeed = (Math.random() * 0.003 + 0.001) * (Math.random() > 0.5 ? 1 : -1);

    // Leadership & Dynasties
    this.leader = options.leader || {
      name: 'Archon Vance I',
      title: 'Supreme Architect',
      traits: ['Visionary', 'Expansionist'],
      succession_status: 'stable'
    };
    this.factions = options.factions || [
      { name: 'Techno-Cult of Logic', influence: 60, status: 'ruling' },
      { name: 'Aetherial Traditionalists', influence: 40, status: 'opposition' }
    ];

    // Diplomacy Matrix: { [civId]: 'neutral' | 'war' | 'peace' | 'alliance' | 'vassal' }
    this.relations = options.relations || {};

    // AI Decision Logs & Token Metrics
    this.decisionHistory = [];
    this.latestDecision = null;
    this.latestContext = null;
    this.tokensBurnedTotal = 0;
    this.currentModelName = 'Simulated Neural Engine';
    this.isFirstTick = true;
    this.pendingProphecies = [];
  }

  // Update orbital position
  updatePhysics() {
    this.orbitAngle += this.orbitSpeed;
    this.x = Math.cos(this.orbitAngle) * this.orbitRadius;
    this.y = Math.sin(this.orbitAngle) * this.orbitRadius;
  }

  // Apply structured AI response from tick
  applyTickResponse(decision, tokensBurned = 150, modelUsed = 'Gemini Flash') {
    this.isFirstTick = false;
    this.tokensBurnedTotal += tokensBurned;
    this.currentModelName = modelUsed;
    this.latestDecision = decision;

    if (decision.civilization_name) this.name = decision.civilization_name;
    if (decision.epithet) this.epithet = decision.epithet;
    if (decision.philosophy) this.philosophy = decision.philosophy;

    // Apply Leader changes
    if (decision.leader) {
      this.leader = decision.leader;
    }

    // Technology discovery & Epoch advancement
    if (decision.technology_discovered && !this.technologies.includes(decision.technology_discovered)) {
      this.technologies.push(decision.technology_discovered);
      this.techLevel++;

      // Advance epoch if enough technologies researched
      if (this.technologies.length % 3 === 0 && this.epochIndex < EPOCHS.length - 1) {
        this.epochIndex++;
        this.epoch = EPOCHS[this.epochIndex];
      }
    }

    // Megastructure construction
    if (decision.megastructure_building && !this.megastructures.includes(decision.megastructure_building)) {
      this.megastructures.push(decision.megastructure_building);
      this.militaryPower = Math.floor(this.militaryPower * 1.3);
    }

    // Population & Military Deltas
    const popChange = decision.population_delta_percent || 5;
    this.population = Math.max(100, Math.floor(this.population * (1 + popChange / 100)));

    const milChange = decision.military_delta_percent || 5;
    this.militaryPower = Math.max(50, Math.floor(this.militaryPower * (1 + milChange / 100)));

    // Clear consumed divine prophecies
    this.pendingProphecies = [];

    // Store in history
    this.decisionHistory.unshift({
      timestamp: new Date().toLocaleTimeString(),
      epoch: this.epoch,
      leader: this.leader.name,
      thought: decision.thought_process,
      tech: decision.technology_discovered,
      megastructure: decision.megastructure_building,
      modelUsed,
      tokensBurned
    });

    if (this.decisionHistory.length > 20) {
      this.decisionHistory.pop();
    }
  }

  // Receive a direct player prophecy
  receiveProphecy(prophecyText) {
    this.pendingProphecies.push(prophecyText);
  }

  // Generate procedural SVG sigil / emblem
  generateProceduralSigil() {
    const symbols = [
      `<polygon points="28,4 52,48 4,48" fill="none" stroke="${this.color}" stroke-width="3"/>`,
      `<circle cx="28" cy="28" r="22" fill="none" stroke="${this.color}" stroke-width="3"/><circle cx="28" cy="28" r="10" fill="${this.color}" opacity="0.4"/>`,
      `<rect x="10" y="10" width="36" height="36" transform="rotate(45 28 28)" fill="none" stroke="${this.color}" stroke-width="3"/>`,
      `<path d="M28 4 L48 28 L28 52 L8 28 Z" fill="none" stroke="${this.color}" stroke-width="3"/><circle cx="28" cy="28" r="6" fill="${this.color}"/>`
    ];
    const picked = symbols[Math.floor(Math.random() * symbols.length)];
    return `<svg viewBox="0 0 56 56" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="sigil-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" result="blur"/>
          <feComposite in="SourceGraphic" in2="blur" operator="over"/>
        </filter>
      </defs>
      <g filter="url(#sigil-glow)">
        ${picked}
      </g>
    </svg>`;
  }
}
