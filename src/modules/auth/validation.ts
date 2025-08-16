import Joi from 'joi';

export const authValidation = {
  register: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().min(8).max(100).required(),
    role: Joi.string().valid('CUSTOMER', 'AGENT').default('CUSTOMER'),
    phone: Joi.string().max(20).optional(),
  }),

  login: Joi.object({
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().required(),
    rememberMe: Joi.boolean().default(false),
  }),

  verifyEmail: Joi.object({
    token: Joi.string().required(),
  }),

  forgotPassword: Joi.object({
    email: Joi.string().email().lowercase().required(),
  }),

  resetPassword: Joi.object({
    token: Joi.string().required(),
    password: Joi.string().min(8).max(100).required(),
  }),

  changePassword: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(8).max(100).required(),
  }),

  updateProfile: Joi.object({
    name: Joi.string().min(2).max(100).optional(),
    phone: Joi.string().max(20).optional(),
    avatarUrl: Joi.string().uri().max(500).optional(),
  }),
};
