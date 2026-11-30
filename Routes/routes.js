const express = require("express")
const userController = require('../controller/userController')
const bookController = require('../controller/bookController')
const router = new express.Router()
const authMiddleware = require('../middleware/authMiddleware')
const multerMiddleWare = require('../middleware/multerMiddleware')
const adminMiddleware = require('../middleware/adminMiddleware')

//register request path 
router.post('/register',userController.registerController)
router.post('/login',userController.loginController)
router.post('/google-login',userController.googleLoginController)


//-----------------authorizes user-user--------             //array

router.put('/user/:id',authMiddleware,multerMiddleWare.single('picture'),userController.userEditController)


//-----------------book------------------------

router.post('/book',authMiddleware,multerMiddleWare.array('uploadImages',3),bookController.addBookController)
router.get('/home-books',bookController.HomeBookController)
router.get('/books',authMiddleware,bookController.allBooksController)
router.get('/user-books',authMiddleware,bookController.userBooksController)
router.get('/purchased-books',authMiddleware,bookController.userPurchasedBooksController)
router.delete('/books/:id',authMiddleware,bookController.removeUserBooksController)
router.get('/book/:id',authMiddleware,bookController.singleBookDetailsController)
router.get('/make-payment/:id',authMiddleware,bookController.bookPaymentController)
router.post('/verify-payment',authMiddleware,bookController.verifyPaymentController)

//-----------------------admin--------------------------
router.get('/users',adminMiddleware,userController.allUserController)
router.get('/admin-books',adminMiddleware,bookController.adminBooksController)
router.get('/book-status/:id',adminMiddleware,bookController.updateBookStatusController)
router.put('/admin-edit/:id',adminMiddleware,multerMiddleWare.single('picture'),userController.userEditController)

router.post('/generate-abstract',authMiddleware,bookController.generateAbstractController)

module.exports=router