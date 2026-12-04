import { Router } from 'express'
import { authenticate } from '../middleware/authenticate.middleware.js'
import { requireAdmin } from '../middleware/requireAdmin.middleware.js'
import {
  getLearningTrailHandler,
  saveLearningTrailHandler,
} from '../controllers/learningTrail.controller.js'

export const learningTrailRouter = Router()

learningTrailRouter.get('/', getLearningTrailHandler)
learningTrailRouter.put('/', authenticate, requireAdmin, saveLearningTrailHandler)
