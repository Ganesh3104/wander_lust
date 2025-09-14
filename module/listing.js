const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new Schema({
    title:{ 
        type:String,
        required:true,
    },
    description: String,
    image:{
        url: String,
        filename: String 
    },
    price: Number,
    location: String,
    country: String,
    city: String,
    reviews :[
        {
            type : Schema.Types.ObjectId,
            ref : "Review"
        },
    ],
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    geometry: {
        type: {
            type: String, 
            enum: ["Point"], 
            default: "Point"
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            default: [78.9629, 20.5937] // Default India
        }
    },
    //  Updated category to allow multiple selections
    category: [{
        type: String,
        enum: ["Trending","Rooms","Iconic Cities","Mountains","Castles","Amazing Pools","Camping","Farm","Palace","Arctic","Beach","Boats"],
        required: true
    }]
});

// Delete reviews when listing is deleted
listingSchema.post("findOneAndDelete", async (listing) =>{
    if(listing) {
        await Review.deleteMany({_id: {$in: listing.reviews}});
    }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
