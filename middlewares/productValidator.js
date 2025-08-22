// middlewares/productValidator.js
import { body } from 'express-validator';

export const validateProduct = [
  body('name')
    .notEmpty().withMessage('Le nom du produit est requis')
    .isLength({ min: 3 }).withMessage('Le nom doit contenir au moins 3 caractères'),

  body('price')
    .notEmpty().withMessage('Le prix est requis')
    .isFloat({ gt: 0 }).withMessage('Le prix doit être un nombre positif'),

  body('stock')
    .optional()
    .isInt({ min: 0 }).withMessage('Le stock doit être un entier positif'),

  body('category')
    .notEmpty().withMessage('La catégorie est requise')
    .isIn(['électronique', 'vêtements', 'maison', 'Hygiène', 'autre']).withMessage('Catégorie invalide'),

  body('description')
    .notEmpty().withMessage('La description est requise')
    .isLength({ min: 10 }).withMessage('La description doit contenir au moins 10 caractères'),

  body('imageUrl')
    .notEmpty().withMessage("L'URL de l’image est requise")
    .isURL().withMessage("L'URL de l’image doit être valide"),

  body('expirationDate')
    .optional()
    .isISO8601().withMessage("La date d’expiration doit être une date valide"),

  body('stockThreshold')
    .optional()
    .isInt({ min: 0 }).withMessage('Le seuil de stock doit être un entier positif'),
];