const multer = require('multer')

//define storage for upload

const storage = multer.diskStorage({
    destination:(req,file,callback)=>{
        callback(null,'./uploads')
    },
    filename:(req,file,callback)=>{
        callback(null,`Image-${Date.now()}-${file.originalname}`)
    }
})

const fileFilter = (req,file,callback)=>{
    if(file.mimetype.startsWith('image/')){
        callback(null,true)
    }
    else{
        
        callback(null,false)
    }
}

const multerMiddleWare = multer({storage,fileFilter})

module.exports = multerMiddleWare