// ==========================================================================
// TRIBE CLASS (Primitive Nomadic Stage of Civilization)
// ==========================================================================

export const TRIBE_MILESTONES = [
  'Bioluminescent Fire',
  'Primitive Spoken Language',
  'Flint & Bone Weapons',
  'Terrace Agriculture',
  'Tribal Council Governance'
];

export const RITUAL_SYMBOLS = [
  'Flame of Origin',
  'Sky Fang',
  'Blood Wolf',
  'Cosmic Eye',
  'Ancestor Bone',
  'River Spiral',
  'Sacred Peak'
];

export class Tribe {
  constructor(options = {}) {
    this.id = options.id || `tribe-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    this.name = options.name || 'The Nameless Clan';
    this.epithet = options.epithet || 'Wanderers of the Ash';
    this.color = options.color || '#f59e0b';
    this.glowColor = options.glowColor || 'rgba(245, 158, 11, 0.4)';
    this.providerInfo = options.providerInfo || null;

    // Primal Stats
    this.population = options.population || 120;
    this.hungerLevel = options.hungerLevel || 40; // 0 to 100
    this.fearLevel = options.fearLevel || 60; // 0 to 100
    this.baseIntelligence = options.baseIntelligence || 70;

    // Evolutionary Milestones (Requires 5 to unify)
    this.discoveredMilestones = options.discoveredMilestones || [];

    // Feral Isolation System
    this.isolationTicks = 0;
    this.isFeral = false;

    // Territory & Nomadic Movement
    this.x = options.x || (Math.random() - 0.5) * 360;
    this.y = options.y || (Math.random() - 0.5) * 360;
    this.vx = (Math.random() - 0.5) * 1.5;
    this.vy = (Math.random() - 0.5) * 1.5;

    // Absorbed Tribes (Requires absorbing 3 to unify)
    this.absorbedTribes = [];
    this.unificationReady = false;

    // Culture
    this.ritualSymbol = options.ritualSymbol || RITUAL_SYMBOLS[Math.floor(Math.random() * RITUAL_SYMBOLS.length)];
    this.instinctQuote = options.instinctQuote || "We hunger. We fear the dark. We gather around the spark.";
    this.sigilSvg = options.sigilSvg || this.generatePrimalSigil();
  }

  generatePrimalSigil() {
    return `<svg viewBox="0 0 40 40" width="100%" height="100%">
      <circle cx="20" cy="20" r="16" fill="none" stroke="${this.color}" stroke-width="2" stroke-dasharray="3,3" />
      <polygon points="20,8 30,28 10,28" fill="${this.color}" fill-opacity="0.3" stroke="${this.color}" stroke-width="1.5" />
      <circle cx="20" cy="22" r="3" fill="#fbbf24" />
    </svg>`;
  }

  // Nomadic drift physics
  tickNomadicDrift() {
    this.x += this.vx;
    this.y += this.vy;

    // Bounce off sector boundary
    const bounds = 240;
    if (this.x < -bounds || this.x > bounds) {
      this.vx *= -1;
      this.x = Math.max(-bounds, Math.min(bounds, this.x));
    }
    if (this.y < -bounds || this.y > bounds) {
      this.vy *= -1;
      this.y = Math.max(-bounds, Math.min(bounds, this.y));
    }

    // Wandering wander velocity jitter
    if (Math.random() < 0.15) {
      this.vx += (Math.random() - 0.5) * 0.4;
      this.vy += (Math.random() - 0.5) * 0.4;
      const speed = Math.hypot(this.vx, this.vy);
      if (speed > 1.8) {
        this.vx = (this.vx / speed) * 1.8;
        this.vy = (this.vy / speed) * 1.8;
      }
    }
  }

  // Check discovery roll
  tryDiscoverMilestone() {
    const remaining = TRIBE_MILESTONES.filter(m => !this.discoveredMilestones.includes(m));
    if (remaining.length === 0) return null;

    const chance = (this.baseIntelligence / 100) * 0.35;
    if (Math.random() < chance) {
      const discovered = remaining[0];
      this.discoveredMilestones.push(discovered);
      this.fearLevel = Math.max(10, this.fearLevel - 12);
      this.hungerLevel = Math.max(5, this.hungerLevel - 8);
      this.population += Math.floor(Math.random() * 40 + 20);
      return discovered;
    }
    return null;
  }

  // Check feral state
  updateFeralStatus(nearbyTribesCount) {
    if (nearbyTribesCount === 0) {
      this.isolationTicks++;
      if (this.isolationTicks >= 10 && !this.isFeral) {
        this.isFeral = true;
        this.name = `Feral Clan of ${this.name.replace('The ', '')}`;
        this.epithet = 'Bloodthirsty Marauders';
        this.glowColor = 'rgba(239, 68, 68, 0.6)';
        this.instinctQuote = 'Blood in the dirt. Flesh on the stone. Kill the trespassers.';
        return true;
      }
    } else {
      this.isolationTicks = Math.max(0, this.isolationTicks - 2);
    }
    return false;
  }

  // Absorb rival clan
  absorb(otherTribe) {
    this.absorbedTribes.push(otherTribe.name);
    this.population += Math.floor(otherTribe.population * 0.75);
    this.hungerLevel = Math.max(5, this.hungerLevel - 20);
    this.fearLevel = Math.max(10, this.fearLevel - 15);

    // Merge milestones
    otherTribe.discoveredMilestones.forEach(m => {
      if (!this.discoveredMilestones.includes(m)) {
        this.discoveredMilestones.push(m);
      }
    });

    if (this.absorbedTribes.length >= 3 || this.discoveredMilestones.length >= 5) {
      this.unificationReady = true;
    }
  }
}
