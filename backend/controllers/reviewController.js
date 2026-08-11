import Review from "../models/Review.js";
import Product from "../models/Product.js";

const recalcProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { _id: "$product", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  const avg = stats[0]?.avg || 0;
  const count = stats[0]?.count || 0;
  await Product.findByIdAndUpdate(productId, {
    ratingAverage: Math.round(avg * 10) / 10,
    ratingCount: count,
    numReviews: count,
  });
};

export const getReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    next(error);
  }
};

export const createReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const exists = await Review.findOne({ product: req.params.productId, user: req.user._id });
    if (exists) {
      return res.status(400).json({ message: "You already reviewed this product" });
    }
    const review = await Review.create({
      product: req.params.productId,
      user: req.user._id,
      name: req.user.name,
      rating,
      comment,
    });
    await recalcProductRating(req.params.productId);
    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
};
export const updateReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found" });
    if (String(review.user) !== String(req.user._id)) {
      return res.status(403).json({ message: "Not your review" });
    }
    if (rating !== undefined) review.rating = rating;
    if (comment !== undefined) review.comment = comment;
    await review.save();
    await recalcProductRating(review.product);
    res.json(review);
  } catch (error) {
    next(error);
  }
};
export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found" });
    if (String(review.user) !== String(req.user._id)) {
      return res.status(403).json({ message: "Not your review" });
    }
    const productId = review.product;
    await review.deleteOne();
    await recalcProductRating(productId);
    res.json({ message: "Review deleted" });
  } catch (error) {
    next(error);
  }
};
