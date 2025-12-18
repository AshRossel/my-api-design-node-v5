import type { Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/auth.ts'
import { db } from '../db/connection.ts'
import { habits, entries, habitTags, tags } from '../db/schema.ts'
import { eq, and, desc, inArray } from 'drizzle-orm'

export const createHabit = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { name, description, frequency, targetCount, tagIds } = req.body

        const result = await db.transaction(async (tx) => {
            const [habit] = await tx.insert(habits).values({
                name,
                description,
                frequency,
                targetCount,
                userId: req.user.id
            }).returning()

            if (tagIds && tagIds.length > 0) {
                const habitTagValues = tagIds.map((tagId) => ({
                    habitId: habit.id,
                    tagId
                }))

                await tx.insert(habitTags).values(habitTagValues)
            }

            return habit
        })

        res.status(201).json({
            message: 'Habit created successfully',
            habit: result
        })
    } catch (error) {
        console.error('Create habit failed', error)
        res.status(500).json({ error: 'Failed to create habit' })
    }
}