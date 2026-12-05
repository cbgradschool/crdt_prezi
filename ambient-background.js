/* Ambient CRDT background. Framework-independent and safe for static hosting. */
(function () {
  'use strict';

  const DEFAULTS = {
    seed: 2025,
    count: 14,
    speed: [38, 72],
    size: [13, 24],
    opacity: [0.10, 0.24],
    movement: [16, 42],
    rotation: [-18, 18],
    enabled: true,
    themes: {
      intro: ['∪', '∅', '⊆', '{a,b,c}', 'A:01', 'B:02', 'λ', '⟂'],
      sets: ['∪', '∅', '{a,b,c}', '{b,c,d}', '⊆', 'merge()'],
      maps: ['id → value', 'A:01', 'B:02', 'key', 'value', 'Map[id]'],
      'distributed-systems': ['replica A', 'replica B', '·', 'A:01', 'B:01', '↔'],
      'text-buffers': ['C', 'H', 'A', 'T', 'O', 'cursor▌', 'parent'],
      'concurrent-edits': ['A:1', 'B:1', 'H', 'O', '↗', '↘', 'cursor▌', 'CAT'],
      convergence: ['∪', 'A + B', 'same state', '⊕', '✓', '{H,O}', 'merge()', '→']
    }
  };

  function mergeConfig(base, extra) {
    return Object.assign({}, base, extra, {
      themes: Object.assign({}, base.themes, extra && extra.themes)
    });
  }

  function random(seed) {
    let value = seed >>> 0;
    return function () {
      value += 0x6D2B79F5;
      let t = value;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function between(rng, range) {
    return range[0] + rng() * (range[1] - range[0]);
  }

  function makeKeyframes(index, rng, movement, rotation) {
    const points = [0, 25, 50, 75, 100].map((percent, pointIndex) => {
      const x = (rng() - 0.5) * movement * 2;
      const y = (rng() - 0.5) * movement * 2;
      const angle = (rng() - 0.5) * rotation * 2;
      return `${percent}% { transform: translate3d(${x.toFixed(2)}vw, ${y.toFixed(2)}vh, 0) rotate(${angle.toFixed(2)}deg); }`;
    }).join('\n');
    return `@keyframes ambient-drift-${index} { ${points} }`;
  }

  class AmbientBackground {
    constructor(options) {
      this.config = mergeConfig(DEFAULTS, options || {});
      this.root = null;
      this.style = null;
      this.elements = [];
      this.currentTheme = null;
      this.rng = random(this.config.seed);
    }

    mount() {
      if (this.root || !this.config.enabled) return this;

      this.root = document.createElement('div');
      this.root.className = 'ambient-background';
      this.root.setAttribute('aria-hidden', 'true');
      this.root.dataset.theme = 'intro';

      this.style = document.createElement('style');
      this.style.dataset.ambientStyles = 'true';
      document.head.appendChild(this.style);

      const keyframes = [];
      const intro = this.config.themes.intro || [];
      for (let index = 0; index < this.config.count; index += 1) {
        const element = document.createElement('span');
        const duration = between(this.rng, this.config.speed);
        const delay = -this.rng() * duration;
        const size = between(this.rng, this.config.size);
        const opacity = between(this.rng, this.config.opacity);
        const x = this.rng() * 100;
        const y = this.rng() * 100;
        const rotation = between(this.rng, this.config.rotation);
        const movement = between(this.rng, this.config.movement);

        element.className = 'ambient-element';
        element.dataset.index = String(index);
        element.dataset.baseText = intro[index % intro.length] || '·';
        element.textContent = element.dataset.baseText;
        element.style.left = `${x.toFixed(2)}%`;
        element.style.top = `${y.toFixed(2)}%`;
        element.style.fontSize = `${size.toFixed(2)}pt`;
        element.style.opacity = opacity.toFixed(3);
        element.style.animationName = `ambient-drift-${index}`;
        element.style.animationDuration = `${duration.toFixed(2)}s`;
        element.style.animationDelay = `${delay.toFixed(2)}s`;
        element.dataset.opacity = opacity.toFixed(3);
        element.style.transform = `rotate(${rotation.toFixed(2)}deg)`;
        element.dataset.tone = index % 3 === 0 ? 'accent-a' : index % 3 === 1 ? 'accent-b' : 'neutral';
        this.root.appendChild(element);
        this.elements.push(element);
        const rotationAmplitude = Math.max(
          Math.abs(this.config.rotation[0]),
          Math.abs(this.config.rotation[1])
        );
        keyframes.push(makeKeyframes(index, this.rng, movement, rotationAmplitude));
      }

      this.style.textContent = keyframes.join('\n');
      const host = document.querySelector('.reveal') || document.body;
      host.prepend(this.root);
      this.currentTheme = 'intro';
      this.root.dataset.theme = 'intro';
      return this;
    }

    setTheme(theme) {
      if (!this.root || this.currentTheme === theme) return;
      const vocabulary = this.config.themes[theme] || this.config.themes.intro;
      this.currentTheme = theme;
      this.root.dataset.theme = theme;
      this.elements.forEach((element, index) => {
        const opacity = element.dataset.opacity;
        element.style.opacity = '0';
        window.setTimeout(() => {
          element.textContent = vocabulary[index % vocabulary.length] || '·';
          element.style.opacity = opacity;
        }, 260 + (index % 5) * 35);
      });
    }

    setEnabled(enabled) {
      if (this.root) this.root.hidden = !enabled;
    }
  }

  window.AmbientBackground = AmbientBackground;
}());
