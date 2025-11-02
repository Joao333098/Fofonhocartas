
// Sistema de partículas mágicas com física
class MagicParticle {
  constructor(x, y, canvas) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 2;
    this.vy = (Math.random() - 0.5) * 2;
    this.life = 1;
    this.decay = Math.random() * 0.01 + 0.005;
    this.size = Math.random() * 3 + 1;
    this.color = this.randomColor();
    this.gravity = 0.02;
    this.friction = 0.98;
  }

  randomColor() {
    const colors = [
      'rgba(255, 215, 0, ',    // Dourado
      'rgba(135, 206, 235, ',  // Azul claro
      'rgba(147, 112, 219, ',  // Roxo
      'rgba(255, 182, 193, '   // Rosa
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  update() {
    // Física: gravidade e fricção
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
    
    // Gradiente radial para efeito de brilho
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

// Sistema de física e renderização
class MagicParticleSystem {
  constructor() {
    this.canvas = document.getElementById('particlesCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.mouse = { x: 0, y: 0 };
    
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
    
    // Seguir cursor
    document.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    // Criar partículas ao passar sobre ícones
    const icons = document.querySelectorAll('.icon-container');
    icons.forEach(icon => {
      icon.addEventListener('mouseenter', (e) => {
        this.burst(e.currentTarget);
      });

      icon.addEventListener('click', (e) => {
        this.explosion(e.currentTarget);
      });
    });
  }

  burst(element) {
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < 15; i++) {
      this.particles.push(new MagicParticle(centerX, centerY, this.canvas));
    }
  }

  explosion(element) {
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < 40; i++) {
      const particle = new MagicParticle(centerX, centerY, this.canvas);
      const angle = (Math.PI * 2 * i) / 40;
      const speed = Math.random() * 3 + 2;
      particle.vx = Math.cos(angle) * speed;
      particle.vy = Math.sin(angle) * speed;
      this.particles.push(particle);
    }
  }

  ambientParticles() {
    // Criar partículas ambientais continuamente
    setInterval(() => {
      if (this.particles.length < 100) {
        const x = Math.random() * this.canvas.width;
        const y = Math.random() * this.canvas.height;
        const particle = new MagicParticle(x, y, this.canvas);
        particle.vx = (Math.random() - 0.5) * 0.5;
        particle.vy = -Math.random() * 0.5 - 0.2; // Subir lentamente
        particle.decay = 0.003;
        this.particles.push(particle);
      }
    }, 200);
  }

  animate() {
    // Limpar canvas com efeito de fade
    this.ctx.fillStyle = 'rgba(26, 26, 46, 0.1)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Atualizar e desenhar partículas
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

// Efeito parallax nos ícones
class ParallaxEffect {
  constructor() {
    this.icons = document.querySelectorAll('.icon-container');
    this.mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    
    document.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.updateParallax();
    });
  }

  updateParallax() {
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    
    this.icons.forEach((icon, index) => {
      const depth = (index + 1) * 0.02;
      const moveX = (this.mouse.x - centerX) * depth;
      const moveY = (this.mouse.y - centerY) * depth;
      
      icon.style.transform = `translate(${moveX}px, ${moveY}px)`;
    });
  }
}

// Efeito de respiração luminosa
class BreathingGlow {
  constructor() {
    this.icons = document.querySelectorAll('.magic-icon');
    this.startBreathing();
  }

  startBreathing() {
    this.icons.forEach((icon, index) => {
      setInterval(() => {
        icon.style.filter = 'drop-shadow(0 0 25px rgba(135, 206, 235, 0.8))';
        setTimeout(() => {
          icon.style.filter = 'drop-shadow(0 0 15px rgba(135, 206, 235, 0.4))';
        }, 1000);
      }, 8000 + index * 500); // Sincronização escalonada
    });
  }
}

// Inicializar sistemas
document.addEventListener('DOMContentLoaded', () => {
  new MagicParticleSystem();
  new ParallaxEffect();
  new BreathingGlow();

  // Sequência de entrada coreografada
  const icons = document.querySelectorAll('.icon-container');
  icons.forEach((icon, index) => {
    icon.style.opacity = '0';
    icon.style.transform = 'translateY(30px)';
    
    setTimeout(() => {
      icon.style.transition = 'opacity 0.6s ease, transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
      icon.style.opacity = '1';
      icon.style.transform = 'translateY(0)';
    }, 400 + index * 400); // 400ms entre cada ícone
  });
});
