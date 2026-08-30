// ==========================================================================
// MAIN APPLICATION BOOTSTRAPPER
// "THE GREATEST ESTATE DEVELOPER: AI GENESIS WAR" (AI Multiverse Tycoon)
// ==========================================================================

import { createIcons, icons } from 'lucide';
import { soundEngine } from './audio/AudioEngine.js';
import { multiverseManager } from './engine/MultiverseManager.js';
import { observerNarrator } from './engine/ObserverNarrator.js';

import { UniverseCanvasRenderer } from './ui/UniverseCanvasRenderer.js';
import { PlanetSurfaceRenderer } from './surface/PlanetSurfaceRenderer.js';
import { HUDController } from './ui/HUDController.js';
import { CivDetailView } from './ui/CivDetailView.js';
import { ChronicleView } from './ui/ChronicleView.js';
import { TournamentView } from './ui/TournamentView.js';
import { NarratorWidget } from './ui/NarratorWidget.js';
import { BYOKModalView } from './ui/BYOKModalView.js';
import { UniverseCreatorModal } from './ui/UniverseCreatorModal.js';
import { LoreArchiveView } from './ui/LoreArchiveView.js';
import { DivineWheelHUD } from './ui/DivineWheelHUD.js';
import { UnificationModal } from './ui/UnificationModal.js';

class GenesisWarApp {
  constructor() {
    this.canvasRenderer = null;
    this.surfaceRenderer = null;
    this.hudController = null;
    this.civDetailView = null;
    this.chronicleView = null;
    this.tournamentView = null;
    this.narratorWidget = null;
    this.byokModal = null;
    this.universeCreator = null;
    this.loreArchive = null;
    this.divineWheel = null;
    this.unificationModal = null;
  }

  init() {
    console.log('Initializing THE GREATEST ESTATE DEVELOPER: AI GENESIS WAR...');

    // Initialize Lucide Icons globally
    createIcons({ icons });

    // Initialize Universe Canvas Renderer
    const universeCanvas = document.getElementById('universe-canvas');
    if (universeCanvas) {
      this.canvasRenderer = new UniverseCanvasRenderer(universeCanvas);
    }

    // Initialize Planet Surface Renderer
    const surfaceCanvas = document.getElementById('surface-canvas');
    if (surfaceCanvas) {
      this.surfaceRenderer = new PlanetSurfaceRenderer(surfaceCanvas);
    }

    // Connect Planet Click -> Atmospheric Descent into Surface View
    if (this.canvasRenderer && this.surfaceRenderer) {
      this.canvasRenderer.onPlanetSelected = (entity, type) => {
        const universe = multiverseManager.getActiveUniverse();
        const surfaceTitle = document.getElementById('surface-entity-name');
        const surfaceTag = document.getElementById('surface-stage-tag');

        if (surfaceTitle) surfaceTitle.textContent = entity.name;
        if (surfaceTag) {
          surfaceTag.textContent = type === 'tribe' ? (entity.isFeral ? 'Feral Clan' : 'Tribal Settlement') : `${entity.epoch} Metropolis`;
        }

        this.surfaceRenderer.loadSurface(entity, universe);
      };
    }

    // Exit to Orbit View Button
    const btnExitOrbit = document.getElementById('btn-exit-to-orbit');
    if (btnExitOrbit) {
      btnExitOrbit.addEventListener('click', () => {
        if (this.surfaceRenderer) this.surfaceRenderer.closeSurface();
        if (this.canvasRenderer) this.canvasRenderer.returnToOrbit();
        soundEngine.playClick();
      });
    }

    // Attach Viewport Controls
    const btnZoomIn = document.getElementById('btn-zoom-in');
    const btnZoomOut = document.getElementById('btn-zoom-out');
    const btnResetView = document.getElementById('btn-reset-view');
    const btnToggleVectors = document.getElementById('btn-toggle-vectors');

    if (btnZoomIn) btnZoomIn.addEventListener('click', () => this.canvasRenderer.zoomIn());
    if (btnZoomOut) btnZoomOut.addEventListener('click', () => this.canvasRenderer.zoomOut());
    if (btnResetView) btnResetView.addEventListener('click', () => this.canvasRenderer.resetView());
    if (btnToggleVectors) {
      btnToggleVectors.addEventListener('click', () => {
        const active = this.canvasRenderer.toggleVectors();
        btnToggleVectors.classList.toggle('active', active);
      });
    }

    // Initialize UI Components
    this.hudController = new HUDController();
    this.civDetailView = new CivDetailView();
    this.chronicleView = new ChronicleView();
    this.tournamentView = new TournamentView();
    this.narratorWidget = new NarratorWidget();
    this.byokModal = new BYOKModalView();
    this.universeCreator = new UniverseCreatorModal();
    this.loreArchive = new LoreArchiveView();
    this.divineWheel = new DivineWheelHUD();
    this.unificationModal = new UnificationModal();

    // Hook Divine Hand visual FX to Living Surface View
    const triggerSurfaceDivineFX = (powerKey) => {
      if (this.surfaceRenderer && this.surfaceRenderer.isActive) {
        this.surfaceRenderer.triggerDivinePowerFX(powerKey);
      }
    };

    const btnResource = document.getElementById('btn-divine-resource');
    const btnSmite = document.getElementById('btn-divine-smite');
    const btnMiracle = document.getElementById('btn-divine-miracle');
    const btnProphecy = document.getElementById('btn-divine-prophecy');

    if (btnResource) btnResource.addEventListener('click', () => triggerSurfaceDivineFX('resource'));
    if (btnSmite) btnSmite.addEventListener('click', () => triggerSurfaceDivineFX('smite'));
    if (btnMiracle) btnMiracle.addEventListener('click', () => triggerSurfaceDivineFX('miracle'));
    if (btnProphecy) btnProphecy.addEventListener('click', () => triggerSurfaceDivineFX('prophecy'));

    // Wire Reactive Observer Narrator & Unification Events
    multiverseManager.subscribe((event, data) => {
      if (event === 'chronicleEvent') {
        if (data.type === 'war') {
          observerNarrator.reactToEvent('war', { civName: data.title, otherCiv: 'rival forces' });
        } else if (data.type === 'tech') {
          observerNarrator.reactToEvent('tech', { civName: data.title, detail: data.text });
        }
      }
      if (event === 'cataclysmTriggered') {
        observerNarrator.reactToEvent('war', { civName: data.universe.name, otherCiv: 'Cosmic Entropy' });
      }
      if (event === 'narratorEvent') {
        observerNarrator.reactToEvent(data.type, data);
      }
      if (event === 'unificationTriggered') {
        this.unificationModal.open(data);
      }
    });

    // User gesture listener to unlock Web Audio context
    window.addEventListener('click', () => {
      soundEngine.ensureContext();
    }, { once: true });

    // Initial greeting from observer narrator
    setTimeout(() => {
      observerNarrator.speakCommentary(
        "Welcome, Supreme Architect. Dimension-01 has sparked its primal fire. Observe their progress or intervene as you see fit."
      );
    }, 1200);

    // Initial Chronicle welcome entry
    const activeU = multiverseManager.getActiveUniverse();
    const welcomeEvent = {
      type: 'divine',
      category: 'divine',
      title: 'Tribal Dawn Initiated',
      text: `The Supreme Architect seeded ${activeU.name} in the Tribal Dawn stage. Primitive API-named tribes awaken in the wilderness.`,
      timestamp: new Date().toLocaleTimeString()
    };
    activeU.historyEvents.push(welcomeEvent);
    this.chronicleView.addEvent(welcomeEvent);

    createIcons({ icons });
    console.log('AI GENESIS WAR Loaded Successfully with Living Surface View!');
  }
}

// Boot application
window.addEventListener('DOMContentLoaded', () => {
  const app = new GenesisWarApp();
  app.init();
  window.genesisApp = app;
});
