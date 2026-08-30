// ==========================================================================
// PLANET SURFACE RENDERER (Procedural Living Surface Simulation)
// Features animated tiny humans, epoch buildings, climate biomes & Anime.js FX
// ==========================================================================

import { animate } from 'animejs';
import { HumanAgent } from './HumanAgent.js';
import { soundEngine } from '../audio/AudioEngine.js';

export class PlanetSurfaceRenderer {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');

    this.activeEntity = null;
    this.activeUniverse = null;
    this.isActive = false;

    // Dimensions
    this.surfaceWidth = 900;
    this.surfaceHeight = 650;
    this.bounds = { minX: -400, maxX: 400, minY: -280, maxY: 280 };

    // Simulation Agents & Objects
    this.humans = [];
    this.settlements = [];
    this.terrainFeatures = [];
    this.smokeParticles = [];
    this.floatingBubbles = [];
    this.activeDivineEffects = [];

    this.time = 0;
    this.bubbleSpawnTimer = 0;

    this.handleResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.handleResize);
    this.handleResize();

    this.render = this.render.bind(this);
    requestAnimationFrame(this.render);
  }

  handleResize() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.ctx.scale(dpr, dpr);
  }

  loadSurface(entity, universe) {
    this.activeEntity = entity;
    this.activeUniverse = universe;
    this.isActive = true;

    this.generateProceduralTerrain(universe.climate);
    this.generateSettlements(entity);
    this.spawnHumans(entity);
    this.floatingBubbles = [];
    this.activeDivineEffects = [];

    const overlay = document.getElementById('surface-view-container');
    if (overlay) {
      overlay.style.opacity = '0';
      overlay.classList.remove('hidden');
      animate(overlay, {
        opacity: [0, 1],
        scale: [1.08, 1.0],
        duration: 700,
        ease: 'outCubic'
      });
    }
  }

  closeSurface() {
    const overlay = document.getElementById('surface-view-container');
    if (overlay) {
      animate(overlay, {
        opacity: [1, 0],
        scale: [1.0, 1.05],
        duration: 400,
        ease: 'inCubic',
        onComplete: () => {
          overlay.classList.add('hidden');
          this.isActive = false;
        }
      });
    }
  }

  generateProceduralTerrain(climate = 'paradise') {
    this.terrainFeatures = [];

    const riverPoints = [];
    for (let x = -450; x <= 450; x += 60) {
      const y = Math.sin(x * 0.008) * 80 + Math.cos(x * 0.015) * 40;
      riverPoints.push({ x, y });
    }
    this.riverPath = riverPoints;

    for (let i = 0; i < 40; i++) {
      this.terrainFeatures.push({
        x: (Math.random() - 0.5) * 800,
        y: (Math.random() - 0.5) * 550,
        size: Math.random() * 8 + 6,
        type: climate === 'void' ? 'crystal' : (climate === 'volcanic' ? 'fissure' : (climate === 'ice' ? 'ice_spire' : 'tree'))
      });
    }
  }

  generateSettlements(entity) {
    this.settlements = [];
    const epochIdx = entity.epochIndex !== undefined ? entity.epochIndex : 0;
    const color = entity.color || '#38bdf8';

    this.settlements.push({
      x: 0,
      y: -20,
      type: epochIdx === 0 ? 'campfire' : (epochIdx < 3 ? 'fortress' : (epochIdx < 6 ? 'factory_hub' : 'cosmic_arcology')),
      name: epochIdx === 0 ? 'Origin Fire' : (epochIdx < 4 ? 'Central Citadel' : 'Capital Spire'),
      color
    });

    const count = Math.min(8, Math.max(3, epochIdx + 2));
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const dist = 90 + Math.random() * 110;
      const bldTypes = epochIdx === 0
        ? ['tent', 'drying_rack', 'hunter_post']
        : (epochIdx < 3
          ? ['watchtower', 'granary', 'blacksmith']
          : (epochIdx < 6 ? ['smokestack', 'warehouse', 'rail_depot'] : ['hologram_tower', 'shield_emitter', 'orbital_pad']));

      this.settlements.push({
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        type: bldTypes[Math.floor(Math.random() * bldTypes.length)],
        color
      });
    }
  }

  spawnHumans(entity) {
    this.humans = [];
    const pop = entity.population || 100;
    const humanCount = Math.min(45, Math.max(12, Math.floor(Math.log10(pop + 10) * 10)));

    for (let i = 0; i < humanCount; i++) {
      this.humans.push(new HumanAgent(i, this.bounds, entity.epochIndex || 0, entity.color));
    }
  }

  spawnWorldBubble(text, x, y) {
    const bubble = {
      id: Math.random(),
      text,
      x: x !== undefined ? x : (Math.random() - 0.5) * 300,
      y: y !== undefined ? y : (Math.random() - 0.5) * 200,
      alpha: 1,
      offsetY: 0
    };

    this.floatingBubbles.push(bubble);

    animate(bubble, {
      offsetY: -35,
      alpha: [1, 0],
      duration: 3200,
      ease: 'outQuad',
      onComplete: () => {
        this.floatingBubbles = this.floatingBubbles.filter(b => b.id !== bubble.id);
      }
    });
  }

  triggerDivinePowerFX(powerKey, targetPos = { x: 0, y: 0 }) {
    if (powerKey === 'resource') {
      const pod = { x: targetPos.x, y: targetPos.y - 250, shockwave: 0, alpha: 1 };
      this.activeDivineEffects.push({ type: 'resource_pod', data: pod });

      animate(pod, {
        y: targetPos.y,
        duration: 900,
        ease: 'inQuad',
        onComplete: () => {
          soundEngine.playMiracleSound();
          animate(pod, {
            shockwave: 60,
            alpha: 0,
            duration: 800,
            ease: 'outCubic',
            onComplete: () => {
              this.activeDivineEffects = this.activeDivineEffects.filter(e => e.data !== pod);
            }
          });
          this.humans.forEach(h => h.update(this.settlements, { type: 'resource', x: targetPos.x, y: targetPos.y }));
          this.spawnWorldBubble("Celestial Resource Cache Delivered", targetPos.x, targetPos.y - 20);
        }
      });
    } else if (powerKey === 'smite') {
      const smite = { x: targetPos.x, y: targetPos.y, flash: 1, height: 400 };
      this.activeDivineEffects.push({ type: 'smite_bolt', data: smite });

      soundEngine.playSmiteSound();
      animate(smite, {
        flash: [1, 0],
        duration: 700,
        ease: 'outExpo',
        onComplete: () => {
          this.activeDivineEffects = this.activeDivineEffects.filter(e => e.data !== smite);
        }
      });

      this.humans.forEach(h => h.update(this.settlements, { type: 'smite', x: targetPos.x, y: targetPos.y }));
      this.spawnWorldBubble("Divine Lightning Struck the High Sovereign", targetPos.x, targetPos.y - 20);
    } else if (powerKey === 'prophecy') {
      const beam = { x: targetPos.x, y: targetPos.y, width: 0, alpha: 1 };
      this.activeDivineEffects.push({ type: 'prophecy_beam', data: beam });

      animate(beam, {
        width: [0, 45, 0],
        alpha: [1, 0],
        duration: 2200,
        ease: 'inOutSine',
        onComplete: () => {
          this.activeDivineEffects = this.activeDivineEffects.filter(e => e.data !== beam);
        }
      });

      this.humans.forEach(h => h.update(this.settlements, { type: 'prophecy', x: targetPos.x, y: targetPos.y }));
      this.spawnWorldBubble("Divine Prophecy Inscribed in the Firmament", targetPos.x, targetPos.y - 30);
    } else if (powerKey === 'miracle') {
      const wave = { radius: 10, alpha: 1 };
      this.activeDivineEffects.push({ type: 'miracle_wave', data: wave });
      soundEngine.playMiracleSound();

      animate(wave, {
        radius: [10, 380],
        alpha: [1, 0],
        duration: 1800,
        ease: 'outCubic',
        onComplete: () => {
          this.activeDivineEffects = this.activeDivineEffects.filter(e => e.data !== wave);
        }
      });
      this.spawnWorldBubble("Cosmic Illumination Sweeps Across the Realm", 0, -50);
    }
  }

  render(time) {
    if (!this.isActive || !this.activeEntity) {
      requestAnimationFrame(this.render);
      return;
    }

    this.time = time;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, width, height);

    ctx.save();
    const cx = width / 2;
    const cy = height / 2;
    ctx.translate(cx, cy);

    // 1. Terrain
    this.renderTerrainBiome(ctx, this.activeUniverse.climate);

    // 2. River / Roads
    this.renderRiverAndRoads(ctx, this.activeUniverse.climate);

    // 3. Flora & Features
    this.renderFlora(ctx, this.activeUniverse.climate);

    // 4. Buildings
    this.renderBuildings(ctx);

    // 5. Humans
    this.humans.forEach(h => {
      h.update(this.settlements);
      h.render(ctx);
    });

    // 6. Smoke
    this.renderAtmosphereParticles(ctx);

    // 7. Divine Effects
    this.renderDivineEffects(ctx);

    // 8. Thought Bubbles
    this.renderThoughtBubbles(ctx);

    ctx.restore();

    this.bubbleSpawnTimer++;
    if (this.bubbleSpawnTimer > 280 && Math.random() < 0.35) {
      this.bubbleSpawnTimer = 0;
      const thoughts = [
        "A child is born in the outer clan.",
        "The elders discuss the strange star in the sky.",
        "Terrace crops flourish under the morning light.",
        "Guards assemble at the border watchpost.",
        "Lumber and stone stockpiles are being reinforced.",
        "Scholars deciphering ancestral markings."
      ];
      const t = thoughts[Math.floor(Math.random() * thoughts.length)];
      const randHuman = this.humans[Math.floor(Math.random() * this.humans.length)];
      if (randHuman) {
        this.spawnWorldBubble(t, randHuman.x, randHuman.y - 12);
      }
    }

    requestAnimationFrame(this.render);
  }

  renderTerrainBiome(ctx, climate) {
    let groundColor = '#0f291e';
    let groundBorder = '#164e3b';

    if (climate === 'volcanic') {
      groundColor = '#1c1917';
      groundBorder = '#44403c';
    } else if (climate === 'ice') {
      groundColor = '#0f172a';
      groundBorder = '#1e293b';
    } else if (climate === 'void') {
      groundColor = '#090514';
      groundBorder = '#2e1065';
    }

    ctx.fillStyle = groundColor;
    ctx.strokeStyle = groundBorder;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-420, -300, 840, 600, 24);
    ctx.fill();
    ctx.stroke();
  }

  renderRiverAndRoads(ctx, climate) {
    let riverColor = 'rgba(56, 189, 248, 0.5)';
    if (climate === 'volcanic') riverColor = 'rgba(239, 68, 68, 0.8)';
    if (climate === 'ice') riverColor = 'rgba(186, 230, 253, 0.4)';
    if (climate === 'void') riverColor = 'rgba(168, 85, 247, 0.6)';

    if (this.riverPath && this.riverPath.length > 1) {
      ctx.strokeStyle = riverColor;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(this.riverPath[0].x, this.riverPath[0].y);
      for (let i = 1; i < this.riverPath.length; i++) {
        ctx.lineTo(this.riverPath[i].x, this.riverPath[i].y);
      }
      ctx.stroke();
    }
  }

  renderFlora(ctx, climate) {
    this.terrainFeatures.forEach(f => {
      if (f.type === 'tree') {
        ctx.fillStyle = '#065f46';
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.type === 'fissure') {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.type === 'crystal') {
        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.moveTo(f.x, f.y - f.size);
        ctx.lineTo(f.x + f.size * 0.6, f.y + f.size * 0.6);
        ctx.lineTo(f.x - f.size * 0.6, f.y + f.size * 0.6);
        ctx.closePath();
        ctx.fill();
      }
    });
  }

  renderBuildings(ctx) {
    this.settlements.forEach(bld => {
      ctx.save();
      ctx.translate(bld.x, bld.y);

      if (bld.type === 'campfire') {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
      } else if (bld.type === 'tent') {
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(10, 6);
        ctx.lineTo(-10, 6);
        ctx.closePath();
        ctx.fill();
      } else if (bld.type === 'fortress' || bld.type === 'watchtower') {
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-12, -14, 24, 20, 2);
        ctx.fill();
        ctx.stroke();
      } else if (bld.type === 'factory_hub' || bld.type === 'smokestack') {
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(-16, -18, 32, 24, 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#475569';
        ctx.fillRect(6, -26, 6, 12);
      } else {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = bld.color || '#00f0ff';
        ctx.lineWidth = 2;
        ctx.shadowColor = bld.color || '#00f0ff';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(0, -32);
        ctx.lineTo(14, 12);
        ctx.lineTo(-14, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      ctx.restore();
    });
  }

  renderAtmosphereParticles(ctx) {
    if (Math.random() < 0.2) {
      this.smokeParticles.push({
        x: 0 + (Math.random() - 0.5) * 10,
        y: -25,
        radius: 2,
        alpha: 0.7,
        vy: -0.6
      });
    }

    this.smokeParticles.forEach(p => {
      p.y += p.vy;
      p.radius += 0.08;
      p.alpha -= 0.01;

      ctx.fillStyle = `rgba(203, 213, 225, ${Math.max(0, p.alpha)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    });

    this.smokeParticles = this.smokeParticles.filter(p => p.alpha > 0);
  }

  renderDivineEffects(ctx) {
    this.activeDivineEffects.forEach(effect => {
      const { type, data } = effect;

      if (type === 'resource_pod') {
        ctx.fillStyle = '#fbbf24';
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.roundRect(data.x - 8, data.y - 8, 16, 16, 4);
        ctx.fill();
        ctx.shadowBlur = 0;

        if (data.shockwave > 0) {
          ctx.strokeStyle = `rgba(251, 191, 36, ${data.alpha})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(data.x, data.y, data.shockwave, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (type === 'smite_bolt') {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 25;
        ctx.beginPath();
        ctx.moveTo(data.x, data.y - data.height);
        ctx.lineTo(data.x + 10, data.y - data.height / 2);
        ctx.lineTo(data.x - 8, data.y - data.height / 4);
        ctx.lineTo(data.x, data.y);
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else if (type === 'prophecy_beam') {
        const grad = ctx.createLinearGradient(data.x, data.y - 400, data.x, data.y);
        grad.addColorStop(0, `rgba(251, 191, 36, 0)`);
        grad.addColorStop(1, `rgba(251, 191, 36, ${data.alpha * 0.7})`);

        ctx.fillStyle = grad;
        ctx.fillRect(data.x - data.width / 2, data.y - 400, data.width, 400);
      } else if (type === 'miracle_wave') {
        ctx.strokeStyle = `rgba(168, 85, 247, ${data.alpha * 0.8})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, data.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
  }

  renderThoughtBubbles(ctx) {
    this.floatingBubbles.forEach(b => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.alpha);

      ctx.font = '600 11px "Outfit", sans-serif';
      const textWidth = ctx.measureText(b.text).width;
      const pad = 8;

      ctx.fillStyle = 'rgba(10, 16, 36, 0.85)';
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(b.x - textWidth / 2 - pad, b.y + b.offsetY - 14, textWidth + pad * 2, 22, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.text, b.x, b.y + b.offsetY - 3);

      ctx.restore();
    });
  }
}
