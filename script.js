// Particle Canvas
const canvas = document.getElementById('particle-canvas');
let ctx;
let particles = [];
let animationId;

if (canvas) {
    ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.speedY = Math.random() * 0.5 - 0.25;
            this.opacity = Math.random() * 0.5 + 0.2;
            this.color = Math.random() > 0.5 ? 'rgba(0, 212, 255, ' : 'rgba(255, 0, 102, ';
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            if (this.x > canvas.width) this.x = 0;
            if (this.x < 0) this.x = canvas.width;
            if (this.y > canvas.height) this.y = 0;
            if (this.y < 0) this.y = canvas.height;
        }

        draw() {
            ctx.fillStyle = this.color + this.opacity + ')';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        const particleCount = Math.floor((canvas.width * canvas.height) / 15000);
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
            
            // Connect nearby particles
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 120) {
                    ctx.strokeStyle = `rgba(0, 212, 255, ${0.1 * (1 - distance / 120)})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        
        animationId = requestAnimationFrame(animateParticles);
    }

    initParticles();
    animateParticles();

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initParticles();
    });
}

// Magnetic Cursor - 모든 화면에서 표시
const cursor = document.querySelector('.magnetic-cursor');
const cursorDot = document.querySelector('.cursor-dot');

// 초기 위치를 화면 중앙으로 설정
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let cursorX = mouseX;
let cursorY = mouseY;

// 커서 초기화 및 표시
if (cursor) {
    cursor.style.left = cursorX + 'px';
    cursor.style.top = cursorY + 'px';
    cursor.style.display = 'block';
    cursor.style.opacity = '1';
    cursor.style.visibility = 'visible';
}

if (cursorDot) {
    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top = mouseY + 'px';
    cursorDot.style.display = 'block';
    cursorDot.style.opacity = '1';
    cursorDot.style.visibility = 'visible';
}

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    if (cursorDot) {
        cursorDot.style.left = mouseX + 'px';
        cursorDot.style.top = mouseY + 'px';
    }
});

let magneticOffsetX = 0;
let magneticOffsetY = 0;

function animateCursor() {
    // 기본 커서 위치 업데이트
    cursorX += (mouseX - cursorX) * 0.12;
    cursorY += (mouseY - cursorY) * 0.12;
    
    // Magnetic 오프셋을 부드럽게 보간
    magneticOffsetX += (0 - magneticOffsetX) * 0.15;
    magneticOffsetY += (0 - magneticOffsetY) * 0.15;
    
    if (cursor) {
        cursor.style.left = (cursorX + magneticOffsetX) + 'px';
        cursor.style.top = (cursorY + magneticOffsetY) + 'px';
    }
    
    requestAnimationFrame(animateCursor);
}

// 모든 화면 크기에서 커서 활성화
animateCursor();

const hoverElements = document.querySelectorAll('a, button, .work-card, .contact-card, .grid-cell');
hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
        if (cursor) cursor.classList.add('hover');
    });
    el.addEventListener('mouseleave', () => {
        if (cursor) {
            cursor.classList.remove('hover');
        }
        // Magnetic 오프셋 초기화
        magneticOffsetX = 0;
        magneticOffsetY = 0;
    });
    
    el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        const deltaX = e.clientX - centerX;
        const deltaY = e.clientY - centerY;
        
        // work-card의 경우 약한 magnetic 효과만 적용
        if (el.classList.contains('work-card')) {
            magneticOffsetX = deltaX * 0.15;
            magneticOffsetY = deltaY * 0.15;
        } else {
            magneticOffsetX = deltaX * 0.2;
            magneticOffsetY = deltaY * 0.2;
        }
    });
});

// Nav Indicator
const navLinks = document.querySelectorAll('.nav-link');
const navIndicator = document.querySelector('.nav-indicator');

navLinks.forEach(link => {
    link.addEventListener('mouseenter', () => {
        const rect = link.getBoundingClientRect();
        const navRect = document.querySelector('.nav-inner').getBoundingClientRect();
        const left = rect.left - navRect.left;
        const width = rect.width;
        
        if (navIndicator) {
            navIndicator.style.left = left + 'px';
            navIndicator.style.width = width + 'px';
        }
    });
});

// Nav Link Active State
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Smooth Scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Hero Title Glitch Effect - Enhanced
const glitchTexts = document.querySelectorAll('.glitch-text');
glitchTexts.forEach((text, index) => {
    setTimeout(() => {
        text.style.opacity = '1';
        text.style.transform = 'translateY(0)';
    }, 500 + index * 300);
    
    // Random glitch trigger
    setInterval(() => {
        if (Math.random() > 0.7) {
            text.style.animation = 'none';
            setTimeout(() => {
                text.style.animation = '';
            }, 10);
        }
    }, 3000);
});

// Hero Description Animation
const heroDescription = document.querySelector('.hero-description');
if (heroDescription) {
    setTimeout(() => {
        heroDescription.classList.add('visible');
    }, 2000);
}

// Grid Cells Animation
const gridCells = document.querySelectorAll('.grid-cell');
gridCells.forEach((cell, index) => {
    setTimeout(() => {
        cell.classList.add('visible');
    }, 1500 + index * 100);
    
    const rotationSpeed = 12 + (index * 2);
    const rotationDelay = index * 0.3;
    cell.style.animationDuration = `${rotationSpeed}s`;
    cell.style.animationDelay = `${rotationDelay}s`;
    
    // 강화된 호버 효과
    cell.addEventListener('mouseenter', () => {
        cell.classList.add('cursor-hover');
        
        const colors = [
            'linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(139, 92, 246, 0.2))',
            'linear-gradient(135deg, rgba(255, 0, 102, 0.2), rgba(0, 212, 255, 0.2))',
            'linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(255, 0, 102, 0.2))',
            'linear-gradient(135deg, rgba(0, 255, 136, 0.2), rgba(0, 212, 255, 0.2))',
            'linear-gradient(135deg, rgba(255, 215, 0, 0.2), rgba(255, 0, 102, 0.2))',
            'linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(0, 255, 136, 0.2))'
        ];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        cell.style.background = randomColor;
        cell.style.borderColor = 'rgba(0, 212, 255, 0.8)';
        cell.style.boxShadow = '0 0 30px rgba(0, 212, 255, 0.5), 0 0 60px rgba(139, 92, 246, 0.3)';
        cell.style.transform = 'scale(1.15) rotate(0deg)';
        
        // 주변 박스에도 약한 효과
        const allCells = Array.from(gridCells);
        const currentIndex = allCells.indexOf(cell);
        const neighbors = [
            currentIndex - 1, // 왼쪽
            currentIndex + 1, // 오른쪽
            currentIndex - 3, // 위
            currentIndex + 3, // 아래
        ];
        
        neighbors.forEach(neighborIndex => {
            if (neighborIndex >= 0 && neighborIndex < allCells.length) {
                const neighbor = allCells[neighborIndex];
                neighbor.style.transform = `scale(1.05)`;
                neighbor.style.boxShadow = '0 0 20px rgba(0, 212, 255, 0.3)';
            }
        });
    });
    
    cell.addEventListener('mousemove', (e) => {
        if (cell.classList.contains('cursor-hover')) {
            const rect = cell.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;
            
            cell.style.transform = `scale(1.2) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        }
    });
    
    cell.addEventListener('mouseleave', () => {
        cell.classList.remove('cursor-hover');
        cell.style.background = '';
        cell.style.borderColor = '';
        cell.style.boxShadow = '';
        cell.style.transform = '';
        
        // 주변 박스 효과 제거
        gridCells.forEach(c => {
            if (c !== cell) {
                c.style.transform = '';
                c.style.boxShadow = '';
            }
        });
    });
});

// Number Counter Animation
const statValues = document.querySelectorAll('.stat-value');
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
            const target = parseInt(entry.target.getAttribute('data-target'));
            const duration = 2000;
            const increment = target / (duration / 16);
            let current = 0;
            
            const updateCounter = () => {
                current += increment;
                if (current < target) {
                    entry.target.textContent = Math.floor(current);
                    requestAnimationFrame(updateCounter);
                } else {
                    entry.target.textContent = target;
                    entry.target.classList.add('counted');
                }
            };
            
            updateCounter();
        }
    });
}, { threshold: 0.5 });

statValues.forEach(stat => {
    statsObserver.observe(stat);
});

// Section Title Animation
const sectionTitles = document.querySelectorAll('.section-title');
sectionTitles.forEach(title => {
    const titleObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const words = entry.target.querySelectorAll('.title-word');
                words.forEach((word, index) => {
                    setTimeout(() => {
                        word.classList.add('visible');
                    }, index * 150);
                });
            }
        });
    }, { threshold: 0.3 });
    
    titleObserver.observe(title);
});

// Work Cards Animation
const workCards = document.querySelectorAll('.work-card');
const workObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.classList.add('visible');
            }, index * 150);
        }
    });
}, { threshold: 0.2 });

workCards.forEach(card => {
    workObserver.observe(card);
});

// Work Card 3D Effect
workCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / 30;
        const rotateY = (centerX - x) / 30;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
});

// About Text Animation
const aboutTexts = document.querySelectorAll('.about-text p');
aboutTexts.forEach((text, index) => {
    const textObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 200);
            }
        });
    }, { threshold: 0.3 });
    
    textObserver.observe(text);
});

// Skills Animation
const skillCards = document.querySelectorAll('.skill-card');
const skillsObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.classList.add('visible');
                
                const skillFill = entry.target.querySelector('.skill-fill');
                const progress = skillFill.getAttribute('data-progress');
                
                skillFill.style.width = progress + '%';
            }, index * 100);
        }
    });
}, { threshold: 0.3 });

skillCards.forEach(card => {
    skillsObserver.observe(card);
});

// Skill Card Hover Effect
skillCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateX(15px)';
        card.style.backgroundColor = 'rgba(0, 0, 0, 0.02)';
        card.style.paddingLeft = '10px';
        card.style.borderLeft = '3px solid var(--accent)';
        
        const fill = card.querySelector('.skill-fill');
        if (fill) {
            fill.style.boxShadow = '0 0 20px rgba(255, 0, 102, 0.4)';
        }
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.backgroundColor = '';
        card.style.paddingLeft = '';
        card.style.borderLeft = '';
        
        const fill = card.querySelector('.skill-fill');
        if (fill) {
            fill.style.boxShadow = '';
        }
    });
});

// Contact Cards Animation
const contactCards = document.querySelectorAll('.contact-card');
const contactObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.classList.add('visible');
            }, index * 150);
        }
    });
}, { threshold: 0.2 });

contactCards.forEach(card => {
    contactObserver.observe(card);
});

// Contact Card Magnetic Effect
contactCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const moveX = (x - centerX) / 15;
        const moveY = (y - centerY) / 15;
        
        card.style.transform = `translate(${moveX}px, ${moveY}px) translateY(-10px) scale(1.02)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'translate(0, 0) translateY(0) scale(1)';
    });
});

// Title Char Glitch Effect
titleChars.forEach(char => {
    setInterval(() => {
        if (Math.random() > 0.97 && char.classList.contains('visible')) {
            char.style.transform = `translateY(${Math.random() * 8 - 4}px) translateX(${Math.random() * 8 - 4}px) rotateZ(${Math.random() * 10 - 5}deg)`;
            char.style.opacity = '0.7';
            char.style.textShadow = `2px 2px 0 var(--accent), -2px -2px 0 var(--accent-blue)`;
            
            setTimeout(() => {
                char.style.transform = '';
                char.style.opacity = '';
                char.style.textShadow = '';
            }, 150);
        }
    }, 3000);
});

// Button Magnetic Effect
const magneticButtons = document.querySelectorAll('.btn-magnetic');
magneticButtons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const moveX = (x - centerX) / 10;
        const moveY = (y - centerY) / 10;
        
        btn.style.transform = `translate(${moveX}px, ${moveY}px)`;
    });
    
    btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0, 0)';
    });
});

// Parallax Effect
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    
    // Parallax for grid
    const visualGrid = document.querySelector('.visual-grid');
    if (visualGrid && scrolled < window.innerHeight) {
        visualGrid.style.transform = `translateY(${scrolled * 0.2}px) rotate(${scrolled * 0.05}deg)`;
    }
});

// Nav Link Text Animation
navLinks.forEach(link => {
    const text = link.textContent;
    link.innerHTML = `<span>${text}</span>`;
});

// Logo Shape Animation
const logoShape = document.querySelector('.logo-shape');
if (logoShape) {
    logoShape.addEventListener('mouseenter', () => {
        logoShape.style.transform = 'scale(1.5) rotate(180deg)';
        logoShape.style.backgroundColor = 'var(--accent-blue)';
    });
    
    logoShape.addEventListener('mouseleave', () => {
        logoShape.style.transform = '';
        logoShape.style.backgroundColor = '';
    });
}

// Section Number Hover Effect
const sectionNums = document.querySelectorAll('.section-num');
sectionNums.forEach(num => {
    num.addEventListener('mouseenter', () => {
        num.style.transform = 'scale(1.3) rotate(5deg)';
        num.style.color = 'var(--accent-blue)';
    });
    
    num.addEventListener('mouseleave', () => {
        num.style.transform = '';
        num.style.color = '';
    });
});

// Current Year
document.getElementById('current-year').textContent = new Date().getFullYear();

// Work Card Image Parallax
workCards.forEach(card => {
    const imageBg = card.querySelector('.image-bg');
    
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const moveX = (x - centerX) / 20;
        const moveY = (y - centerY) / 20;
        
        if (imageBg) {
            imageBg.style.transform = `scale(1.1) translate(${moveX}px, ${moveY}px)`;
        }
    });
    
    card.addEventListener('mouseleave', () => {
        if (imageBg) {
            imageBg.style.transform = 'scale(1) translate(0, 0)';
        }
    });
});

// Contact Card Icon Rotation
contactCards.forEach(card => {
    const icon = card.querySelector('.card-icon');
    
    card.addEventListener('mouseenter', () => {
        if (icon) {
            icon.style.transform = 'rotate(360deg) scale(1.1)';
        }
    });
    
    card.addEventListener('mouseleave', () => {
        if (icon) {
            icon.style.transform = '';
        }
    });
});

// Info Link Animation
const infoLinks = document.querySelectorAll('.info-link');
infoLinks.forEach(link => {
    link.addEventListener('mouseenter', () => {
        const svg = link.querySelector('svg');
        if (svg) {
            svg.style.transform = 'translate(5px, -5px) rotate(45deg)';
        }
    });
    
    link.addEventListener('mouseleave', () => {
        const svg = link.querySelector('svg');
        if (svg) {
            svg.style.transform = '';
        }
    });
});

// Mobile Menu Toggle
const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
const navMenu = document.querySelector('.nav-menu');

if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', () => {
        mobileMenuToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    });
}

// Close mobile menu when clicking on a link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
            mobileMenuToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
});

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768) {
        if (!navMenu.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
            mobileMenuToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        mobileMenuToggle.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
    }
});

