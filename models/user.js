const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const passportLocalMongoose = require('passport-local-mongoose').default;

const userSchema = new Schema({
  email: {
    type: String,
    required: true
  },
  fullName: {
    type: String,
    default: ""
  },
  bio: {
    type: String,
    default: ""
  },
  location: {
    type: String,
    default: ""
  },
  phone: {
    type: String,
    default: ""
  },
  avatar: {
    url: {
      type: String,
      default: ""
    },
    filename: {
      type: String,
      default: ""
    }
  },
  joinedAt: {
    type: Date,
    default: Date.now
  }
});

userSchema.plugin(passportLocalMongoose); // now a function
module.exports = mongoose.model('user', userSchema);
