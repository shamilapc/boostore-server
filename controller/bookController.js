const { json, response } = require("express");
const books = require('../models/bookModel')
const Stripe = require('stripe')(process.env.STRIPE_SK)
const { GoogleGenerativeAI } = require('@google/generative-ai')

exports.addBookController = async (req, res) => {
    console.log("inside book controller");
    const { title, author, pages, imgUrl, price, discountPrice, abstract, publisher, isbn, language, category, buyerMail, status } = req.body

    const uploadImages = req.files.map(file => file.filename)
    const sellerMail = req.payload


    const existingBook = await books.findOne({ title, sellerMail })
    if (existingBook) {
        res.status(409).json("book already exists")
    }
    else {

        const newBook = await books.create({ title, author, pages, imgUrl, price, discountPrice, abstract, publisher, isbn, language, category, buyerMail, status, sellerMail, uploadImages })
        res.status(201).json(newBook)
    }
    res.status(200).json("response recieved")

}
exports.HomeBookController = async (req, res) => {
    console.log("inside getHomePage Controller")
    const homebooks = await books.find().sort({ _id: -1 }).limit(4)
    res.status(200).json(homebooks)


}
exports.allBooksController = async (req, res) => {
    console.log("inside allBooksController")
    const loginusermail = req.payload
    const searchKey = req.query.search
    console.log(searchKey);

    const allBooks = await books.find({ sellerMail: { $ne: loginusermail }, title: { $regex: searchKey, $options: "i" } })
    res.status(200).json(allBooks)
}

exports.userBooksController = async (req, res) => {
    console.log("inside userBooksController")
    const loginusermail = req.payload
    const userBooks = await books.find({ sellerMail: loginusermail })
    res.status(200).json(userBooks)
}

exports.userPurchasedBooksController = async (req, res) => {
    console.log("inside userPurchasedBooksController")
    const loginusermail = req.payload
    const userBoughtBooks = await books.find({ buyerMail: loginusermail })
    res.status(200).json(userBoughtBooks)
}

exports.removeUserBooksController = async (req, res) => {
    console.log("inside removeUserBooksController")
    const { id } = req.params
    const removeBooks = await books.findByIdAndDelete({ _id: id })
    res.status(200).json(removeBooks)
}

exports.singleBookDetailsController = async (req, res) => {
    console.log("inside singleBookDetailsController")
    const { id } = req.params
    const bookDetails = await books.findById({ _id: id })
    res.status(200).json(bookDetails)
}

exports.bookPaymentController = async (req, res) => {
    const { id } = req.params
    const loginUserMail = req.payload
    const bookDetails = await books.findById({ _id: id })
    const session = await Stripe.checkout.sessions.create({
        line_items: [
            {
                price_data: {
                    currency: 'usd',
                    product_data: {
                        name: bookDetails?.title
                    },
                    unit_amount: Math.round(bookDetails.discountPrice * 100)

                },
                quantity: 1
            }
        ],
        mode: 'payment',
        metadata: {
            bookId: id,
            buyerEmail: loginUserMail
        },
        success_url: `https://bookstore-six-roan.vercel.app/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `https://bookstore-six-roan.vercel.app/cancel`


    })
    console.log(session);
    res.status(200).json({ checkoutUrl: session.url })


}

exports.verifyPaymentController = async (req, res) => {
    console.log("inside verifyPaymentController")
    const { sessionId } = req.body
    const session = await Stripe.checkout.sessions.retrieve(sessionId)  //returns object
    if (session.payment_status == 'paid') {
        const bookid = session.metadata.bookId
        const email = session.metadata.buyerEmail
        const book = await books.findOne({ _id: bookid })
        book.status = 'Sold'
        book.buyerMail = email
        await book.save()
        res.status(200).json({ message: "Payment Verified", book })
    }
    else {
        res.status(400).json("Payment not completes")
    }



}

exports.adminBooksController = async (req, res) => {
    console.log("inside adminBooksController")
    const allBooks = await books.find()
    res.status(200).json(allBooks)
}

exports.updateBookStatusController = async (req, res) => {
    console.log("inside updateBookStatusController")
    const { id } = req.params
    let existingBook = await books.findById({ _id: id })
    existingBook.status == 'Approved'
    await existingBook.save()
    res.status(200).json(existingBook)
}


//get book abstract using gemini api
exports.generateAbstractController = async (req, res) => {
    console.log("inside generateAbstractController")
    const { title } = req.body
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API)

    //model

    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" })
    const result = await model.generateContent(`give me a short abstract for the book ${title} as plain text`)
    const reply = result.response
    console.log(reply.candidates[0].content.parts[0])
    res.status(200).json({
        success: true,
        data: title,
        content: reply.candidates[0].content.parts[0].text
    })


}

