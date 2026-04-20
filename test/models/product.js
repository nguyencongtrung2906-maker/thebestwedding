var mongoose = require("mongoose");
var Schema = mongoose.Schema;
var ObjectId = Schema.ObjectId;

var productSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  description: {
    type: String,
    trim: true,
  },
  categoryId: {
    type: ObjectId,
    ref: "category",
    required: true,
  },
  images: [String],
  variants: [
    {
      size: { type: String, required: true },
      stock: { type: Number, required: true, min: 0 },
    },
  ],
  viewed: {
    type: Number,
    default: 0,
  },
  gender: {
    type: String,
    enum: ["nam", "nữ", "cặp đôi"],
    required: true,
  },
}, {
  timestamps: true
});

module.exports = mongoose.model("product", productSchema);
