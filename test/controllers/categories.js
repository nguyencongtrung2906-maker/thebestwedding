const category = require("../models/category.js");
const Category = require("../models/category.js");

const getAllCategories = async (req, res) => {
  try {
    const category = await Category.find();
    res.json(category);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getCategoriesById = async (req, res) => {
  try {
    const id = req.params.id;
    const category = await Category.findById(id);
    if (category == null) {
      return res.status(404).json({ message: "không tìm thấy danh mục" });
    }
    res.json({
      id: category._id,
      name: category.name,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getCategoriesByName = async (req, res) => {
  try {
    const name = req.params.name;
    const category = await Category.find({
      name: { $regex: name, $options: "i" },
    });
    if (category.length == null) {
      return res.status(404).json({ message: "không tìm thấy danh mục" });
    }
    res.json(category);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createCategories = async (req, res) => {
  try {
    const { name } = req.body;
    const category = new Category({
      name: name,
    });
    await category.save();
    res.status(201).json({
      id: category._id,
      name: category.name,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateCategories = async (req, res) => {
  try {
    const id = req.params.id;
    const { name } = req.body;
    const categories = await Category.findById(id);
    if (categories == null) {
      return res.status(404).json({ message: "không tìm thấy danh mục" });
    }
    categories.name = name;
    await categories.save();
    res.json({
      id: categories._id,
      name: categories.name,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const id = req.params.id;
    const categories = await Category.findById(id);
    if (categories == null) {
      return res.status(404).json({ message: "không tìm thấy danh mục" });
    }
    await categories.deleteOne({ _id: id });
    res.status(203).json({ message: "đã xóa danh mục" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getAllCategories,
  getCategoriesById,
  getCategoriesByName,
  createCategories,
  updateCategories,
  deleteCategory,
};
