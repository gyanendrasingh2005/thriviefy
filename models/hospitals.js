const mongoose = require('mongoose');
const passportLocalMongoose = require('passport-local-mongoose');
const hospitalSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String ,required:true},
  mobile_no: { type: String },
  password: { type: String },
  address: { type: String },
  longitude: { type: Number },
  latitude: { type: Number },
  emergency_bed_available: { type: Number },
  normal_bed_available: { type: Number },
  ambulance_service_available: { type: Boolean },
});

hospitalSchema.plugin(passportLocalMongoose, { usernameField: 'email' });
const Hospital = mongoose.model('Hospital', hospitalSchema);

module.exports = Hospital;
