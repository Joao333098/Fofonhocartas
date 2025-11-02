// Sistema de partículas mágicas
class MagicParticle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 4;
    this.vy = (Math.random() - 0.5) * 4 - 1;
    this.life = 1;
    this.decay = Math.random() * 0.015 + 0.01;
    this.size = Math.random() * 4 + 2;
    this.color = this.randomColor();
    this.gravity = 0.05;
    this.friction = 0.99;
  }

  randomColor() {
    const colors = [
      'rgba(255, 215, 0, ',    // Dourado
      'rgba(255, 105, 180, ',  // Rosa
      'rgba(135, 206, 235, ',  // Azul claro
      'rgba(255, 255, 255, '   // Branco
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  update() {
    this.vy += this.gravity;
    this.vx *= this.friction;
    this.vy *= this.friction;

    this.x += this.vx;
    this.y += this.vy;
    this.life -= this.decay;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.life;

    const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
    gradient.addColorStop(0, this.color + '1)');
    gradient.addColorStop(0.5, this.color + '0.5)');
    gradient.addColorStop(1, this.color + '0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  isDead() {
    return this.life <= 0;
  }
}

class MagicParticleSystem {
  constructor() {
    this.canvas = document.getElementById('particlesCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];

    this.resize();
    this.setupEvents();
    this.animate();
    this.ambientParticles();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  setupEvents() {
    window.addEventListener('resize', () => this.resize());
  }

  createExplosion(x, y, count = 50) {
    for (let i = 0; i < count; i++) {
      const particle = new MagicParticle(x, y);
      const angle = (Math.PI * 2 * i) / count;
      const speed = Math.random() * 5 + 3;
      particle.vx = Math.cos(angle) * speed;
      particle.vy = Math.sin(angle) * speed;
      this.particles.push(particle);
    }
  }

  ambientParticles() {
    setInterval(() => {
      if (this.particles.length < 10) {
        const x = Math.random() * this.canvas.width;
        const y = this.canvas.height + 10;
        const particle = new MagicParticle(x, y);
        particle.vy = -Math.random() * 2 - 1;
        particle.vx = (Math.random() - 0.5) * 1;
        particle.decay = 0.005;
        this.particles.push(particle);
      }
    }, 500);
  }

  animate() {
    this.ctx.fillStyle = 'rgba(15, 12, 41, 0.1)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.update();
      particle.draw(this.ctx);

      if (particle.isDead()) {
        this.particles.splice(i, 1);
      }
    }

    requestAnimationFrame(() => this.animate());
  }
}

// Sistema de abertura da carta
class EnvelopeController {
  constructor() {
    this.envelopeContainer = document.getElementById('envelopeContainer');
    this.openedEnvelope = document.getElementById('openedEnvelope');
    this.isOpened = false;

    this.setupEvents();
  }

  setupEvents() {
    this.envelopeContainer.addEventListener('click', () => {
      if (!this.isOpened) {
        this.openEnvelope();
      }
    });
  }

  openEnvelope() {
    this.isOpened = true;

    // Explosão de partículas
    const rect = this.envelopeContainer.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    particleSystem.createExplosion(centerX, centerY, 20);

    // Esconder carta fechada
    this.envelopeContainer.classList.add('hidden');

    // Mostrar carta aberta após um delay
    setTimeout(() => {
      this.envelopeContainer.style.display = 'none';
      this.openedEnvelope.classList.add('active');

      // Partículas ao redor do papel
      setTimeout(() => {
        this.createPaperParticles();
      }, 2000);
    }, 800);
  }

  createPaperParticles() {
    const interval = setInterval(() => {
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const angle = Math.random() * Math.PI * 2;
      const radius = 250 + Math.random() * 50;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;

      const particle = new MagicParticle(x, y);
      particle.vx = (centerX - x) * 0.02;
      particle.vy = (centerY - y) * 0.02;
      particle.decay = 0.008;
      particleSystem.particles.push(particle);
    }, 100);

    setTimeout(() => clearInterval(interval), 3000);
  }
}

// Inicializar sistemas
let particleSystem;
let envelopeController;

document.addEventListener('DOMContentLoaded', () => {
  particleSystem = new MagicParticleSystem();
  envelopeController = new EnvelopeController();

  // Animação inicial de entrada
  const envelopeContainer = document.getElementById('envelopeContainer');
  envelopeContainer.style.opacity = '0';
  envelopeContainer.style.transform = 'scale(0.5)';

  setTimeout(() => {
    envelopeContainer.style.transition = 'opacity 1s ease, transform 1s cubic-bezier(0.34, 1.56, 0.64, 1)';
    envelopeContainer.style.opacity = '1';
    envelopeContainer.style.transform = 'scale(1)';
  }, 300);
});