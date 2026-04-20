var mongoose = require("mongoose");
var Schema = mongoose.Schema;
var ObjectId = Schema.ObjectId;

var category = new Schema({
  id: { type: ObjectId },
  name: {
    type: String,
    require: true,
    unique: true,
    trim: true,
  },
});

module.exports = mongoose.model("category", category);
