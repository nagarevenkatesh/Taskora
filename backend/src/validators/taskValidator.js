import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(3, { message: 'Title must be between 3 and 150 characters' })
    .max(150, { message: 'Title must be between 3 and 150 characters' }),
  description: z
    .string()
    .max(1000, { message: 'Description cannot exceed 1000 characters' })
    .optional(),
  status: z
    .enum(['todo', 'in-progress', 'completed'], {
      errorMap: () => ({ message: 'Status must be one of: todo, in-progress, completed' }),
    })
    .optional(),
  priority: z
    .enum(['low', 'medium', 'high'], {
      errorMap: () => ({ message: 'Priority must be one of: low, medium, high' }),
    })
    .optional(),
  dueDate: z
    .union([
      z.string().refine((val) => !isNaN(Date.parse(val)), {
        message: 'Due date must be a valid date string',
      }),
      z.date(),
    ])
    .optional()
    .nullable(),
});

export const updateTaskSchema = createTaskSchema.partial();
