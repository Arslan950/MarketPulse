import { body } from "express-validator";

const businessSetupValidator = () => {
    return [
        body("businessName")
            .trim()
            .notEmpty()
            .withMessage("Business name is required")
            .isLength({ min: 2, max: 100 })
            .withMessage("Business name must be between 2 and 100 characters"),

        body("description")
            .trim()
            .notEmpty()
            .withMessage("Business description is required")
            .isLength({ min: 4 })
            .withMessage("Description should be at least 4 characters to be useful for the LLM"),

        body("website")
            .optional({ checkFalsy: true })
            .trim(),

        body("profilePicture")
            .optional({ checkFalsy: true })
            .trim(),

        body("location")
            .optional({ checkFalsy: true })
            .trim()
            .isString()
            .withMessage("Location must be a string"),
    ];
};

export { businessSetupValidator };