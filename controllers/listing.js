const Listing = require("../module/listing");
const axios = require("axios");   // 🔹 add axios for geocoding

// Show all listings
module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
};

// Render new listing form
module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

// Show single listing
module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    id = id.trim();
    const listing = await Listing.findById(id)
        .populate({ path: "reviews", populate: { path: "author" } })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs", { listing });
};

// Create a new listing
module.exports.createListing = async (req, res) => {
    try {
        let url = req.file?.path || "";
        let filename = req.file?.filename || "";

        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id;
        newListing.image = { url, filename };

        // 🔹 Forward Geocoding with Nominatim (use only location)
        if (newListing.location) {
            try {
                const geoRes = await axios.get("https://nominatim.openstreetmap.org/search", {
                    params: {
                        q: newListing.location,
                        format: "json",
                        limit: 1
                    },
                    headers: { "User-Agent": "wanderlust-app" }
                });

                if (geoRes.data.length > 0) {
                    let lat = geoRes.data[0].lat;
                    let lon = geoRes.data[0].lon;
                    newListing.geometry = {
                        type: "Point",
                        coordinates: [lon, lat]  // GeoJSON format [lng, lat]
                    };
                }
            } catch (err) {
                console.error("Geocoding failed:", err.message);
            }
        }

        await newListing.save();
        req.flash("success", "New Listing Created!");
        res.redirect("/listings");

    } catch (err) {
        console.error("Error creating listing:", err.message);
        req.flash("error", "Something went wrong while creating listing.");
        res.redirect("/listings");
    }
};

// Render edit form
module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    id = id.trim();
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

   let originalImageUrl = listing.image.url;
if (originalImageUrl) {
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");
}

res.render("listings/edit.ejs", { listing, originalImageUrl });

};

// Update a listing
module.exports.updateListing = async (req, res) => {
    try {
        let { id } = req.params;
        id = id.trim();
        let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

        if (typeof req.file !== "undefined") {
            let url = req.file.path;
            let filename = req.file.filename;
            listing.image = { url, filename };
            await listing.save();
        }

        // 🔹 Update geocoding if location changes
        if (listing.location) {
            try {
                const geoRes = await axios.get("https://nominatim.openstreetmap.org/search", {
                    params: {
                        q: listing.location,
                        format: "json",
                        limit: 1
                    },
                    headers: { "User-Agent": "wanderlust-app" }
                });

                if (geoRes.data.length > 0) {
                    let lat = geoRes.data[0].lat;
                    let lon = geoRes.data[0].lon;
                    listing.geometry = {
                        type: "Point",
                        coordinates: [lon, lat]
                    };
                    await listing.save();
                }
            } catch (err) {
                console.error("Geocoding update failed:", err.message);
            }
        }

        req.flash("success", "Listing Updated!");
        res.redirect(`/listings/${id}`);

    } catch (err) {
        console.error("Error updating listing:", err.message);
        req.flash("error", "Something went wrong while updating listing.");
        res.redirect("/listings");
    }
};

// Delete listing
module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    id = id.trim();
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};
