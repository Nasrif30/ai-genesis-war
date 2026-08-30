// ==========================================================================
// UNIFICATION MODAL VIEW (Dramatic Civilization Ascension Ceremony)
// ==========================================================================

import confetti from 'canvas-confetti';
import { soundEngine } from '../audio/AudioEngine.js';

export class UnificationModal {
  constructor() {
    this.modal = document.getElementById('modal-unification');
    this.civTitle = document.getElementById('unification-civ-title');
    this.civMyth = document.getElementById('unification-civ-myth');
    this.absorbedList = document.getElementById('unification-absorbed-tribes');
    this.dialogueStream = document.getElementById('unification-dialogue-stream');
    this.btnClose = document.getElementById('btn-close-unification');

    this.setupListeners();
  }

  setupListeners() {
    if (this.btnClose) {
      this.btnClose.addEventListener('click', () => {
        this.close();
      });
    }

    const backdropClose = this.modal.querySelector('.modal-close-btn');
    if (backdropClose) {
      backdropClose.addEventListener('click', () => this.close());
    }
  }

  open(unificationData) {
    if (!unificationData) return;
    const { civilization, foundingMyth, dialogue } = unificationData;

    this.modal.classList.remove('hidden');

    if (this.civTitle) this.civTitle.textContent = civilization.name.toUpperCase();
    if (this.civMyth) this.civMyth.textContent = `"${foundingMyth}"`;

    if (this.absorbedList) {
      this.absorbedList.innerHTML = '';
      (civilization.ancestralTribes || []).forEach(tName => {
        const badge = document.createElement('span');
        badge.className = 'badge-item';
        badge.textContent = `Clan: ${tName}`;
        this.absorbedList.appendChild(badge);
      });
    }

    if (this.dialogueStream) {
      this.dialogueStream.innerHTML = '';
      (dialogue || []).forEach((d, idx) => {
        const row = document.createElement('div');
        row.className = 'dialogue-row';
        row.style.animationDelay = `${idx * 0.3}s`;
        row.innerHTML = `
          <div class="dialogue-speaker">
            <span>${d.speaker}</span>
            <span style="font-size: 10px; color: var(--text-muted); font-weight: 500;">[${d.role}]</span>
          </div>
          <div class="dialogue-quote">"${d.text}"</div>
        `;
        this.dialogueStream.appendChild(row);
      });
    }

    // Confetti Fanfare
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.5 }
    });

    soundEngine.playFanfare();
  }

  close() {
    this.modal.classList.add('hidden');
    soundEngine.playClick();
  }
}
