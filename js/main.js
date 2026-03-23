// main.js 

// Evitar restauración de scroll en recarga: siempre arrancar desde arriba.
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.addEventListener('load', () => {
  window.scrollTo({ top: 0, left: 0 });
  updateActiveSection();
  initAnimations(); // Inicializar animaciones
});
window.addEventListener('beforeunload', () => {
  window.scrollTo(0, 0);
});

// Animaciones on-scroll con IntersectionObserver
function initAnimations() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return; // Respetar preferencias de usuario

  const animateElements = document.querySelectorAll('.animate-on-scroll');

  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = entry.target.style.getPropertyValue('--delay') || '0s';
        setTimeout(() => {
          entry.target.classList.remove('animate-hidden');
          entry.target.classList.add('animate-show');
        }, parseFloat(delay) * 1000);
        observer.unobserve(entry.target); // Animar solo una vez
      }
    });
  }, observerOptions);

  animateElements.forEach(el => observer.observe(el));
}

// This script adds a fixed header effect when the user scrolls down the page.

const header = document.querySelector('header');
const main = document.querySelector('main');
const backToTopBtn = document.getElementById('backToTop');

let userScrolled = false;
window.addEventListener('scroll', () => {
    userScrolled = true;

    if (menuOpen || window.scrollY > 100) {
        header.classList.add('header--fixed');
        main.style.marginTop = '60px';
    } else {
        header.classList.remove('header--fixed');
        main.style.marginTop = '0';
    }

    if (backToTopBtn) {
        if (window.scrollY > 320) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    }

    updateActiveSection();
});

if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// This script adds an active class to the clicked menu item and removes it from the others,
// ping the booking call-to-action button to preserve its style.

const menuItems = document.querySelectorAll(".navigation__item");
const sectionItems = document.querySelectorAll('main section[id]');

function setMenuActive(sectionId) {
    menuItems.forEach(li => {
        const link = li.querySelector('a');
        if (!link) return;

        if (li.classList.contains('booking-button')) {
            li.classList.remove('menu-active');
            return;
        }

        const href = link.getAttribute('href');
        if (href === `#${sectionId}`) {
            li.classList.add('menu-active');
        } else {
            li.classList.remove('menu-active');
        }
    });
}

function updateActiveSection() {
    const midpoint = window.scrollY + window.innerHeight / 2;
    let active = sectionItems[0]?.id || null;
    sectionItems.forEach(section => {
        const top = section.offsetTop;
        const bottom = top + section.offsetHeight;
        if (midpoint >= top && midpoint < bottom) {
            active = section.id;
        }
    });
    if (active) setMenuActive(active);
}

menuItems.forEach(item => {
    item.addEventListener("click", (e) => {
        const isBookingButton = item.classList.contains('booking-button');

        if (!isBookingButton) {
            menuItems.forEach(li => li.classList.remove('menu-active'));
            item.classList.add('menu-active');
        }
    });
});

// Aplicar smooth a cualquier link interno con # (incluyendo hero booking)
const hashLinks = document.querySelectorAll('a[href^="#"]');
hashLinks.forEach(link => {
  link.addEventListener('click', e => {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();

    const isMobileMenuLink = !!link.closest('.mobile-menu__item');
    if (isMobileMenuLink && menuOpen) {
      closeMobileMenu({ restoreScroll: false });
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return;
    }

    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Click en logo/logo-title devuelve al inicio
const siteLogo = document.querySelector('.logo');
const siteTitle = document.querySelector('.logo-title');
const goHome = () => {
  const target = document.querySelector('#inicio');
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};
if (siteLogo) siteLogo.addEventListener('click', goHome);
if (siteTitle) siteTitle.addEventListener('click', goHome);

// Mobile menu toggle
const hamburgerBtn = document.getElementById('hamburgerBtn');
const mobileMenu = document.getElementById('mobileMenu');
let menuOpen = false;
let scrollPosition = 0;

// Función para bloquear scroll del body (técnica más robusta)
function lockBodyScroll() {
  scrollPosition = window.pageYOffset;
  document.body.style.position = 'fixed';
  document.body.style.top = `-${scrollPosition}px`;
  document.body.style.width = '100%';
  document.body.style.overflow = 'hidden';
}

// Función para restaurar scroll del body
function unlockBodyScroll(restoreScroll = true) {
  document.body.style.position = '';
  document.body.style.top = '';
  document.body.style.width = '';
  document.body.style.overflow = '';
  if (restoreScroll) {
    window.scrollTo(0, scrollPosition);
  }
}

// Función para remover header--fixed según scroll position
function shouldRemoveHeaderFixed() {
  return window.scrollY <= 100;
}

// Función para cerrar menú con todos los efectos
function closeMobileMenu({ restoreScroll = true } = {}) {
  menuOpen = false;
  mobileMenu.classList.remove('active');
  const icon = hamburgerBtn.querySelector('i');
  icon.classList.remove('fa-x');
  icon.classList.add('fa-bars');
  unlockBodyScroll(restoreScroll);
  
  // Remover header--fixed solo si no está en scroll position > 100
  if (shouldRemoveHeaderFixed() && header) {
    header.classList.remove('header--fixed');
  }
}

if (hamburgerBtn) {
  hamburgerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    menuOpen = !menuOpen;
    mobileMenu.classList.toggle('active', menuOpen);
    
    // Cambiar icono del botón
    const icon = hamburgerBtn.querySelector('i');
    if (menuOpen) {
      icon.classList.remove('fa-bars');
      icon.classList.add('fa-x');
      // Agregar header--fixed al abrir menú (asegurarse de que header existe)
      if (header) {
        header.classList.add('header--fixed');
      }
      // Bloquear scroll del body
      lockBodyScroll();
    } else {
      closeMobileMenu();
    }
  });
}

// Cerrar menú cuando se hace click en un enlace
const mobileMenuLinks = document.querySelectorAll('.mobile-menu__item a');
mobileMenuLinks.forEach(link => {
  link.addEventListener('click', () => {
    if (menuOpen) {
      closeMobileMenu({ restoreScroll: false });
    }
  });
});

// Cerrar menú cuando se hace click fuera de él con todos los efectos
document.addEventListener('click', (e) => {
  const isClickInsideMenu = mobileMenu.contains(e.target);
  const isClickOnButton = hamburgerBtn.contains(e.target);
  
  if (!isClickInsideMenu && !isClickOnButton && menuOpen) {
    closeMobileMenu();
  }
});


// Formulario de reserva funcional (simulado/log local)
const bookingForm = document.getElementById('bookingForm');
const bookingStatus = document.getElementById('bookingStatus');

// Validación en tiempo real para formulario
const formGroups = document.querySelectorAll('.form-group');
const validationMessages = {};

function validateField(field, value) {
    const id = field.id;
    let message = '';

    switch (id) {
        case 'name':
            if (!value.trim()) message = 'El nombre es obligatorio.';
            else if (value.length < 2) message = 'El nombre debe tener al menos 2 caracteres.';
            break;
        case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!value.trim()) message = 'El correo electrónico es obligatorio.';
            else if (!emailRegex.test(value)) message = 'Ingresa un correo electrónico válido.';
            break;
        case 'phone':
            const phoneRegex = /^\+?[\d\s\-\(\)]{7,15}$/;
            if (!value.trim()) message = 'El teléfono es obligatorio.';
            else if (!phoneRegex.test(value)) message = 'Ingresa un número de teléfono válido.';
            break;
        case 'service':
            if (!value) message = 'Selecciona un servicio.';
            break;
        case 'date':
            if (!value) message = 'Selecciona una fecha.';
            else {
                const selectedDate = new Date(value);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                if (selectedDate < today) message = 'La fecha debe ser futura.';
            }
            break;
        case 'time':
            if (!value) message = 'Selecciona una hora.';
            break;
        case 'notes':
            if (value.length > 500) message = 'Las notas no pueden exceder 500 caracteres.';
            break;
    }

    validationMessages[id] = message;
    updateFieldFeedback(field, message);
}

function updateFieldFeedback(field, message) {
    let feedbackEl = field.parentElement.querySelector('.field-feedback');
    if (!feedbackEl) {
        feedbackEl = document.createElement('span');
        feedbackEl.className = 'field-feedback';
        feedbackEl.style.color = '#ff6b6b';
        feedbackEl.style.fontSize = '0.85rem';
        feedbackEl.style.marginTop = '0.25rem';
        feedbackEl.style.display = 'block';
        field.parentElement.appendChild(feedbackEl);
    }
    feedbackEl.textContent = message;
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
}

formGroups.forEach(group => {
    const input = group.querySelector('input, select, textarea');
    if (input) {
        input.addEventListener('blur', () => validateField(input, input.value));
        input.addEventListener('input', () => {
            if (validationMessages[input.id]) validateField(input, input.value);
        });
    }
});

if (bookingForm) {
  bookingForm.addEventListener('submit', function (event) {
    event.preventDefault();

    // Validar todos los campos antes de enviar
    let isValid = true;
    formGroups.forEach(group => {
        const input = group.querySelector('input, select, textarea');
        if (input) {
            validateField(input, input.value);
            if (validationMessages[input.id]) isValid = false;
        }
    });

    if (!isValid) {
        bookingStatus.textContent = 'Corrige los errores antes de enviar.';
        bookingStatus.style.color = '#ff6b6b';
        return;
    }

    // Simular envío con loading
    const submitBtn = bookingForm.querySelector('button[type="submit"]');
    submitBtn.classList.add('btn--loading');
    submitBtn.textContent = 'Enviando...';

    // Simular delay de envío
    setTimeout(() => {
        const formData = new FormData(bookingForm);
        const bookingData = {
          name: formData.get('name'),
          email: formData.get('email'),
          phone: formData.get('phone'),
          service: formData.get('service'),
          date: formData.get('date'),
          time: formData.get('time'),
          notes: formData.get('notes')
        };

        console.log('Reserva solicitada:', bookingData);
        bookingStatus.textContent = '¡Reserva recibida! Te contactaremos en breve para confirmar.';
        bookingStatus.style.color = '#b8ffc7';
        bookingForm.reset();

        // Limpiar mensajes de validación
        Object.keys(validationMessages).forEach(key => {
            validationMessages[key] = '';
            const field = document.getElementById(key);
            if (field) updateFieldFeedback(field, '');
        });

        // Remover loading
        submitBtn.classList.remove('btn--loading');
        submitBtn.textContent = 'Enviar reserva';

        setTimeout(() => {
          bookingStatus.textContent = '';
        }, 7000);
    }, 2000); // Simular 2s de envío
  });
}


