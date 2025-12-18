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

export const getUserHabits = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userHabitsWithTags = await db.query.habits.findMany({
            with: {
                habitTags: {
                    with: {
                        tag: true
                    }
                }
            },
            where: eq(habits.userId, req.user.id),
            orderBy: [desc(habits.createdAt)],
        })

        const habitsWithTags = userHabitsWithTags.map((habit) => ({
            ...habit,
            tags: habit.habitTags.map((habitTag) => habitTag.tag),
            habitTags: undefined,
        }))

        res.json({
            message: 'Habits retrieved successfully',
            habits: habitsWithTags
        })


    } catch (error) {
        console.error('Get habits failed', error)
        res.status(500).json({ error: 'Failed to get habits' })
    }
}

export const updateHabit = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const id = req.params.id
        const { tagIds, ...updates } = req.body

        const result = await db.transaction(async (tx) => {
            const [updatedHabit] = await tx.update(habits).set({
                ...updates, updatedAt: new Date()
            }).where(and(eq(habits.id, id), eq(habits.userId, req.user.id))).returning()

            if (!updatedHabit) {
                return res.status(401).end();
            }

            if (tagIds !== undefined) {
                await tx.delete(habitTags).where(eq(habitTags.habitId, id))

                if (tagIds.length > 0) {
                    const habitTagValues = tagIds.map((tagId) => ({
                        habitId: id,
                        tagId,
                    }))

                    await tx.insert(habitTags).values(habitTagValues)
                }
            }

            return updatedHabit

        })

        res.json({
            message: 'Habit updated successfully',
            habit: result
        })
    } catch (error) {
        console.error('Update habit failed', error)
        res.status(500).json({ error: 'Failed to update habit' })
    }
}