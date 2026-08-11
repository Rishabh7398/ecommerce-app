import cloudinary from "../config/cloudinary.js";


const uploadBuffer = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "shopeasy-products" },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });


export const uploadImages = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No images provided" });
    }
    const results = await Promise.all(req.files.map((file) => uploadBuffer(file.buffer)));
    const urls = results.map((r) => r.secure_url);
    res.status(201).json({ urls });
  } catch (error) {
    next(error);
  }
};