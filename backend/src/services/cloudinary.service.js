import { v2 as cloudinary } from "cloudinary";
import configCloudinary from "../config/cloudinary.js";

export const uploadToCloudinary = (fileBuffer) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "cloudvault",
                resource_type: "auto",
                use_filename: true,
                unique_filename: true,
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        uploadStream.end(fileBuffer);
    });
};

export const deleteFromCloudinary = (
    publicId,
    resourceType
) => {
    return cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
    });
};