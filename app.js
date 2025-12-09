if(process.env.NODE_ENV!="production"){
    require('dotenv').config()
}

const express=require('express')
const app=express()

const mongoose = require('mongoose');
const methodOverride = require("method-override");
const path = require("path");
const ejsMate = require("ejs-mate");
const ExpressError= require("./utils/ExpressError.js");



app.use(methodOverride("_method"))
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.engine('ejs', ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));



const session=require('express-session'); //to store the session data
const MongoStore=require('connect-mongo');
const flash=require('connect-flash'); //to show the flash messages
const passport=require("passport");
const LocalStrategy=require("passport-local");

const User=require("./models/user.js");
const Medicine=require("./models/medicine.js");
const Doctors=require("./models/doctor.js");
const Hospitals=require("./models/hospitals.js");


passport.use(new LocalStrategy({
    usernameField: 'email', // Assuming you're using email as the username
    passwordField: 'password',
}, (email, password, done) => {
    User.findOne({ email: email }, (err, user) => {
        if (err) return done(err);
        if (!user) {
            return done(null, false, { message: 'Incorrect email.' });
        }
        user.validatePassword(password, (err, isMatch) => {
            if (err) return done(err);
            if (!isMatch) {
                return done(null, false, { message: 'Incorrect password.' });
            }
            return done(null, user);
        });
    });
}));



const dbUrl=process.env.MONGO_URL

const store=MongoStore.create({
    mongoUrl:dbUrl,
    crypto:{
        secret:process.env.SECRET
    },
    touchAfter:24*60*60
}) 

store.on("error",function(e){
    console.log("Session store error",e);
})
const sessionOption={
    store,
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now()+1000*60*60*24*7,
        maxAge:1000*60*60*24*7,
        httpOnly:true
    }
}
app.use(session(sessionOption));
app.use(flash());

//authentication
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate())); //authenticate method is provided by passportLocalMongoose
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
    res.locals.error=req.flash("error");
    res.locals.currentUser=req.user;
    next();
})





main() 
    .then(()=>{console.log("MongoDB connected")})
    .catch(err => console.log(err));

async function main() {
    await mongoose.connect(dbUrl);
}




// const listingsRouter = require("./routes/listing.js")
// const reviewsRouter = require("./routes/review.js");
// const usersRouter = require("./routes/user.js");
// app.use("/listings",listingsRouter)
// app.use("/listings/:id/review",reviewsRouter)
// app.use("/",usersRouter)
//=================================================



app.get("/",(req,res)=>{
    res.render("index.ejs")
})


app.get("/medicines",async(req,res)=>{
let data=await Medicine.find()
res.render("medicines.ejs",{data})
})


app.get("/findhospitals",async(req,res)=>{
    data=await Hospitals.find()
    res.render("findhospital.ejs", { data })
})

app.get("/hospitals/:id",async(req,res)=>{
    id=req.params.id;
    hospitalData=await Hospitals.find({_id:id})
    hospitalData=hospitalData[0]
    doctorsData=await Doctors.find({hospital_id:id})
    res.render("hospital.ejs",{doctorsData,hospitalData})


})
app.get("/routes/:longitude/:latitude",(req,res)=>{
    data=req.params;
    res.render("route.ejs",{data});
  })

app.post("/users",(req,res,next)=>{
    passport.authenticate('local', (err, user, info) => {
        if (err) {
            return next(err);
        }
        if (!user) {
            return res.status(400).json({ message: info.message });
        }
        req.logIn(user, (err) => {
            if (err) return next(err);
            // return res.render({ message: 'Logged in successfully', user });
            return res.redirect("/")
        });
    })(req, res, next);
    
  })

  app.get('/logout',(req,res)=>{
    req.logout((err) => {
        if (err) {
            return res.status(500).json({ message: 'Failed to logout', error: err });
        }
        // Redirect to the homepage or login page after logout
        res.redirect("/")
    });

  })

  app.get("/hospitals",(req,res)=>{
    res.render("hospital_login.ejs");
});
app.get("/signup",(req,res)=>{
    res.render("signup.ejs");
})

app.post("/hospitals",(req,res)=>{
    res.send(req.body)
})
// =================================================
// error route
app.all("*",(req,res,next)=>{
    next(new ExpressError(404,"Page not found!"));
})
//error handling middleware 
app.use((err,req,res,next)=>{
    let {statusCode=500,message="Some thing went wrong!"}=err;
    res.status(statusCode).render("error.ejs",{message});
})



app.listen(8080,()=>{
    console.log("server running on port 8080")
})
