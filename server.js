const express = require('express');
const session = require('express-session');
const path = require('path');
const fs = require('fs');
const { metricsMiddleware, getMetrics } = require('./middleware/metrics');
const { cacheMiddleware } = require('./middleware/cache');
const authRoutes = require('./routes/auth');
const uploadRoutes = require('./routes/upload');
const commentsRoutes = require('./routes/comments');

const app = express();

// Crear carpeta uploads si no existe
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middlewares básicos
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Sesiones
app.use(session({
  secret: 'tu-secreto-super-seguro-cambialo',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

// Métricas
app.use(metricsMiddleware);

// Rutas API
app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/comments', commentsRoutes);

// Aplicar caché a productos
app.use('/api/productos', cacheMiddleware(300));

// Ruta de métricas
app.get('/api/metrics', (req, res) => {
  res.json(getMetrics());
});

// Datos de ejemplo
const productos = [
  { id: 1, nombre: 'Laptop', precio: 999, categoria: 'Electrónica' },
  { id: 2, nombre: 'Mouse', precio: 25, categoria: 'Accesorios' },
  { id: 3, nombre: 'Teclado', precio: 75, categoria: 'Accesorios' }
];

// Rutas básicas
app.get('/', (req, res) => {
  res.send('<h1>Bienvenido a Mi Tienda</h1><a href="/productos">Ver Productos</a>');
});

app.get('/api/productos', (req, res) => {
  res.json(productos);
});

app.get('/api/productos/:id', (req, res) => {
  const producto = productos.find(p => p.id === parseInt(req.params.id));
  if (producto) {
    res.json(producto);
  } else {
    res.status(404).json({ error: 'Producto no encontrado' });
  }
});

// Rutas HTML
app.get('/productos', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Productos - Mi Tienda</title>
      <link rel="stylesheet" href="/css/styles.css">
    </head>
    <body>
      <header>
        <nav>
          <div class="nav-container">
            <h1>🛍️ Mi Tienda</h1>
            <ul>
              <li><a href="/">Inicio</a></li>
              <li><a href="/productos">Productos</a></li>
              <li><a href="/login">Login</a></li>
            </ul>
          </div>
        </nav>
      </header>
      <main>
        <h2>Nuestros Productos</h2>
        <div class="productos-grid" id="productos-grid"></div>
      </main>
      <script>
        fetch('/api/productos')
          .then(res => res.json())
          .then(productos => {
            const grid = document.getElementById('productos-grid');
            grid.innerHTML = productos.map(p => \`
              <div class="producto-card">
                <h3>\${p.nombre}</h3>
                <p class="precio">$\${p.precio}</p>
                <span class="categoria">\${p.categoria}</span>
                <a href="/productos/\${p.id}" class="btn-primary">Ver Detalles</a>
              </div>
            \`).join('');
          });
      </script>
    </body>
    </html>
  `);
});

app.get('/productos/:id', (req, res) => {
  const id = req.params.id;
  res.send(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Producto - Mi Tienda</title>
      <link rel="stylesheet" href="/css/styles.css">
    </head>
    <body>
      <header>
        <nav>
          <div class="nav-container">
            <h1>🛍️ Mi Tienda</h1>
            <ul>
              <li><a href="/">Inicio</a></li>
              <li><a href="/productos">Productos</a></li>
            </ul>
          </div>
        </nav>
      </header>
      <main>
        <div id="producto-detalle"></div>
        <div id="comentarios-section" style="margin-top: 2rem;">
          <h3>Comentarios</h3>
          <div id="comentarios-container"></div>
          <form id="comment-form" style="margin-top: 1rem;">
            <textarea name="texto" placeholder="Escribe un comentario..." required style="width: 100%; padding: 0.5rem;"></textarea>
            <button type="submit" class="btn-primary" style="margin-top: 0.5rem;">Enviar</button>
          </form>
        </div>
      </main>
      <script>
        const productoId = ${id};
        
        // Cargar producto
        fetch('/api/productos/' + productoId)
          .then(res => res.json())
          .then(producto => {
            document.getElementById('producto-detalle').innerHTML = \`
              <div class="producto-detalle">
                <h2>\${producto.nombre}</h2>
                <p class="precio">$\${producto.precio}</p>
                <p class="categoria">Categoría: \${producto.categoria}</p>
                <a href="/productos" class="btn-secondary">← Volver</a>
              </div>
            \`;
          });
        
        // Cargar comentarios
        function cargarComentarios() {
          fetch('/api/comments/producto/' + productoId)
            .then(res => res.json())
            .then(comments => {
              document.getElementById('comentarios-container').innerHTML = 
                comments.length ? comments.map(c => \`
                  <div class="comentario" style="background: #f0f0f0; padding: 1rem; margin: 0.5rem 0; border-radius: 4px;">
                    <strong>\${c.autor}</strong>
                    <p>\${c.texto}</p>
                    <small>\${new Date(c.fecha).toLocaleString()}</small>
                  </div>
                \`).join('') : '<p>No hay comentarios aún</p>';
            });
        }
        cargarComentarios();
        
        // Enviar comentario
        document.getElementById('comment-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const formData = new FormData(e.target);
          
          const res = await fetch('/api/comments/producto/' + productoId, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ texto: formData.get('texto') })
          });
          
          if (res.ok) {
            e.target.reset();
            cargarComentarios();
          } else {
            alert('Debes iniciar sesión para comentar');
          }
        });
      </script>
    </body>
    </html>
  `);
});

app.get('/login', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Login - Mi Tienda</title>
      <link rel="stylesheet" href="/css/styles.css">
    </head>
    <body>
      <header>
        <nav>
          <div class="nav-container">
            <h1>🛍️ Mi Tienda</h1>
            <ul>
              <li><a href="/">Inicio</a></li>
              <li><a href="/productos">Productos</a></li>
            </ul>
          </div>
        </nav>
      </header>
      <main>
        <div style="max-width: 400px; margin: 2rem auto; background: white; padding: 2rem; border-radius: 8px;">
          <h2>Iniciar Sesión</h2>
          <form id="login-form">
            <div style="margin-bottom: 1rem;">
              <label>Usuario:</label>
              <input type="text" name="username" required style="width: 100%; padding: 0.5rem;">
            </div>
            <div style="margin-bottom: 1rem;">
              <label>Contraseña:</label>
              <input type="password" name="password" required style="width: 100%; padding: 0.5rem;">
            </div>
            <button type="submit" class="btn-primary">Entrar</button>
          </form>
          <p style="margin-top: 1rem;">Usuario demo: <strong>admin</strong> / Contraseña: <strong>admin123</strong></p>
        </div>
      </main>
      <script>
        document.getElementById('login-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const formData = new FormData(e.target);
          
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(Object.fromEntries(formData))
          });
          
          if (res.ok) {
            alert('Login exitoso');
            window.location.href = '/productos';
          } else {
            alert('Credenciales incorrectas');
          }
        });
      </script>
    </body>
    </html>
  `);
});

// Exportar app para tests
module.exports = app;

// Solo iniciar servidor si no estamos en tests
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  });
}