
const { randomBytes } = require("crypto");
const Url = require("../models/Url");

// Create Short URL
const createShortUrl = async (req, res) => {
    try {
        const { originalUrl } = req.body;

        // 1. Check whether URL is provided
        if (!originalUrl || typeof originalUrl !== "string") {
            return res.status(400).json({
                success: false,
                message: "Original URL is required"
            });
        }

        // 2. Validate URL
        let parsedUrl;

        try {
            parsedUrl = new URL(originalUrl.trim());
        } catch {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid URL"
            });
        }

        // Allow only HTTP and HTTPS
        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            return res.status(400).json({
                success: false,
                message: "Only HTTP and HTTPS URLs are allowed"
            });
        }

        const normalizedUrl = parsedUrl.toString();

        // 3. Check whether this user already shortened this URL
        const existingUrl = await Url.findOne({
            user: req.user.id,
            originalUrl: normalizedUrl
        });

        if (existingUrl) {
            return res.status(200).json({
                success: true,
                message: "URL already exists",
                shortUrl: `${process.env.BASE_URL}/${existingUrl.shortCode}`,
                data: existingUrl
            });
        }

        // 4. Generate a unique short code and save
        let savedUrl = null;

        for (let attempt = 0; attempt < 5; attempt++) {
            const shortCode = randomBytes(5).toString("hex");

            try {
                savedUrl = await Url.create({
                    user: req.user.id,
                    originalUrl: normalizedUrl,
                    shortCode
                });

                break;
            } catch (error) {
                // Handle duplicate URL or short-code collision
                if (error.code === 11000) {
                    const duplicateUrl = await Url.findOne({
                        user: req.user.id,
                        originalUrl: normalizedUrl
                    });

                    if (duplicateUrl) {
                        return res.status(200).json({
                            success: true,
                            message: "URL already exists",
                            shortUrl: `${process.env.BASE_URL}/${duplicateUrl.shortCode}`,
                            data: duplicateUrl
                        });
                    }

                    // Retry if short-code collision occurs
                    continue;
                }

                throw error;
            }
        }

        if (!savedUrl) {
            return res.status(500).json({
                success: false,
                message: "Could not generate a unique short code. Please try again."
            });
        }

        // 5. Return generated short URL
        return res.status(201).json({
            success: true,
            message: "Short URL created successfully",
            shortUrl: `${process.env.BASE_URL}/${savedUrl.shortCode}`,
            data: savedUrl
        });

    } catch (error) {
        console.error("Create Short URL Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// Redirect Short URL and Track Clicks
const redirectUrl = async (req, res) => {
    try {
        const { shortCode } = req.params;

        // Find URL and increment clicks atomically
        const url = await Url.findOneAndUpdate(
            { shortCode },
            { $inc: { clicks: 1 } },
            { new: true }
        );

        // Check whether short URL exists
        if (!url) {
            return res.status(404).json({
                success: false,
                message: "Short URL not found"
            });
        }

        // Redirect to original URL
        return res.redirect(url.originalUrl);

    } catch (error) {
        console.error("Redirect URL Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// Get Logged-in User's URLs with Pagination and Search
const getUserUrls = async (req, res) => {
    try {
        // 1. Get pagination and search values
        const pageValue = req.query.page ?? "1";
        const limitValue = req.query.limit ?? "5";
        const searchValue = req.query.search ?? "";

        // 2. Validate query parameter types
        if (
            typeof pageValue !== "string" ||
            typeof limitValue !== "string" ||
            typeof searchValue !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid query parameters"
            });
        }

        // 3. Convert values
        const page = Number(pageValue);
        const limit = Number(limitValue);
        const search = searchValue.trim();

        // 4. Validate pagination values
        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid page or limit. Page must be at least 1 and limit must be between 1 and 50."
            });
        }

        // 5. Calculate records to skip
        const skip = (page - 1) * limit;

        // 6. Build query for the logged-in user
        const query = {
            user: req.user.id
        };

        // 7. Add search condition if search text is provided
        if (search) {
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            query.originalUrl = {
                $regex: escapedSearch,
                $options: "i"
            };
        }

        // 8. Fetch URLs and total count
        const [urls, totalUrls] = await Promise.all([
            Url.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .select("-__v"),

            Url.countDocuments(query)
        ]);

        // 9. Calculate total pages
        const totalPages = Math.ceil(totalUrls / limit);

        // 10. Return response
        return res.status(200).json({
            success: true,
            message: "URLs fetched successfully",
            pagination: {
                totalUrls,
                currentPage: page,
                totalPages,
                limit,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1
            },
            data: urls
        });

    } catch (error) {
        console.error("Get User URLs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


module.exports = {
    createShortUrl,
    redirectUrl,
    getUserUrls
};
