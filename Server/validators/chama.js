const { z } = require('zod');

const createChamaSchema = z.object({
  name: z.string()
    .trim()
    .min(3, 'Chama name must be at least 3 characters.')
    .max(100, 'Chama name cannot exceed 100 characters.'),

  monthlyAmount: z.number()
    .finite()
    .positive('Monthly contribution must be greater than zero.')
    .max(9999999999.99, 'Monthly contribution is too large.'),

  dueDay: z.number()
    .int('Due day must be a whole number.')
    .min(1, 'Due day must be between 1 and 28.')
    .max(28, 'Due day must be between 1 and 28.')
});

module.exports = {
  createChamaSchema
};
