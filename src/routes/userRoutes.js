const express = require('express');
const userController = require('../controllers/userController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.use(authenticate);

router.post('/:userId/roles', authorize('ADMIN'), userController.assignRole);

module.exports = router;
