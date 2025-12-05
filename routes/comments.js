const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');

// Base de datos simulada de comentarios
const comments = new Map();

router.get('/producto/:id', (req, res) => {
  const productComments = comments.get(req.params.id) || [];
  res.json(productComments);
});

router.post('/producto/:id', requireAuth, (req, res) => {
  const { texto } = req.body;
  const productoId = req.params.id;
  
  if (!texto || texto.trim().length === 0) {
    return res.status(400).json({ error: 'Comentario vacío' });
  }

  const comment = {
    id: Date.now(),
    texto,
    autor: req.session.userId,
    fecha: new Date().toISOString(),
    productoId
  };

  if (!comments.has(productoId)) {
    comments.set(productoId, []);
  }
  comments.get(productoId).push(comment);

  res.json({ message: 'Comentario añadido', comment });
});

router.delete('/:commentId', requireAuth, (req, res) => {
  const { commentId } = req.params;
  let deleted = false;

  comments.forEach((productComments, productoId) => {
    const index = productComments.findIndex(c => c.id === parseInt(commentId));
    if (index !== -1 && productComments[index].autor === req.session.userId) {
      productComments.splice(index, 1);
      deleted = true;
    }
  });

  if (deleted) {
    res.json({ message: 'Comentario eliminado' });
  } else {
    res.status(404).json({ error: 'Comentario no encontrado' });
  }
});

module.exports = router;