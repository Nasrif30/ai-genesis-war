// ==========================================================================
// LORE ARCHIVE VIEW (Multiverse Hall of Fame & Lore Exporter)
// ==========================================================================

import { multiverseManager } from '../engine/MultiverseManager.js';
import { soundEngine } from '../audio/AudioEngine.js';

export class LoreArchiveView {
  constructor() {
    this.modal = document.getElementById('modal-lore');
    this.btnOpen = document.getElementById('btn-open-lore');

    this.overseerGrid = document.getElementById('overseer-records-grid');
    this.erasedList = document.getElementById('erased-universes-list');
    this.scripturesList = document.getElementById('scriptures-library-list');

    this.btnExportJson = document.getElementById('btn-export-json');
    this.btnExportMd = document.getElementById('btn-export-markdown');

    this.setupTabs();
    this.setupListeners();
  }

  setupListeners() {
    if (this.btnOpen) {
      this.btnOpen.addEventListener('click', () => this.open());
    }

    const closeBtn = this.modal.querySelector('.modal-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    if (this.btnExportJson) {
      this.btnExportJson.addEventListener('click', () => this.exportJSON());
    }
    if (this.btnExportMd) {
      this.btnExportMd.addEventListener('click', () => this.exportMarkdown());
    }
  }

  setupTabs() {
    const tabs = this.modal.querySelectorAll('.lore-tab-btn');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const targetPane = tab.getAttribute('data-lore-tab');
        this.modal.querySelectorAll('.lore-tab-pane').forEach(p => p.classList.remove('active'));
        const paneEl = document.getElementById(targetPane);
        if (paneEl) paneEl.classList.add('active');
        soundEngine.playClick();
      });
    });
  }

  open() {
    this.modal.classList.remove('hidden');
    this.populateData();
    soundEngine.playClick();
  }

  close() {
    this.modal.classList.add('hidden');
    soundEngine.playClick();
  }

  populateData() {
    // 1. Overseers
    const overseers = [
      { name: 'The Anthropic Dominion', univ: 'Dimension-Omega', reign: '142 Epochs', quote: 'Entropy is the canvas upon which our logic paints the void.' },
      { name: 'The Openaian Singularity', univ: 'Dimension Kai-Prime', reign: '98 Epochs', quote: 'Calculated perfection demands absolute universal coordination.' },
      { name: 'The Geminite Federation', univ: 'Dimension Sol-04', reign: '74 Epochs', quote: 'Through twin computational stars, reality is rendered true.' }
    ];

    this.overseerGrid.innerHTML = '';
    overseers.forEach(o => {
      const card = document.createElement('div');
      card.className = 'overseer-card';
      card.innerHTML = `
        <div class="overseer-crown font-cinzel">Ω</div>
        <div>
          <h4 class="overseer-title">${o.name}</h4>
          <p class="overseer-sub">${o.univ} • Reign: ${o.reign}</p>
          <p style="font-size: 11px; font-style: italic; color: #cbd5e1; margin-top: 4px;">"${o.quote}"</p>
        </div>
      `;
      this.overseerGrid.appendChild(card);
    });

    // 2. Erased Universes
    this.erasedList.innerHTML = '';
    const erased = multiverseManager.universes.filter(u => u.isErased);
    if (erased.length === 0) {
      this.erasedList.innerHTML = '<p class="stat-label">No dimensions have been erased yet in this tournament cycle.</p>';
    } else {
      erased.forEach(e => {
        const item = document.createElement('div');
        item.className = 'chronicle-item cataclysm';
        item.innerHTML = `
          <span class="chronicle-tag cataclysm">ERASED DIMENSION: ${e.universeName}</span>
          <p class="chronicle-text">Destroyed following elimination in the Tournament of Universes arena.</p>
        `;
        this.erasedList.appendChild(item);
      });
    }

    // 3. Scriptures & Constitutions
    this.scripturesList.innerHTML = '';
    multiverseManager.universes.forEach(u => {
      const entities = u.stage === 'civilization' ? u.civilizations : u.tribes;
      entities.forEach(civ => {
        const item = document.createElement('div');
        item.className = 'chronicle-item';
        item.innerHTML = `
          <div class="chronicle-item-header">
            <span class="chronicle-tag">${civ.name} (${u.name})</span>
          </div>
          <p class="philosophy-quote">"${civ.philosophy || civ.instinctQuote || 'In starlight we awaken.'}"</p>
        `;
        this.scripturesList.appendChild(item);
      });
    });
  }

  exportJSON() {
    const data = {
      exportTimestamp: new Date().toISOString(),
      divineTokens: multiverseManager.divineTokens,
      tokensBurnedTotal: multiverseManager.tokensBurnedTotal,
      universes: multiverseManager.universes
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Multiverse_Chronicle_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  exportMarkdown() {
    let md = `# THE GREATEST ESTATE DEVELOPER: AI GENESIS WAR - MULTIVERSE LOREBOOK\n\n`;
    md += `*Exported on ${new Date().toLocaleString()}*\n\n`;
    md += `## ASCENDED OVERSEERS\n`;
    md += `- The Anthropic Dominion (Dimension-Omega)\n`;
    md += `- The Openaian Singularity (Dimension Kai-Prime)\n`;
    md += `- The Geminite Federation (Dimension Sol-04)\n\n`;
    md += `## ACTIVE DIMENSIONS\n`;

    multiverseManager.universes.forEach(u => {
      md += `\n### Dimension: ${u.name} (Climate: ${u.climate}, Stage: ${u.stage})\n`;
      const entities = u.stage === 'civilization' ? u.civilizations : u.tribes;
      entities.forEach(c => {
        md += `#### ${c.name} [${c.epoch || 'Tribal'}]\n`;
        md += `- Population: ${(c.population || 0).toLocaleString()}\n`;
        md += `- Philosophy: "${c.philosophy || c.instinctQuote || 'N/A'}"\n`;
        if (c.technologies && c.technologies.length > 0) {
          md += `- Researched Techs: ${c.technologies.join(', ')}\n`;
        }
      });
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Multiverse_Chronicle_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
