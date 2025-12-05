// public/js/app.js
document.addEventListener('DOMContentLoaded', function() {
  console.log('🚀 Aplicación web cargada');

  // Funcionalidad básica del frontend
  const botonesProductos = document.querySelectorAll('.producto-card a');
  
  botonesProductos.forEach(boton => {
    boton.addEventListener('click', function(e) {
      console.log('Navegando a:', this.href);
    });
  });

  // Mostrar mensaje de bienvenida
  if (window.location.pathname === '/') {
    setTimeout(() => {
      console.log('🎉 ¡Bienvenido a Mi Tienda!');
    }, 1000);
  }

  // Lazy loading básico para imágenes (simulado)
  const imagenes = document.querySelectorAll('img[data-src]');
  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.classList.remove('lazy');
        imageObserver.unobserve(img);
      }
    });
  });

  imagenes.forEach(img => imageObserver.observe(img));
});

// Sistema de autenticación en el frontend
const authForm = document.getElementById('auth-form');
if (authForm) {
  authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(authForm);
    const data = Object.fromEntries(formData);
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (response.ok) {
        alert('Login exitoso');
        window.location.href = '/';
      } else {
        alert('Error en login');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  });
}

// Sistema de comentarios
async function cargarComentarios(productoId) {
  const response = await fetch(`/api/comments/producto/${productoId}`);
  const comments = await response.json();
  
  const container = document.getElementById('comentarios-container');
  if (container) {
    container.innerHTML = comments.map(c => `
      <div class="comentario">
        <strong>${c.autor}</strong>
        <p>${c.texto}</p>
        <small>${new Date(c.fecha).toLocaleString()}</small>
      </div>
    `).join('');
  }
}

// Subir imagen de producto
const uploadForm = document.getElementById('upload-form');
if (uploadForm) {
  uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(uploadForm);
    const productoId = uploadForm.dataset.productoId;
    
    try {
      const response = await fetch(`/api/upload/producto/${productoId}`, {
        method: 'POST',
        body: formData
      });
      
      if (response.ok) {
        alert('Imagen subida exitosamente');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  });
}