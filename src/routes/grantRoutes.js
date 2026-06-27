const express = require('express');
const grantController = require('../controllers/grantController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

const router = express.Router();

// All grant routes require a valid JWT
router.use(authenticate);

router.post('/', authorize('GRANTOR'), grantController.create);
router.get('/', authorize('GRANTEE', 'GRANTOR', 'ADMIN'), grantController.list);
router.get('/:id', authorize('GRANTEE', 'GRANTOR', 'ADMIN'), grantController.getOne);
router.put('/:id', authorize('GRANTOR'), grantController.update);
router.delete('/:id', authorize('GRANTOR', 'ADMIN'), grantController.remove);

router.post('/:id/apply', authorize('GRANTEE'), grantController.apply);
router.get('/:id/applications', authorize('GRANTOR'), grantController.listApplications);

module.exports = router;
