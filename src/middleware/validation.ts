import type { Request, Response, NextFunction } from 'express'
import { type ZodType, ZodError } from 'zod'

export function validateBody(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = schema.parse(req.body)
      req.body = validatedData
      next()
    } catch (e) {
      if (e instanceof ZodError) {
        return res.status(400).json({
          error: 'Validation failed',
          details: e,
        })
      }
      next(e)
    }
  }
}
