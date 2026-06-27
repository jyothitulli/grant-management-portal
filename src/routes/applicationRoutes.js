const express = require('express');
const applicationController = require('../controllers/applicationController');
const authenticate = require('../middleware/authenticate');

const router = express.Router();

router.use(authenticate);

router.get('/:appId', applicationController.getOne);

module.exports = router;
