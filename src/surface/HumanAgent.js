// ==========================================================================
// HUMAN AGENT (Procedural Living Surface Citizen & Worker Simulation)
// Fully dynamic, non-hardcoded procedural behavioral state machine
// ==========================================================================

export class HumanAgent {
  constructor(id, bounds, epochIndex = 0, color = '#38bdf8') {
    this.id = id;
    this.bounds = bounds;
    this.epochIndex = epochIndex;
    this.color = color;

    // Surface Position
    this.x = bounds.minX + Math.random() * (bounds.maxX - bounds.minX);
    this.y = bounds.minY + Math.random() * (bounds.maxY - bounds.minY);
    this.targetX = this.x;
    this.targetY = this.y;

    // Movement & Dynamics
    this.speed = Math.random() * 0.8 + 0.4;
    this.walkCycle = Math.random() * Math.PI * 2;
    this.facing = Math.random() > 0.5 ? 1 : -1;

    // Role & Behavior State
    const roles = ['citizen', 'builder', 'farmer', 'warrior', 'scholar', 'priest'];
    this.role = roles[Math.floor(Math.random() * roles.length)];
    this.state = 'wandering'; // 'wandering' | 'working' | 'praying' | 'gathering' | 'fleeing' | 'marching'
    this.stateTimer = Math.floor(Math.random() * 120 + 60);

    // Thought Bubble
    this.currentThought = null;
    this.thoughtTimer = 0;
  }

  update(settlements = [], divineEvent = null) {
    this.stateTimer--;

    // React to Divine Events (Flee from Smite, Pray to Prophecy, Rush to Resource)
    if (divineEvent) {
      if (divineEvent.type === 'smite') {
        this.state = 'fleeing';
        const angle = Math.atan2(this.y - divineEvent.y, this.x - divineEvent.x);
        this.targetX = this.x + Math.cos(angle) * 80;
        this.targetY = this.y + Math.sin(angle) * 80;
        this.speed = 2.2;
      } else if (divineEvent.type === 'prophecy') {
        this.state = 'praying';
        this.targetX = divineEvent.x + (Math.random() - 0.5) * 40;
        this.targetY = divineEvent.y + (Math.random() - 0.5) * 40;
      } else if (divineEvent.type === 'resource') {
        this.state = 'gathering';
        this.targetX = divineEvent.x + (Math.random() - 0.5) * 50;
        this.targetY = divineEvent.y + (Math.random() - 0.5) * 50;
        this.speed = 1.6;
      }
    }

    // State Transition
    if (this.stateTimer <= 0) {
      this.stateTimer = Math.floor(Math.random() * 180 + 80);
      this.speed = Math.random() * 0.8 + 0.4;

      const roll = Math.random();
      if (roll < 0.35 && settlements.length > 0) {
        // Walk towards a building / settlement zone
        const targetBld = settlements[Math.floor(Math.random() * settlements.length)];
        this.targetX = targetBld.x + (Math.random() - 0.5) * 30;
        this.targetY = targetBld.y + (Math.random() - 0.5) * 30;
        this.state = 'working';
      } else if (roll < 0.6) {
        // Wander freely
        this.targetX = this.bounds.minX + Math.random() * (this.bounds.maxX - this.bounds.minX);
        this.targetY = this.bounds.minY + Math.random() * (this.bounds.maxY - this.bounds.minY);
        this.state = 'wandering';
      } else if (roll < 0.8) {
        // Pray at central totem / spire
        this.state = 'praying';
      } else {
        // March in formation
        this.state = 'marching';
        this.targetX = this.x + (Math.random() - 0.5) * 120;
        this.targetY = this.y + (Math.random() - 0.5) * 120;
      }
    }

    // Movement calculation
    const dx = this.targetX - this.x;
    const dy = this.targetY - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 2) {
      this.x += (dx / dist) * this.speed;
      this.y += (dy / dist) * this.speed;
      this.facing = dx >= 0 ? 1 : -1;
      this.walkCycle += 0.2 * this.speed;
    } else {
      this.walkCycle = 0;
    }

    // Stay inside bounds
    this.x = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, this.x));
    this.y = Math.max(this.bounds.minY, Math.min(this.bounds.maxY, this.y));

    if (this.thoughtTimer > 0) {
      this.thoughtTimer--;
      if (this.thoughtTimer <= 0) this.currentThought = null;
    }
  }

  // Draw tiny stylized human
  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    const bob = Math.sin(this.walkCycle) * 1.5;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 3, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    let bodyColor = this.color;
    if (this.role === 'warrior') bodyColor = '#f43f5e';
    if (this.role === 'priest') bodyColor = '#fbbf24';
    if (this.role === 'builder') bodyColor = '#f97316';
    if (this.role === 'farmer') bodyColor = '#34d399';

    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.roundRect(-2, -7 + bob, 4, 6, 1.5);
    ctx.fill();

    // Head
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, -9 + bob, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Tool / Weapon representation
    if (this.role === 'warrior') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(this.facing * 3, -10 + bob);
      ctx.lineTo(this.facing * 3, 2 + bob);
      ctx.stroke();
    } else if (this.role === 'farmer' || this.role === 'builder') {
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(this.facing * 2, -5 + bob);
      ctx.lineTo(this.facing * 4, -1 + bob);
      ctx.stroke();
    }

    ctx.restore();
  }
}
