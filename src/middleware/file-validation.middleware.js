import fs from "fs";
import { fileTypeFromBuffer } from "file-type";

export const filevalidation = (
  allowedtypes = ["image/png", "image/jpeg", "image/jpg"]
) => {
  return async (req, res, next) => {
    const filePath = req.file.path;
    const buffer = fs.readFileSync(filePath);
    const type = await fileTypeFromBuffer(buffer);

    const mime = (type?.mime || req.file.mimetype || "");

    console.log("Detected MIME type:", mime);

    if (!allowedtypes.includes(mime)) {
      fs.unlinkSync(filePath);
      return next(new Error("Invalid file type", { cause: 400 }));
    }

    next();
  };
};
