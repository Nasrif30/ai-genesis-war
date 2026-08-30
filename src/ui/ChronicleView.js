// ==========================================================================
// CHRONICLE VIEW (Popable Cosmic Chronicle Modal)
// ==========================================================================

import { multiverseManager } from '../engine/MultiverseManager.js';
import { soundEngine } from '../audio/AudioEngine.js';

export class ChronicleView {
  constructor() {
    this.backdrop = document.getElementById('modal-chronicle-backdrop');
    this.panel = document.getElementById('right-chronicle');
    this.btnOpen = document.getElementById('btn-open-chronicle');
    this.btnClose = document.getElementById('btn-close-chronicle');
    this.feedContainer = document.getElementById('chronicle-feed-container');
    this.activeFilter = 'all';
    this.events = [];

    this.setupListeners();
  }

  setupListeners() {
    if (this.btnOpen) {
      this.btnOpen.addEventListener('click', () => {
        this.open();
      });
    }

    if (this.btnClose) {
      this.btnClose.addEventListener('click', () => {
        this.close();
      });
    }

    if (this.backdrop) {
      this.backdrop.addEventListener('click', (e) => {
        if (e.target === this.backdrop) {
          this.close();
        }
      });
    }

    multiverseManager.subscribe((event, data) => {
      if (event === 'chronicleEvent') {
        this.addEvent(data);
      }
      if (event === 'universeChanged') {
        const u = multiverseManager.getActiveUniverse();
        this.loadUniverseEvents(u);
      }
    });
  }

  open() {
    if (!this.backdrop) return;
    this.backdrop.classList.remove('hidden');
    soundEngine.playClick();
  }

  close() {
    if (!this.backdrop) return;
    this.backdrop.classList.add('hidden');
    soundEngine.playClick();
  }

  loadUniverseEvents(universe) {
    if (!universe) return;
    this.events = [...(universe.historyEvents || [])];
    this.renderFeed();
  }

  addEvent(eventData) {
    this.events.unshift(eventData);
    if (this.events.length > 50) this.events.pop();
    this.renderFeed();
  }

  renderFeed() {
    if (!this.feedContainer) return;
    this.feedContainer.innerHTML = '';

    const filtered = this.events.filter(e => {
      if (this.activeFilter === 'all') return true;
      return e.category === this.activeFilter;
    });

    filtered.slice(0, 30).forEach(e => {
      const item = document.createElement('div');
      item.className = `chronicle-item ${e.category || 'tech'}`;
      item.innerHTML = `
        <div class="chronicle-item-header">
          <span class="chronicle-tag">${e.title || 'Cosmic Event'}</span>
          <span class="chronicle-time">${e.timestamp || ''}</span>
        </div>
        <p class="chronicle-text">${e.text}</p>
      `;
      this.feedContainer.appendChild(item);
    });
  }
}
