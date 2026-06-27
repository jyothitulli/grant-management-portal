const grantService = require('../services/grantService');

async function create(req, res, next) {
  try {
    const { title, description, amount } = req.body;
    if (!title || !description || amount === undefined) {
      return res.status(400).json({ error: 'title, description, and amount are required' });
    }
    const grant = await grantService.createGrant({
      title,
      description,
      amount,
      grantorId: req.user.userId,
    });
    return res.status(201).json(grant);
  } catch (err) {
    return next(err);
  }
}

async function list(req, res, next) {
  try {
    const grants = await grantService.listGrants();
    return res.status(200).json(grants);
  } catch (err) {
    return next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const grant = await grantService.getGrantById(req.params.id);
    if (!grant) {
      return res.status(404).json({ error: 'Grant not found' });
    }
    return res.status(200).json(grant);
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const grant = await grantService.updateGrant(req.params.id, req.user.userId, req.body);
    return res.status(200).json(grant);
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    await grantService.deleteGrant(req.params.id, req.user.userId, req.user.roles);
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}

async function apply(req, res, next) {
  try {
    const { proposal } = req.body;
    if (!proposal) {
      return res.status(400).json({ error: 'proposal is required' });
    }
    const application = await grantService.applyToGrant(req.params.id, req.user.userId, proposal);
    return res.status(201).json(application);
  } catch (err) {
    return next(err);
  }
}

async function listApplications(req, res, next) {
  try {
    const applications = await grantService.listApplicationsForGrant(req.params.id, req.user.userId);
    return res.status(200).json(applications);
  } catch (err) {
    return next(err);
  }
}

module.exports = { create, list, getOne, update, remove, apply, listApplications };
