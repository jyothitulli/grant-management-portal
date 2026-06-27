const { Grant, Application, User } = require('../models');

async function createGrant({ title, description, amount, grantorId }) {
  return Grant.create({ title, description, amount, grantorId });
}

async function listGrants() {
  return Grant.findAll({
    include: [{ model: User, as: 'grantor', attributes: ['id', 'name', 'email'] }],
    order: [['createdAt', 'DESC']],
  });
}

async function getGrantById(grantId) {
  return Grant.findByPk(grantId, {
    include: [{ model: User, as: 'grantor', attributes: ['id', 'name', 'email'] }],
  });
}

async function updateGrant(grantId, requesterId, updates) {
  const grant = await Grant.findByPk(grantId);
  if (!grant) {
    const err = new Error('Grant not found');
    err.status = 404;
    throw err;
  }
  if (grant.grantorId !== requesterId) {
    const err = new Error('Forbidden: you do not own this grant');
    err.status = 403;
    throw err;
  }
  await grant.update(updates);
  return grant;
}

async function deleteGrant(grantId, requesterId, requesterRoles) {
  const grant = await Grant.findByPk(grantId);
  if (!grant) {
    const err = new Error('Grant not found');
    err.status = 404;
    throw err;
  }
  const isOwner = grant.grantorId === requesterId;
  const isAdmin = requesterRoles.includes('ADMIN');
  if (!isOwner && !isAdmin) {
    const err = new Error('Forbidden: you do not own this grant');
    err.status = 403;
    throw err;
  }
  await grant.destroy();
  return true;
}

async function applyToGrant(grantId, granteeId, proposal) {
  const grant = await Grant.findByPk(grantId);
  if (!grant) {
    const err = new Error('Grant not found');
    err.status = 404;
    throw err;
  }
  return Application.create({ grantId, granteeId, proposal, status: 'submitted' });
}

async function listApplicationsForGrant(grantId, requesterId) {
  const grant = await Grant.findByPk(grantId);
  if (!grant) {
    const err = new Error('Grant not found');
    err.status = 404;
    throw err;
  }
  if (grant.grantorId !== requesterId) {
    const err = new Error('Forbidden: you do not own this grant');
    err.status = 403;
    throw err;
  }
  return Application.findAll({
    where: { grantId },
    include: [{ model: User, as: 'grantee', attributes: ['id', 'name', 'email'] }],
  });
}

async function getApplicationById(applicationId, requesterId) {
  const application = await Application.findByPk(applicationId, {
    include: [{ model: Grant, as: 'grant' }],
  });
  if (!application) {
    const err = new Error('Application not found');
    err.status = 404;
    throw err;
  }
  const isGrantee = application.granteeId === requesterId;
  const isGrantor = application.grant.grantorId === requesterId;
  if (!isGrantee && !isGrantor) {
    const err = new Error('Forbidden: you cannot view this application');
    err.status = 403;
    throw err;
  }
  return application;
}

module.exports = {
  createGrant,
  listGrants,
  getGrantById,
  updateGrant,
  deleteGrant,
  applyToGrant,
  listApplicationsForGrant,
  getApplicationById,
};
