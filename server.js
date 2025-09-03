const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const bcrypt =require('bcryptjs')
const jwt = require('jsonwebtoken')
const dotenv = require('dotenv')
dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URL)
.then(() => console.log("MongoDB connected"))
.catch(err=> console.log(err))

const userSchema = new mongoose.Schema({
    name: String,
    email : {type : String ,unique : true},
    password:String,
    role: {type :String , default: "user" }
});

const User = mongoose.model('User', userSchema);


const productSchema = new mongoose.Schema({
    name : String,
    price: Number ,
    image: String
});

const Product = mongoose.model("Product",productSchema);

app.post("/api/auth/register", async(req,res) => {
    const {name , email, password , role} = req.body;
    try { 
        const hashed = await bcrypt.hash(password, 10);
        const user = new User({
            name,email,password: hashed,role : role || "user"
        })
        await user.save();
        res.json({message: "User registered "});
    }catch(err) {
        res.status(400).json({error: "Email already exists"});
    }
})

app.post("/api/auth/login" , async(req, res) => {
    const {email , password} = req.body;
    const user = await User.findOne({email});
    const match = await bcrypt.compare(password,user.password);
    if(!user || !match) return res.status(400).json({error:"Either password or email wrong"});
    const token = jwt.sign({id:user._id, role: user.role }, process.env.JWT_SECRET);
    res.json({token, role: user.role, name: user.name});
});

app.get("/api/products",async(req,res)=> {
    const products = await Product.find();
    res.json(products);
});

app.post("/api/product",async(req,res)=> {
    const {name,price,image} = req.body;
    const prod = new Product({name , price , image});
    await prod.save();
    res.json(prod);
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log("Server running on" + PORT));

