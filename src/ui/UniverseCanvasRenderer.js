// ==========================================================================
// UNIVERSE CANVAS RENDERER (60 FPS Cosmic Map & Atmospheric Camera Descent)
// Powered by Anime.js for smooth cinematic transitions into Planet Surface
// ==========================================================================

import { animate } from 'animejs';
import { multiverseManager } from '../engine/MultiverseManager.js';

export class UniverseCanvasRenderer {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');

    // Camera Transform
    this.camera = { x: 0, y: 0, zoom: 1.0 };
    this.isDescending = false;

    // Interaction State
    this.isDragging = false;
    this.dragStart = { x: 0, y: 0 };
    this.hoveredItem = null;
    this.showVectors = true;

    // Surface Renderer Callback hook
    this.onPlanetSelected = null;

    // Starfield Particle System
    this.stars = [];
    this.initStarfield();

    this.handleResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.handleResize);
    this.handleResize();
    this.setupInteractions();

    this.render = this.render.bind(this);
    requestAnimationFrame(this.render);
  }

  initStarfield() {
    this.stars = [];
    for (let i = 0; i < 240; i++) {
      this.stars.push({
        x: (Math.random() - 0.5) * 3000,
        y: (Math.random() - 0.5) * 3000,
        size: Math.random() * 2 + 0.5,
        alpha: Math.random() * 0.8 + 0.2,
        twinkleSpeed: Math.random() * 0.03 + 0.01,
        color: ['#ffffff', '#a5f3fc', '#fde047', '#e879f9', '#93c5fd', '#34d399'][Math.floor(Math.random() * 6)]
      });
    }
  }

  handleResize() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.ctx.scale(dpr, dpr);
  }

  setupInteractions() {
    this.canvas.addEventListener('mousedown', (e) => {
      if (this.isDescending) return;
      this.isDragging = true;
      this.dragStart = { x: e.clientX - this.camera.x, y: e.clientY - this.camera.y };
    });

    window.addEventListener('mousemove', (e) => {
      if (this.isDragging && !this.isDescending) {
        this.camera.x = e.clientX - this.dragStart.x;
        this.camera.y = e.clientY - this.dragStart.y;
      }
      this.checkHover(e.clientX, e.clientY);
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    this.canvas.addEventListener('wheel', (e) => {
      if (this.isDescending) return;
      e.preventDefault();
      const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
      this.camera.zoom = Math.max(0.4, Math.min(2.5, this.camera.zoom * zoomFactor));
    }, { passive: false });

    // Click Planet -> Trigger Atmospheric Descent to Surface View
    this.canvas.addEventListener('click', (e) => {
      if (this.isDescending) return;
      const hit = this.getItemAtScreenPos(e.clientX, e.clientY);
      if (hit) {
        this.descendToPlanet(hit.item, hit.type);
      }
    });
  }

  // Smooth Anime.js camera descent to planet surface
  descendToPlanet(item, type) {
    this.isDescending = true;
    multiverseManager.selectTarget(item, type);

    animate(this.camera, {
      x: -item.x,
      y: -item.y,
      zoom: 3.2,
      duration: 850,
      ease: 'inOutCubic',
      onComplete: () => {
        this.isDescending = false;
        if (this.onPlanetSelected) {
          this.onPlanetSelected(item, type);
        }
      }
    });
  }

  // Return to orbit view
  returnToOrbit() {
    animate(this.camera, {
      x: 0,
      y: 0,
      zoom: 1.0,
      duration: 650,
      ease: 'outCubic'
    });
  }

  screenToWorld(screenX, screenY) {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    return {
      x: (screenX - cx - this.camera.x) / this.camera.zoom,
      y: (screenY - cy - this.camera.y) / this.camera.zoom
    };
  }

  getItemAtScreenPos(screenX, screenY) {
    const worldPos = this.screenToWorld(screenX, screenY);
    const universe = multiverseManager.getActiveUniverse();
    if (!universe) return null;

    if (universe.stage === 'tribal') {
      for (const tribe of universe.tribes) {
        const radius = Math.max(14, 10 + Math.log10(tribe.population || 100) * 2.5);
        if (Math.hypot(worldPos.x - tribe.x, worldPos.y - tribe.y) <= radius + 12) {
          return { item: tribe, type: 'tribe' };
        }
      }
    } else {
      for (const civ of universe.civilizations) {
        const radius = Math.max(16, 12 + Math.log10(civ.population || 1000) * 3);
        if (Math.hypot(worldPos.x - civ.x, worldPos.y - civ.y) <= radius + 12) {
          return { item: civ, type: 'civ' };
        }
      }
    }
    return null;
  }

  checkHover(screenX, screenY) {
    const hit = this.getItemAtScreenPos(screenX, screenY);
    this.hoveredItem = hit ? hit.item : null;
    this.canvas.style.cursor = hit ? 'pointer' : (this.isDragging ? 'grabbing' : 'grab');
  }

  zoomIn() { this.camera.zoom = Math.min(2.5, this.camera.zoom * 1.25); }
  zoomOut() { this.camera.zoom = Math.max(0.4, this.camera.zoom * 0.8); }
  resetView() {
    this.returnToOrbit();
  }
  toggleVectors() {
    this.showVectors = !this.showVectors;
    return this.showVectors;
  }

  render(time) {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, width, height);

    const universe = multiverseManager.getActiveUniverse();
    if (!universe) {
      requestAnimationFrame(this.render);
      return;
    }

    ctx.save();
    const cx = width / 2;
    const cy = height / 2;
    ctx.translate(cx + this.camera.x, cy + this.camera.y);
    ctx.scale(this.camera.zoom, this.camera.zoom);

    // 1. Starfield
    this.renderStarfield(ctx, time);

    // 2. Core & Nebula
    this.renderNebulaAndCore(ctx, universe, time);

    // 3. Stage-Specific Rendering
    if (universe.stage === 'tribal') {
      this.renderTribalStage(ctx, universe, time);
    } else {
      if (this.showVectors) {
        this.renderVectors(ctx, universe, time);
      }
      this.renderCivNodes(ctx, universe, time);
    }

    ctx.restore();
    requestAnimationFrame(this.render);
  }

  renderStarfield(ctx, time) {
    this.stars.forEach(star => {
      star.alpha += Math.sin(time * 0.002 * star.twinkleSpeed) * 0.008;
      const alpha = Math.max(0.2, Math.min(1.0, star.alpha));
      ctx.fillStyle = star.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1.0;
  }

  renderNebulaAndCore(ctx, universe, time) {
    let color1 = 'rgba(0, 240, 255, 0.15)';
    let color2 = 'rgba(168, 85, 247, 0.08)';

    if (universe.climate === 'volcanic') {
      color1 = 'rgba(244, 63, 94, 0.2)';
      color2 = 'rgba(251, 191, 36, 0.1)';
    } else if (universe.climate === 'ice') {
      color1 = 'rgba(56, 189, 248, 0.18)';
      color2 = 'rgba(129, 140, 248, 0.08)';
    } else if (universe.climate === 'void') {
      color1 = 'rgba(147, 51, 234, 0.25)';
      color2 = 'rgba(15, 23, 42, 0.9)';
    }

    const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, 480);
    grad.addColorStop(0, color1);
    grad.addColorStop(0.5, color2);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 480, 0, Math.PI * 2);
    ctx.fill();

    const corePulse = Math.sin(time * 0.002) * 4;
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(0, 0, 14 + corePulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  renderTribalStage(ctx, universe, time) {
    const selectedTarget = multiverseManager.getSelectedTarget();

    universe.tribes.forEach(tribe => {
      const radius = Math.max(14, 10 + Math.log10(tribe.population || 100) * 2.5);
      const isSelected = selectedTarget && selectedTarget.id === tribe.id;
      const isHovered = this.hoveredItem && this.hoveredItem.id === tribe.id;

      const flicker = Math.sin(time * 0.01 + tribe.x) * 4;
      ctx.shadowColor = tribe.glowColor || tribe.color;
      ctx.shadowBlur = (isSelected || isHovered) ? 35 : 20;

      if (tribe.isFeral) {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(tribe.x, tribe.y, radius + 10 + flicker, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.fillStyle = tribe.color;
      ctx.beginPath();
      ctx.arc(tribe.x, tribe.y, radius + flicker, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(tribe.x, tribe.y, radius - 2, 0, Math.PI * 2);
      ctx.fill();

      // Ember Core
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(tribe.x, tribe.y, 4, 0, Math.PI * 2);
      ctx.fill();

      if (isSelected) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(tribe.x, tribe.y, radius + 8, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.font = '700 11px "Outfit", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(tribe.name, tribe.x, tribe.y + radius + 16);

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`[${tribe.epithet}]`, tribe.x, tribe.y + radius + 28);
    });
  }

  renderCivNodes(ctx, universe, time) {
    const selectedTarget = multiverseManager.getSelectedTarget();

    universe.civilizations.forEach(civ => {
      ctx.strokeStyle = 'rgba(70, 100, 180, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, civ.orbitRadius, 0, Math.PI * 2);
      ctx.stroke();

      const nodeRadius = Math.max(16, 12 + Math.log10(civ.population || 1000) * 3);
      const isSelected = selectedTarget && selectedTarget.id === civ.id;
      const isHovered = this.hoveredItem && this.hoveredItem.id === civ.id;

      const pulse = Math.sin(time * 0.004 + civ.orbitAngle) * 3;
      ctx.shadowColor = civ.color;
      ctx.shadowBlur = (isSelected || isHovered) ? 30 : 16;

      ctx.fillStyle = civ.color;
      ctx.beginPath();
      ctx.arc(civ.x, civ.y, nodeRadius + pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#0a1026';
      ctx.beginPath();
      ctx.arc(civ.x, civ.y, nodeRadius - 3, 0, Math.PI * 2);
      ctx.fill();

      if (isSelected) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(civ.x, civ.y, nodeRadius + 9, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.font = '700 12px "Outfit", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(civ.name, civ.x, civ.y + nodeRadius + 18);

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`[${civ.epoch}]`, civ.x, civ.y + nodeRadius + 30);
    });
  }

  renderVectors(ctx, universe, time) {
    const civs = universe.civilizations;
    for (let i = 0; i < civs.length; i++) {
      for (let j = i + 1; j < civs.length; j++) {
        const c1 = civs[i];
        const c2 = civs[j];
        const relation = c1.relations[c2.id] || 'neutral';

        if (relation === 'war') {
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.7)';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 8]);
          ctx.lineDashOffset = -time * 0.05;
          ctx.beginPath();
          ctx.moveTo(c1.x, c1.y);
          ctx.lineTo(c2.x, c2.y);
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (relation === 'alliance' || relation === 'trade') {
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 12]);
          ctx.lineDashOffset = -time * 0.03;
          ctx.beginPath();
          ctx.moveTo(c1.x, c1.y);
          ctx.lineTo(c2.x, c2.y);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
    }
  }
}
