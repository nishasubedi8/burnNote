import  router from ('express').Router();
const {registerUser,loginUser}=require('../controllers/authController.js');
router.post('/register',registerUser);
router.post('/login',loginUser);
module.exports=router;