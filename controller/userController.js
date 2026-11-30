const { json } = require("express");
const users = require("../models/userModel")
const bcrypt = require("bcrypt")
const jwt = require('jsonwebtoken')

exports.registerController = async (req, res) => {
    //request
    console.log("inside resgister controller");
    const { username, email, password } = req.body
    const existingUser = await users.findOne({ email })
    if (existingUser) {
        res.status(409).json("user already exist...please login")
    }
    else {
        const encryptedPassword = await bcrypt.hash(password, 10)
        const newUser = await users.create({ username, email, password: encryptedPassword })
        res.status(200).json(newUser)
    }
    /* res.status(200).json("register request recieved") */
    //to resolve the request for register setting path 

}

exports.loginController = async (req, res) => {
    console.log("inside login controller");
    const { email, password } = req.body
    const existingUser = await users.findOne({ email })
    if (existingUser) {
        const isPswdmatch = await bcrypt.compare(password, existingUser.password)
        if (isPswdmatch) {
            //login
            const token = jwt.sign({ userEmail: email, role: existingUser.role }, process.env.JWT_SECRET)
            res.status(200).json({ user: existingUser, token })
        }
        else {
            res.status(409).json("invalid password")
        }
    }
    else {
        res.status(409).json("invalid email...please register to access bookstore")
    }
}


exports.googleLoginController = async (req, res) => {
    console.log("inside google login controller");
    const { name, email, password, picture } = req.body
    const existingUser = await users.findOne({ email })
    if (existingUser) {
        const token = jwt.sign({ userEmail: email, role: existingUser.role }, process.env.JWT_SECRET)
        res.status(200).json({ user: existingUser, token })
    }
    else {
        const encryptedPassword = await bcrypt.hash(password, 10)
        const newUser = await users.create({ username: name, email, password: encryptedPassword, picture })
        const token = jwt.sign({ userEmail: email, role: newUser.role }, process.env.JWT_SECRET)
        res.status(200).json({ user: newUser, token })
    }
}


exports.userEditController = async (req, res) => {
    console.log("inside userEdit controller");


    const { username, password, bio, picture } = req.body
    const { id } = req.params
    const uploadImg = req.file ? req.file.filename : picture

    if (password) {
        const encryptedPasswd = await bcrypt.hash(password, 10)
        const updateUser = await users.findByIdAndUpdate({ _id: id }, { username, password: encryptedPasswd, bio, picture: uploadImg }, { new: true })
        res.status(200).json({ message: "password updated", data: updateUser })
    }
    else {
        const updateUser = await users.findByIdAndUpdate({ _id: id }, { username, bio, picture: uploadImg }, { new: true })
        res.status(200).json(updateUser)
    }


}


exports.allUserController = async (req, res) => {
    console.log("inside allUserController")
    const userList = await users.find({ role: 'user' })
    res.status(200).json(userList)
}