/**
 * @swagger
 * tags:
 *   name: Contactos
 *   description: Gestión de contactos
 */

const express = require('express');
const Contacto = require('../models/Contacto');
const { 
  validarContactoId, 
  validarDatosContacto, 
  registrarSolicitud 
} = require('../middleware/validators');

const router = express.Router();

// Aplicar el middleware de registro de solicitudes a todas las rutas
router.use(registrarSolicitud);

/**
 * @swagger
 * /api/contactos:
 *   post:
 *     summary: Crear un nuevo contacto
 *     tags: [Contactos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Contacto'
 *     responses:
 *       201:
 *         description: Contacto creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Contacto'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post('/', validarDatosContacto, async (req, res, next) => {
  try {
    const contacto = await Contacto.create(req.body);
    res.status(201).json({ 
      mensaje: 'Contacto creado exitosamente',
      contacto 
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/contactos:
 *   get:
 *     summary: Obtener todos los contactos
 *     tags: [Contactos]
 *     parameters:
 *       - in: query
 *         name: nombre
 *         schema:
 *           type: string
 *         description: Filtrar contactos por nombre
 *     responses:
 *       200:
 *         description: Lista de contactos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                   description: Número total de contactos
 *                 contactos:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Contacto'
 */
router.get('/', async (req, res, next) => {
  try {
    const { nombre } = req.query;
    const filter = nombre ? { 
      nombre: { $regex: nombre, $options: 'i' } 
    } : {};
    
    const contactos = await Contacto.find(filter).sort({ nombre: 1 });
    
    res.json({ 
      total: contactos.length,
      contactos 
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/contactos/{id}:
 *   get:
 *     summary: Obtener un contacto por ID
 *     tags: [Contactos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del contacto
 *     responses:
 *       200:
 *         description: Detalles del contacto
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Contacto'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/:id', validarContactoId, async (req, res, next) => {
  try {
    const contacto = await Contacto.findById(req.contactoId);
    
    if (!contacto) {
      return res.status(404).json({ 
        error: 'Contacto no encontrado' 
      });
    }
    
    res.json({ contacto });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/contactos/{id}:
 *   put:
 *     summary: Actualizar un contacto existente
 *     tags: [Contactos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del contacto a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Contacto'
 *     responses:
 *       200:
 *         description: Contacto actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Contacto'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.put('/:id', [validarContactoId, validarDatosContacto], async (req, res, next) => {
  try {
    const contacto = await Contacto.findByIdAndUpdate(
      req.contactoId, 
      req.body, 
      { 
        new: true, 
        runValidators: true 
      }
    );

    if (!contacto) {
      return res.status(404).json({ 
        error: 'Contacto no encontrado' 
      });
    }
    
    res.json({ 
      mensaje: 'Contacto actualizado exitosamente',
      contacto 
    });
  } catch (err) {
    next(err);
  }
});

/**
 * @swagger
 * /api/contactos/{id}:
 *   delete:
 *     summary: Eliminar un contacto
 *     tags: [Contactos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del contacto a eliminar
 *     responses:
 *       200:
 *         description: Contacto eliminado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 mensaje:
 *                   type: string
 *                   example: Contacto eliminado exitosamente
 *                 contacto:
 *                   $ref: '#/components/schemas/Contacto'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.delete('/:id', validarContactoId, async (req, res, next) => {
  try {
    const contacto = await Contacto.findByIdAndDelete(req.contactoId);
    
    if (!contacto) {
      return res.status(404).json({ 
        error: 'Contacto no encontrado' 
      });
    }
    
    res.json({ 
      mensaje: 'Contacto eliminado exitosamente',
      contacto 
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
