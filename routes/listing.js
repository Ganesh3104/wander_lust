const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../module/listing.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const listingController = require("../controllers/listing.js");
const multer  = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

// GET / : supports optional ?category= and ?q= queries (case-insensitive)
router.route("/")
  .get(wrapAsync(async (req, res) => {
    const { category, q } = req.query;
    let filter = {};

    if (category) filter.category = new RegExp(`^${category}$`, "i");
    if (q) filter.$or = [
      { country: { $regex: new RegExp(q, "i") } },
      { location: { $regex: new RegExp(q, "i") } }
    ];

    const allListings = await Listing.find(filter);
    res.render("listings/index", { allListings, category, q });
  }))
  .post(
    isLoggedIn,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.createListing)
  );

// Search route (alternative search bar)
router.get("/search", wrapAsync(async (req, res) => {
  const { q } = req.query;
  let filter = {};
  if (q) {
    filter.$or = [
      { country: { $regex: new RegExp(q, "i") } },
      { location: { $regex: new RegExp(q, "i") } }
    ];
  }
  const allListings = await Listing.find(filter);
  res.render("listings/index", { allListings, q });
}));

// ➕ New Listing
router.get("/new", isLoggedIn, listingController.renderNewForm);

// Routes for a specific listing by ID
router.route("/:id")
  .get(wrapAsync(listingController.showListing))
  .put(
    isLoggedIn,
    isOwner,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.updateListing)
  )
  .delete(isLoggedIn, isOwner, wrapAsync(listingController.destroyListing));

// Edit Listing
router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingController.renderEditForm));

module.exports = router;
