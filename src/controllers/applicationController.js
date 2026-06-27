const grantService = require('../services/grantService');

async function getOne(req, res, next) {
  try {
    const application = await grantService.getApplicationById(req.params.appId, req.user.userId);
    return res.status(200).json(application);
  } catch (err) {
    return next(err);
  }
}

module.exports = { getOne };
