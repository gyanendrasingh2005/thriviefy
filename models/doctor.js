const mongoose = require('mongoose');
const Hospital=require('./hospitals')

const doctorSchema = new mongoose.Schema({
  hospital_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  name: { type: String, required: true },
  mobile_no: { type: String },
  email: { type: String },
  specialization: { type: String },
  availability: { type: Boolean },
  image_url: { type: String },
});

const Doctor = mongoose.model('Doctor', doctorSchema);

module.exports = Doctor;
