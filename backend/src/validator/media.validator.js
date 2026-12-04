
import { z } from "zod";

// Validate media listing query parameters
export const getMediaQuerySchema = z.object({
    page: z.coerce.number().int().positive().optional(),

    limit: z.coerce.number().int().positive().max(50).optional(),

    search: z.string().trim().max(100).optional(),

    type: z.enum(["all", "image", "video"]).optional(),

    sort: z.enum([
        "newest",
        "oldest",
        "largest",
        "smallest",
    ]).optional(),

    folderId: z.string().optional(),
});

// Validate media ID parameter
export const mediaIdSchema = z.object({
    mediaId: z.string().regex(
        /^[a-f\d]{24}$/i,
        "Invalid media ID."
    ),
});

// Validate folder ID in move request
export const moveMediaSchema = z.object({
    folderId: z.union([
        z.string().regex(/^[a-f\d]{24}$/i),
        z.null(),
    ]),
});
