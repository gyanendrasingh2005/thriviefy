const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  use_for: { type: String },
  rating: { type: Number, min: 0, max: 5 },
  manufacturer_company: { type: String },
  image_url: { type: String },
});

const Medicine = mongoose.model('Medicine', medicineSchema);

module.exports = Medicine;
