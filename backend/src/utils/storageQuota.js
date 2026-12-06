import User from "../models/user.model.js";

// Atomically reserve storage before starting upload
export const reserveStorage = async (userId, fileSize) => {
    return User.findOneAndUpdate(
        {
            _id: userId,

            // Ensure used storage + requested size <= storage limit
            $expr: {
                $lte: [
                    {
                        $add: [
                            { $ifNull: ["$storageUsed", 0] },
                            fileSize,
                        ],
                    },
                    "$storageLimit",
                ],
            },
        },
        {
            $inc: {
                storageUsed: fileSize,
            },
        },
        {
            new: true,
        }
    );
};

// Release previously reserved storage
export const releaseStorage = async (userId, fileSize) => {
    return User.updateOne(
        {
            _id: userId,
            storageUsed: { $gte: fileSize },
        },
        {
            $inc: {
                storageUsed: -fileSize,
            },
        }
    );
};
