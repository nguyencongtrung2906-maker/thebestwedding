var mongoose = require("mongoose");
var Schema = mongoose.Schema;
var ObjectId = Schema.ObjectId;

var orderSchema = new Schema({
  userId: {
    type: Schema.Types.Mixed,
    ref: "user",
    required: true,
  },
  items: [
    {
      productId: { type: ObjectId, ref: "product", required: true },
      size: { type: String, required: true },
      quantity: { type: Number, required: true, min: 1 },
      price: { type: Number, required: true, min: 0 },
    },
  ],
  note: {
    type: String,
    trim: true,
  },
  customerName: { type: String },
  customerPhone: { type: String },
  customerAddress: { type: String },
  totalPrice: { type: Number },
  status: {
    type: String,
    default: "Chờ xác nhận",
    enum: ["Chờ xác nhận", "Đang xử lý", "Đang giao", "Hoàn thành", "Đã hủy"],
  },
}, {
  timestamps: true
});

module.exports = mongoose.model("order", orderSchema);
