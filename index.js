require("dotenv").config()
const cors = require('cors')
const express = require('express')
const router = require('./Routes/routes')
require('./config/db')
//create server using express

const server = express()

//enable cors in server

server.use(cors())
server.use(express.json())  //middleware  //json js
server.use(router)
server.use('/uploads',express.static('./uploads'))
//set prot in .env

//run server in the port
//set up port number to run server on internet

const PORT = process.env.PORT


//start server to listen client request to that port

server.listen(PORT,()=>{
    console.log("server running and waiting for client request");
    
})
//handling global error using application specific middle ware
server.use((err,req,res,next)=>{
    res.status(500).json(err.message)
})

server.get('/',(req,res)=>{
    res.status(200).send(`<h1>server running and waiting for request</h1>`)  /* can add htmls tags also inside send() */
})
