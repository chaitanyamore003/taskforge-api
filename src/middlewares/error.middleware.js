const STATUS_CODE_MAP = {
    400: "BAD_REQUEST",
    401: "UNAUTHORIZED",
    403: "FORBIDDEN",
    404: "NOT_FOUND",
    409: "CONFLICT",
};

const PRISMA_ERROR_MAP = {
    P2002: { statusCode: 409, code: "CONFLICT", message: "A record with this value already exists" },
    P2003: { statusCode: 400, code: "INVALID_REFERENCE", message: "Invalid resource reference" },
    P2023: { statusCode: 400, code: "INVALID_ID", message: "Invalid resource identifier format" },
    P2025: { statusCode: 404, code: "NOT_FOUND", message: "Requested resource was not found" },
};

// Middleware for handling all application errors centrally.
const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let code = err.code || STATUS_CODE_MAP[statusCode] || "INTERNAL_SERVER_ERROR";
    let message = err.message || "Internal Server Error";

    // Handle malformed JSON request bodies.
    if (err.type === "entity.parse.failed" || (err instanceof SyntaxError && err.status === 400)) {
        statusCode = 400;
        code = "INVALID_JSON";
        message = "Invalid JSON payload";
    }

    // Map known Prisma errors to clean client-facing HTTP responses.
    if (err.code && PRISMA_ERROR_MAP[err.code]) {
        const mapped = PRISMA_ERROR_MAP[err.code];
        statusCode = mapped.statusCode;
        code = mapped.code;
        message = mapped.message;
    }

    // Log unexpected errors and avoid leaking internal details.
    if (statusCode === 500) {
        console.error(err);
        code = "INTERNAL_SERVER_ERROR";
        message = "Internal Server Error";
    }

    // Send a consistent JSON error response (includes both legacy top-level fields and structured error object).
    res.status(statusCode).json({
        success: false,
        message,
        error: {
            code,
            message,
        },
    });
};

// Export the middleware.
module.exports = errorHandler;