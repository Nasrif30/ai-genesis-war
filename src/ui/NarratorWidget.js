// ==========================================================================
// NARRATOR WIDGET (Compact Discreet AI Observer HUD Component)
// ==========================================================================

import { observerNarrator } from '../engine/ObserverNarrator.js';
import { soundEngine } from '../audio/AudioEngine.js';

export class NarratorWidget {
  constructor() {
    this.widget = document.getElementById('narrator-widget');
    this.handle = document.getElementById('narrator-drag-handle');
    this.speechText = document.getElementById('narrator-speech-text');
    this.personaSelect = document.getElementById('narrator-persona-select');
    this.btnTTS = document.getElementById('btn-narrator-tts');
    this.btnCollapse = document.getElementById('btn-narrator-collapse');
    this.iconCollapse = document.getElementById('icon-narrator-collapse');
    this.askForm = document.getElementById('narrator-ask-form');
    this.askInput = document.getElementById('narrator-ask-input');

    this.setupListeners();

    // Hook narrator speech updates
    observerNarrator.onCommentaryUpdate = (text) => {
      if (this.speechText) {
        this.speechText.textContent = text;
      }
    };
  }

  setupListeners() {
    // Persona change
    if (this.personaSelect) {
      this.personaSelect.addEventListener('change', (e) => {
        observerNarrator.setPersona(e.target.value);
        soundEngine.playClick();
      });
    }

    // TTS Toggle
    if (this.btnTTS) {
      this.btnTTS.addEventListener('click', (e) => {
        e.stopPropagation();
        const isEnabled = observerNarrator.toggleTTS();
        this.btnTTS.classList.toggle('active', isEnabled);
        soundEngine.playClick();
      });
    }

    // Collapse Toggle
    const toggleCollapse = () => {
      if (!this.widget) return;
      this.widget.classList.toggle('collapsed');
      const isCollapsed = this.widget.classList.contains('collapsed');
      if (this.iconCollapse) {
        this.iconCollapse.setAttribute('data-lucide', isCollapsed ? 'chevron-up' : 'chevron-down');
        if (window.lucide) window.lucide.createIcons();
      }
      soundEngine.playClick();
    };

    if (this.btnCollapse) {
      this.btnCollapse.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleCollapse();
      });
    }

    if (this.handle) {
      this.handle.addEventListener('click', (e) => {
        if (e.target.closest('button') || e.target.closest('select')) return;
        toggleCollapse();
      });
    }

    // Q&A Submit Form
    if (this.askForm) {
      this.askForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = this.askInput.value.trim();
        if (!q) return;
        this.askInput.value = '';
        observerNarrator.askQuestion(q);
        soundEngine.playClick();
      });
    }
  }
}
