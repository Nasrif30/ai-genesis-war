// ==========================================================================
// TOURNAMENT VIEW (Tournament of Universes Arena Modal)
// ==========================================================================

import confetti from 'canvas-confetti';
import { TournamentEngine } from '../engine/TournamentEngine.js';
import { multiverseManager } from '../engine/MultiverseManager.js';
import { soundEngine } from '../audio/AudioEngine.js';

export class TournamentView {
  constructor() {
    this.modal = document.getElementById('modal-tournament');
    this.engine = new TournamentEngine(multiverseManager);

    this.btnOpen = document.getElementById('btn-open-tournament');
    this.btnStartMatch = document.getElementById('btn-start-tournament-match');
    this.bracketContainer = document.getElementById('tournament-bracket-tree');
    this.stageValue = document.getElementById('tournament-current-round');

    // Fighter 1 Card
    this.f1Name = document.getElementById('f1-name');
    this.f1Civ = document.getElementById('f1-civ');
    this.f1PowerBar = document.getElementById('f1-power-bar');
    this.f1Quote = document.getElementById('f1-quote');

    // Fighter 2 Card
    this.f2Name = document.getElementById('f2-name');
    this.f2Civ = document.getElementById('f2-civ');
    this.f2PowerBar = document.getElementById('f2-power-bar');
    this.f2Quote = document.getElementById('f2-quote');

    // Verdict & Scores
    this.judgeVerdictText = document.getElementById('judge-verdict-text');
    this.scoreTech = document.getElementById('f1-score-tech');
    this.scorePhilo = document.getElementById('f1-score-philo');
    this.scoreMil = document.getElementById('f1-score-mil');
    this.scoreAmb = document.getElementById('f1-score-amb');

    this.setupListeners();
  }

  setupListeners() {
    if (this.btnOpen) {
      this.btnOpen.addEventListener('click', () => {
        this.open();
      });
    }

    if (this.btnStartMatch) {
      this.btnStartMatch.addEventListener('click', async () => {
        if (this.engine.isMatchRunning) return;
        this.btnStartMatch.disabled = true;

        await this.engine.runCurrentMatch((status, match) => {
          if (status === 'clash_started') {
            this.judgeVerdictText.textContent = 'Clashing Dyson Beams and philosophical axioms. The Supreme Judge AI is computing cosmic dominance...';
          } else if (status === 'match_finished') {
            this.displayMatchResult(match);
            this.renderBracket();
            this.btnStartMatch.disabled = false;
          }
        });
      });
    }

    const closeBtn = this.modal.querySelector('.modal-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }
  }

  open() {
    this.modal.classList.remove('hidden');
    this.engine.generateBracket();
    this.renderBracket();
    this.setupActiveMatchPreview();
    soundEngine.playClick();
  }

  close() {
    this.modal.classList.add('hidden');
    soundEngine.playClick();
  }

  renderBracket() {
    this.bracketContainer.innerHTML = '';
    this.engine.currentMatches.forEach((m, idx) => {
      const node = document.createElement('div');
      node.className = `bracket-match-node ${idx === this.engine.activeMatchIndex ? 'active-match' : ''}`;

      const f1Name = m.fighter1 ? m.fighter1.championCiv.name : 'TBD';
      const f2Name = m.fighter2 ? m.fighter2.championCiv.name : 'TBD';

      const f1Class = m.winner === m.fighter1 ? 'winner' : (m.loser === m.fighter1 ? 'erased' : '');
      const f2Class = m.winner === m.fighter2 ? 'winner' : (m.loser === m.fighter2 ? 'erased' : '');

      node.innerHTML = `
        <div class="bracket-fighter ${f1Class}">
          <span>${f1Name} (${m.fighter1.universe.name})</span>
          ${m.winner === m.fighter1 ? '<span class="status-badge">VICTOR</span>' : ''}
        </div>
        <div class="bracket-fighter ${f2Class}">
          <span>${f2Name} ${m.fighter2 ? `(${m.fighter2.universe.name})` : ''}</span>
          ${m.winner === m.fighter2 ? '<span class="status-badge">VICTOR</span>' : ''}
        </div>
      `;
      this.bracketContainer.appendChild(node);
    });
  }

  setupActiveMatchPreview() {
    const match = this.engine.currentMatches[this.engine.activeMatchIndex];
    if (!match) return;

    if (match.fighter1) {
      this.f1Name.textContent = match.fighter1.universe.name;
      this.f1Civ.textContent = match.fighter1.championCiv.name;
      this.f1Quote.textContent = `"${match.fighter1.championCiv.philosophy || 'Our Dyson Swarms shall prevail.'}"`;
    }

    if (match.fighter2) {
      this.f2Name.textContent = match.fighter2.universe.name;
      this.f2Civ.textContent = match.fighter2.championCiv.name;
      this.f2Quote.textContent = `"${match.fighter2.championCiv.philosophy || 'Entropy claims all.'}"`;
    }

    this.judgeVerdictText.textContent = 'Awaiting opening arguments between dimensions...';
  }

  displayMatchResult(match) {
    if (!match.scorecard) return;

    const f1s = match.scorecard.f1;
    const f2s = match.scorecard.f2;

    this.scoreTech.parentElement.innerHTML = `<span class="score-comparison"><span id="f1-score-tech">${f1s.tech}</span> vs <span id="f2-score-tech">${f2s.tech}</span></span>`;
    this.scorePhilo.parentElement.innerHTML = `<span class="score-comparison"><span id="f1-score-philo">${f1s.philosophy}</span> vs <span id="f2-score-philo">${f2s.philosophy}</span></span>`;
    this.scoreMil.parentElement.innerHTML = `<span class="score-comparison"><span id="f1-score-mil">${f1s.military}</span> vs <span id="f2-score-mil">${f2s.military}</span></span>`;
    this.scoreAmb.parentElement.innerHTML = `<span class="score-comparison"><span id="f1-score-amb">${f1s.ambition}</span> vs <span id="f2-score-amb">${f2s.ambition}</span></span>`;

    this.judgeVerdictText.textContent = match.verdict;

    // Victory Confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  }
}
