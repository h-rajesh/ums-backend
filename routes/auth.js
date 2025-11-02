const router = require('express').Router();
const authCtrl = require('../controllers/authController');

router.post('/register', authCtrl.register);
router.post('/login', authCtrl.login);
router.post('/request-reset', authCtrl.requestReset);
router.post('/reset', authCtrl.resetPassword);

module.exports = router;
