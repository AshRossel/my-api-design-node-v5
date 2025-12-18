import { Router } from 'express'
import { validateBody, validateParams } from '../middleware/validation.ts'
import { z } from 'zod'
import { authenticateToken } from '../middleware/auth.ts'
import { createHabit, getUserHabits, updateHabit } from '../controllers/habitController.ts'

const router = Router()

const createHabitSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  frequency: z.enum(['daily', 'weekly', 'monthly']),
  targetCount: z.number(),
  tagIds: z.array(z.string()).optional(),
})

const completeParamsSchema = z.object({
  id: z.string().max(3),
})

router.use(authenticateToken);

router.get('/', getUserHabits)
router.patch('/:id', updateHabit)

router.post('/:id', (req, res) => {
  res.json({ message: 'god one habbit' })
})

router.post('/', validateBody(createHabitSchema), createHabit)

router.delete('/:id', (req, res) => {
  res.json({ message: 'deleted habit' })
})

router.post(
  '/:id/complete',
  validateParams(completeParamsSchema),
  validateBody(createHabitSchema),
  (req, res) => { }
)

export default router
