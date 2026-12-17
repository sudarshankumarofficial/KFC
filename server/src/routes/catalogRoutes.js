import { Router } from 'express';
import {
  listCategories,
  listStores,
  validatePromo,
  validatePromoSchema,
} from '../controllers/catalogController.js';
import { validate } from '../middleware/validate.js';

export const categoryRouter = Router();
categoryRouter.get('/', listCategories);

export const storeRouter = Router();
storeRouter.get('/', listStores);

export const promoRouter = Router();
promoRouter.post('/validate', validate(validatePromoSchema), validatePromo);
