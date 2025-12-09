if(process.env.NODE_ENV!="production"){
    require('dotenv').config()
}

const mongoose = require('mongoose');
const Medicine=require('../models/medicine')
const Hospital=require('../models/hospitals')
const Doctor=require('../models/doctor')
const User=require('../models/user')

const data = require('./data'); 
// const uri = "mongodb+srv://gyanendra2005gs_db_user:NtgpPKHBx3qM0nl8@cluster0.7zulhub.mongodb.net/?appName=Cluster0";

async function init() {
  try {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB Atlas');

    // Insert Medicines
    const medicineInsertResult = await Medicine.insertMany(data.medicines);
    console.log(`Medicines inserted: ${medicineInsertResult.length}`);

    // Insert Users
    try {
      for (let userData of data.users) {
        const { email, password, address, image_url, mobno,name } = userData;
        let newUser = new User({ email, address, image_url, mobno ,name});
        await User.register(newUser, password);
        console.log(`User ${email} created successfully!`);
      }
  
      // Insert hospitals
      for (let hospitalData of data.hospitals) {
        const { name, email, mobile_no, password, address, longitude, latitude, emergency_bed_available, normal_bed_available, ambulance_service_available } = hospitalData;
        let newHospital = new Hospital({
          name,
          email,
          mobile_no,
          address,
          longitude,
          latitude,
          emergency_bed_available,
          normal_bed_available,
          ambulance_service_available
        });
        await Hospital.register(newHospital, password);
        console.log(`Hospital ${name} created successfully!`);
      }
  
      console.log('Data insertion completed!');
    
    } catch (err) {
      console.error('Error inserting data:', err);
    }

    const doctorInsertResult = await Doctor.insertMany(data.doctors);
    console.log(`Doctors inserted: ${doctorInsertResult.length}`);

    console.log('Data inserted successfully!');
  } catch (error) {
    console.error('Error during initialization:', error);
  } finally {
    // Close the database connection
    mongoose.connection.close();
  }
}

init();
