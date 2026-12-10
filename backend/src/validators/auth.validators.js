const { z } = require('zod');

const signupSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  name: z.string().trim().max(60).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(1, 'Display name is required').max(60, 'Display name must be 60 characters or less'),
});

module.exports = {
  signupSchema,
  loginSchema,
  updateProfileSchema,
};
