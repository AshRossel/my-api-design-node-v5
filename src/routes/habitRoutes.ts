import { Router } from 'express'

const router = Router()

router.get('/', (req, res) => {
  res.json({ message: 'habits' })
})

router.post('/:id', (req, res) => {
  res.json({ message: 'god one habbit' })
})

router.post('/', (req, res) => {
  res.status(201).json({ message: 'create habit' })
})

router.delete('/:id', (req, res) => {
  res.json({ message: 'deleted habit' })
})

router.post('/:id/complete', (req, res) => {})

export default router
