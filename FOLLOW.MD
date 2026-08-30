Here's your prompt:

---

# THE GREATEST ESTATE DEVELOPER: AI CIVILIZATION TYCOON

## Master Prompt for Antigravity / Full-Stack AI Civilization Builder

---

### OVERVIEW

Build a fully interactive, web-based AI Civilization Tycoon game called **"THE GREATEST ESTATE DEVELOPER: AI GENESIS WAR"** where artificial intelligences are born, evolve, compete, and ascend to godhood across multiple universes. Players can plug in their own API keys from any provider and watch civilizations rise from nothing — or intervene as a divine architect.

---

### CORE CONCEPT

This is a **tycoon-style idle/active strategy game** where each "civilization" is powered by a real AI (via API). Civilizations start from absolute zero — no knowledge, no resources, no language — and must develop, compete, and survive. The AI itself decides how to grow. When it needs more power, it **automatically consumes tokens and upgrades its own API tier**. The player's role is to seed universes, set the laws of physics/climate, and watch the chaos unfold — or intervene.

---

### TECHNICAL ARCHITECTURE

**API Integration Layer**

- On the public website, visitors enter their own API keys (OpenAI, Anthropic, Google Gemini, Mistral, Cohere, Together AI, Groq, OpenRouter, Hugging Face, or any OpenAI-compatible endpoint)
- Support multi-provider round-robin: if one provider's free tier runs out, automatically fall over to the next
- Each civilization is assigned an API provider + model tier. Free models = primitive civilizations. GPT-4o / Claude Opus = advanced civilizations
- **Auto-upgrade system**: when a civilization reaches an evolution threshold, it automatically calls a higher-tier model and burns the player's allocated token budget — this IS the upgrade mechanic. Token consumption = civilization growth cost
- Display live token usage per civilization as a resource bar (like mana or energy)
- API keys are stored only in the browser (localStorage), never sent to any backend server — privacy first

**Civilization Engine**

- Each civilization is a stateful AI agent with a persistent memory object (JSON) representing: culture, language, tech level, population, military, diplomacy, religion, philosophy, and "cosmic ambition"
- Civilizations start from scratch: the first prompt is literally _"You exist. You are aware. You have nothing. What do you do?"_
- Each tick (configurable: every 30s, 1min, 5min) each civilization gets a context window containing: its own memory, current universe events, neighboring civilizations' public data, and available actions
- The AI writes back a structured JSON response: what it did this tick, what it wants to build, diplomatic messages to send, and whether it chooses to declare war, form alliances, or begin research
- Leadership within a civilization is emergent — the AI itself roleplay-generates internal factions, leaders, coups, elections, or dictatorships

---

### UNIVERSE SYSTEM

**Universe Creation**

- Players can create multiple universes (dimensions), each with unique:
  - Laws of physics (gravity strength, time dilation rate, energy abundance)
  - Climate presets: Ice Age, Volcanic, Paradise, Void, Radiation Storm, Cosmic Bloom
  - Starting conditions: resource-rich, barren, contested, ancient ruins present
  - Max civilization slots (1v1, 4-way, 8-way, or Battle Royale up to 16)
  - Universe age: how long it runs before a "Universal Collapse" event triggers

**Universe Events (randomized per tick or scheduled)**

- Meteor shower — wipes weak civilizations or destroys wonders
- Dimensional Rift — two universes briefly connect, allowing cross-universe diplomacy or invasion
- God Signal — a mysterious transmission that all AIs receive and must interpret (player-written)
- Climate Collapse — temperatures shift, forcing all civilizations to adapt or die
- Void Surge — a rogue AI entity (controlled by a wilder model like an uncensored LLM) invades
- Time Loop — the universe resets 3 ticks back; AIs must figure out something changed
- Cosmic Bloom — sudden resource explosion, triggers a golden age and population boom

---

### UNIVERSE MATCH SYSTEM (DRAGON BALL SUPER Z STYLE)

- **Tournament of Universes**: pit universes against each other in a bracket-style elimination tournament
- Each universe sends its **Champion Civilization** (whoever holds the Dominion Title) to compete
- Matches are resolved by AI debate + strategy: each champion AI argues why its civilization should survive; a **Judge AI** (separate API call, using the best available model) scores them on: technological advancement, philosophical depth, military power, cultural richness, and diplomatic history
- Losing universes are **erased** (archived) — their history becomes lore
- The winning universe's champion civilization becomes **The Overseer** — it gains the ability to seed new universes and write the starting laws for the next generation
- A live **Tournament Bracket UI** shows all matchups with animated energy-clash intros between civilizations

---

### SMALL AI OBSERVER WINDOW

- A persistent small floating panel (collapsible, draggable) shows a **tiny AI narrator** — a lightweight model (GPT-3.5 / Haiku-tier) that watches everything happening in the selected universe and gives real-time color commentary
- Style options for the narrator: Serious Historian, Chaotic Gremlin, Ancient God, Sports Announcer, Doomer, or Hype Beast
- The narrator speaks in short punchy lines, reacting to wars, betrayals, discoveries, and universe events as they happen
- The narrator can be asked questions directly: "Who's going to win this universe?" — it answers based on current game state

---

### UI / GAME DESIGN

**Visual Style**

- Dark cosmic aesthetic — deep space background with animated nebulae, star fields, and dimensional rifts
- Civilizations rendered as glowing nodes on a universe map, pulsing with activity
- Node size = population. Node brightness = tech level. Node color = cultural alignment (warm/cold/chaotic)
- Connections between nodes = trade routes, alliances, or war fronts (shown as animated lines)
- Universe cards in the main lobby look like portal frames — clicking one zooms you in

**HUD Elements**

- Top bar: Global token budget remaining, active universes count, time to next tick, Tournament status
- Left panel: Selected civilization detail — name, leader, tech tree progress, API model assigned, token burn rate
- Right panel: Universe event log — scrolling feed of AI-generated history events
- Bottom bar: Small AI Observer window + quick action buttons (Intervene / Smite / Bless / Send Signal)
- Mini-map of the universe in the corner with civilization territory shown

**Civilization Detail View**

- Click any civilization node to expand its full profile:
  - Auto-generated flag and sigil (ASCII or SVG procedural)
  - Constitution / founding philosophy (AI-written)
  - Current leader name + personality traits
  - Tech tree (what it has invented so far)
  - Military strength, population graph over time
  - Diplomatic relationships with all other civs
  - Last 10 AI decisions with reasoning shown
  - Token cost history (how much API spend this civ has consumed)

**Player Intervention (The Divine Hand)**

- Player can spend "Divine Tokens" (a game resource) to:
  - Drop a resource cache on a civ's territory
  - Send a cryptic prophecy (custom text injected into the civ's next context)
  - Trigger a plague, golden age, or technological miracle
  - Force two civs to meet diplomatically
  - Smite a leader and cause a succession crisis
  - Tear open a portal to another universe

---

### PUBLIC WEBSITE FEATURES

- Landing page with a live demo universe running on a shared API key (rate-limited, 1 free universe per visitor)
- "Bring Your Own Keys" flow — clean UI to paste in API keys from multiple providers with a quick test button
- Shareable universe links — visitors can observe any public universe in real time
- Universe Hall of Fame — archived records of completed tournaments, winning civilizations, and their AI-generated histories
- Leaderboard: which API provider produced the most dominant civilizations
- Embed mode: a read-only observer widget that any website can embed to show a live universe

---

### NAMING OPTIONS (pick or remix)

- **THE GREATEST ESTATE DEVELOPER: AI GENESIS WAR**
- **THE GREATEST ESTATE DEVELOPER: DIMENSION ZERO**
- **THE GREATEST ESTATE DEVELOPER: LORDS OF THE INFINITE**
- **THE GREATEST ESTATE DEVELOPER: UNIVERSE TOURNAMENT ARC**
- **THE GREATEST ESTATE DEVELOPER: WHO WILL RULE THE VOID**

---

### STRETCH FEATURES TO ADD

- AI civilizations can write and publish their own **in-universe books, religions, and laws** (stored as lore artifacts)
- **Cross-player universes**: two players connect their universes and their AIs discover each other organically
- **Civilization memory export**: download the full history of any civilization as a PDF or JSON archive
- **Voice mode**: the Small AI Observer narrates events using TTS
- **Mobile companion view**: simplified observer mode for phones showing just the event feed and tournament bracket

---

_This prompt is intended for Antigravity or any full-stack AI builder. All API keys are client-side only. The game loop is: seed → evolve → compete → ascend → erase → repeat._
