const Listing = require("../models/listing.js");

const CATEGORY_KEYWORDS = {
    "Room": ["room", "loft", "apartment", "suite", "studio", "penthouse", "stay"],
    "Iconic cities": ["new york", "paris", "london", "tokyo", "florence", "amsterdam", "dubai", "rome", "boston", "city", "downtown"],
    "Mountains": ["mountain", "alps", "aspen", "banff", "chalet", "peak", "highland", "valley", "ridge"],
    "Castles": ["castle", "palace", "historic", "villa", "manor", "chateau", "scottish", "fort"],
    "Pools": ["pool", "infinity", "oasis", "resort", "penthouse", "villa", "luxe"],
    "Farms": ["farm", "cottage", "rustic", "vineyard", "countryside", "barn", "cotswolds"],
    "Camping": ["camp", "treehouse", "cabin", "safari", "lodge", "nature", "forest", "eco"],
    "Arctic": ["arctic", "ski", "snow", "verbier", "alpine", "ice", "winter"],
    "Beach": ["beach", "ocean", "island", "malibu", "cancun", "bali", "fiji", "phuket", "coastal", "sea", "lake", "mykonos"],
};

// Index route with search & category filtering
module.exports.index = async (req, res) => {
    const q = (req.query.q || "").trim();
    const category = (req.query.category || "").trim();

    let query = {};
    if (q) {
        const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        query.$or = [
            { title: regex },
            { location: regex },
            { country: regex },
            { description: regex },
        ];
    }

    let arr = await Listing.find(query).populate("owner");

    if (category && category !== "Trending") {
        const keywords = CATEGORY_KEYWORDS[category] || [category.toLowerCase()];
        arr = arr.filter((item) => {
            if (item.category && item.category === category) return true;
            const haystack = `${item.title} ${item.location} ${item.country} ${item.description}`.toLowerCase();
            return keywords.some((kw) => haystack.includes(kw));
        });
    }

    res.render("listings/index.ejs", { arr, q, category: category || "Trending" });
};

// Render new listing form
module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

// Show single listing
module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const hotel = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        })
        .populate("owner");
    if (!hotel) {
        req.flash("error", "Hotel not found");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs", { hotel });
};

// Create new listing
module.exports.createListing = async (req, res, next) => {
    const newHotel = new Listing(req.body.listing);
    newHotel.owner = req.user._id;
    if (req.file) {
        newHotel.image = {
            url: req.file.path,
            filename: req.file.filename,
        };
    } else {
        newHotel.image = {
            url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80",
            filename: "default_stay",
        };
    }
    await newHotel.save();
    req.flash("success", "New listing created!");
    res.redirect("/listings");
};
  

//callback for rendering new edit form
module.exports.renderEditForm=async(req,res)=>{
 let {id}=req.params;
 const listing=await Listing.findById(id);
 if(!listing){
   req.flash("error","Hotel not found")
    return res.redirect("/listings")
 }
   res.render("listings/edit.ejs",{listing});
}    

//callback for update listing new edit form
module.exports.updateListing=async(req,res)=>{
   let {id}=req.params;
   let listing=await Listing.findByIdAndUpdate(id, { ...req.body.listing });
   if(typeof req.file!=="undefined"){
   let url=req.file.path;
   let filename=req.file.filename;
  listing.image={url,filename};
  await listing.save();
}
    req.flash("success","updated")
   res.redirect(`/listings/${id}`)
  }


//callback for destroy the listing
  module.exports.destroyListing=async(req,res)=>{
     let {id}=req.params;
     await Listing.findByIdAndDelete(id);
      req.flash("success","listing deleted")
      res.redirect("/listings")
    }





    
module.exports.renderBookingForm = async (req, res) => {
    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }

    res.render("bookings/new.ejs", { listing });
};
