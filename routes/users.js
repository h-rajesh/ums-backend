const router = require('express').Router();
const userCtrl = require('../controllers/userController');
const auth = require('../middleware/auth');
const permit = require('../middleware/roles');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });


router.get('/', auth, permit('admin'), userCtrl.getUsers);
router.post('/', auth, permit('admin'), upload.single('pic'), userCtrl.addUser);
router.put('/:id', auth, permit('admin'), upload.single('pic'), userCtrl.updateUser);
router.delete('/:id', auth, permit('admin'), userCtrl.deleteUser);

router.get('/profile', auth, userCtrl.getProfile);
router.put('/profile', auth, userCtrl.updateProfile);
router.post('/change-password', auth, userCtrl.changePassword);

module.exports = router;
