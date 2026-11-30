const mongoose = require('mongoose');
const Schema=mongoose.Schema;
const Review=require('./review.js');

const listingSchema=mongoose.Schema({
    title:{
        type:String,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    image:{
      url:String,
      filename:String,
    },
    location:{
        type:String,
    },
    country:{
        type:String,
        
    },
    price:{
        type:Number,
     },
     reviews:[
        {
            type:Schema.Types.ObjectId,
            ref:"Review"
        }
     ],
     owner:{
          type:Schema.Types.ObjectId,
            ref:"user"
     },
     category:{
          type:String,
          enum: [
            "Trending",
            "Room",
            "Iconic cities",
            "Mountains",
            "Castles",
            "Pools",
            "Farms",
            "Camping",
            "Arctic",
            "Beach"
          ],
          default: "Trending"
     }

})
 listingSchema.post("findOneAndDelete",async(listing)=>{
    if(listing){
    await Review.deleteMany({_id:{$in:listing.reviews}});
    }
 })
 
const Listing=mongoose.model("Listing",listingSchema);
module.exports=Listing;