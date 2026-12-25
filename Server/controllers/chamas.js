const {
  createChamaSchema
} = require('../validators/chama');

const {
  createChama,
  getUserChamas
} = require('../services/chamaService');

// POST /api/chamas
async function create(req, res, next) {
  try {
    const validation = createChamaSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Please check the chama details.',
        errors: validation.error.issues.map(issue => ({
          field: issue.path.join('.'),
          message: issue.message
        }))
      });
    }

    const chama = await createChama(
      validation.data,
      req.session.userId
    );

    return res.status(201).json({
      success: true,
      message: 'Chama created successfully.',
      chama
    });

  } catch (error) {
    next(error);
  }
}

// GET /api/chamas
async function list(req, res, next) {
  try {
    const chamas = await getUserChamas(req.session.userId);

    return res.status(200).json({
      success: true,
      count: chamas.length,
      chamas
    });

  } catch (error) {
    next(error);
  }
}

module.exports = {
  create,
  list
};
