const router = require("./routes/listing");
const Listing=require("./models/listing.js");
const Review=require("./models/review.js");
const  ExpressError= require('./utils/ExpressError.js');
const {listingSchema}= require('./schema.js');


module.exports.isLoggedIn=(req,res,next)=>{
    // console.log(req.user)
     if(!req.isAuthenticated()){
        req.session.redirectUrl=req.originalUrl;
    req.flash("error","you must be logged in")
     return res.redirect("/login");
  }
  next();
}

module.exports.saveRedirectUrl=(req,res,next)=>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl=req.session.redirectUrl;
    }
    next();
}


module.exports.isOwner= async(req,res,next)=>{
    let{id}=(req.params);
    let hotel=await Listing.findById(id);
    if(!hotel){
        req.flash("error","Listing not found");
        return res.redirect("/listings");
    }
    if(!(res.locals.currentUser && hotel.owner && res.locals.currentUser._id.equals(hotel.owner._id))){ 
    req.flash("error","you are not the owner")
    return res.redirect(`/listings/${id}`);
    }
  next();
}


module.exports.validateListing=(req,res,next)=>{
    let {error}=listingSchema.validate(req.body);
      if(error){
        let errMsg=error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400,errMsg)
      }else{
        next();
      }
  }

  module.exports.isAuthor= async(req,res,next)=>{
    let{id,reviewId}=(req.params);
    let review=await Review.findById(reviewId);
    if(!(res.locals.currentUser&&res.locals.currentUser._id.equals(review.author._id))){ 
    req.flash("error","you are not the author")
    return res.redirect(`/listings/${id}`);
    }
  next();
}

