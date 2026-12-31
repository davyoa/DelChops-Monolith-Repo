'use strict';

const express = require('express');
const { optionalUser, requireUser } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errors');
const controller = require('./auth.controller');

const router = express.Router();

router.get('/auth/me', optionalUser, asyncHandler(controller.currentAccount));
router.post('/auth/signup', asyncHandler(controller.signup));
router.post('/auth/login', asyncHandler(controller.login));
router.post('/auth/logout', asyncHandler(controller.logout));
router.patch('/me/profile', requireUser, asyncHandler(controller.updateProfile));

module.exports = router;
