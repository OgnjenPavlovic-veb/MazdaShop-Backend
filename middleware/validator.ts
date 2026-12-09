import type { Request, Response, NextFunction } from "express";
import { body, validationResult } from "express-validator";


export const validate = async ( req: Request, res: Response, next: NextFunction ) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    } catch (err) {
        console.error("Error in validate function, backend", err);
        return res.status(500).json({ message: "Server error. "});
    }
}

const isObjectId = (value: string) => /^[0-9a-fA-F]{24}$/.test(value);


export const registerValidator = [
    body("firstName")
    .notEmpty().withMessage("First name is required.")
    .isLength({ min: 3, max: 30 }).withMessage("firstName must be between 3 and 30 characters.")
    .trim(),
    body("lastName")
    .notEmpty().withMessage("Last name is required.")
    .isLength({ min: 3, max: 30 }).withMessage("lastName must be between 3 and 30 characters.")
    .trim(),
    body("email")
    .trim()
    .notEmpty().withMessage("Email is required.")
    .isEmail()
    .normalizeEmail(),
    body("password")
    .notEmpty().withMessage("Password is required.")
    .trim()
    .isLength({ min: 8 }).withMessage("Password must have at least 8 characters."),
    body("passwordConfirm")
    .notEmpty().withMessage("A repeated password is required.")
    .custom((value, { req }) => {
        if (value !== req.body.password) {
            throw new Error("Passwords do not match.")
        }
        return true;
    })
];

export const loginValidator = [
    body("email")
    .trim()
    .notEmpty().withMessage("Email is required.")
    .isEmail()
    .normalizeEmail(),
    body("password")
    .notEmpty().withMessage("Password is required.")
    .trim()
    .isLength({ min: 8 }).withMessage("Password must have at least 8 characters.")
];

export const passwordChangeValidator = [
    body("currentPassword")
    .notEmpty().withMessage("Password is required.")
    .trim()
    .isLength({ min: 8 }).withMessage("Password must have at least 8 characters."),
    body("newPassword")
    .notEmpty().withMessage("New Password is required.")
    .trim()
    .isLength({ min: 8 }).withMessage("Password must have at least 8 characters."),
    body("passwordConfirm")
    .notEmpty().withMessage("A repeated password is required.")
    .custom((value, { req }) => {
        if (value !== req.body.newPassword) {
            throw new Error("Passwords do not match.")
        }
        return true;
    })
];

export const updateProfileValidator = [
    body("firstName")
    .notEmpty().withMessage("First name is required.")
    .isLength({ min: 3, max: 30 }).withMessage("firstName must be between 3 and 30 characters.")
    .trim(),
    body("lastName")
    .notEmpty().withMessage("Last name is required.")
    .isLength({ min: 3, max: 30 }).withMessage("lastName must be between 3 and 30 characters.")
    .trim()
];

export const createCarModelValidator = [
    body("carModel")
    .trim()
    .notEmpty().withMessage("You must enter the car model name.")
    .isLength({ max: 30 }).withMessage("Car model name can have a maximum of 30 characters."),

    body("description")
    .trim()
    .notEmpty().withMessage("You must enter the car description.")
    .isLength({ max: 550 }).withMessage("Car description can have a maximum of 250 characters."),

    body("price")
    .notEmpty().withMessage("You must enter the price of the car.")
    .isNumeric().withMessage("Price must be a number.")
    .custom((value) => {
        if (Number(value) < 1) {
            throw new Error("The price of the car must be greater than 0.");
        }
        return true;
    }),

    body("stock")
    .notEmpty().withMessage("You must enter the number of available cars.")
    .isNumeric().withMessage("Stock must be a number.")
    .custom((value) => {
        if (Number(value) < 1) {
            throw new Error("Must have at least 1 car available.");
        }
        return true;
    }),

    body("carPackage")
    .notEmpty().withMessage("You must select the equipment package that the car will have.")
    .custom((value) => {
        if (!isObjectId(value)) {
            throw new Error("Invalid carPackage ID format.");
        }
        return true;
    }),

    body("interior")
    .notEmpty().withMessage("You must enter the type of car interior.")
    .custom((value) => {
        if (!isObjectId(value)) {
            throw new Error("Invalid interior ID format.");
        }
        return true;
    }),

    body("color")
    .notEmpty().withMessage("You must choose the color of the car.")
    .custom((value) => {
        if (!isObjectId(value)) {
            throw new Error("Invalid color ID format.");
        }
        return true;
    }),

    body("wheels")
    .notEmpty().withMessage("You have to choose wheels for the car.")
    .custom((value) => {
        if (!isObjectId(value)) {
            throw new Error("Invalid wheels ID format.");
        }
        return true;
    }),

    body("category")
    .notEmpty().withMessage("You must select a car category.")
    .custom((value) => {
        if (!isObjectId(value)) {
            throw new Error("Invalid category ID format.");
        }
        return true;
    }),

    body("images")
    .custom((_, { req }) => {
        const files = req.files as Express.Multer.File[] | undefined;

        if (!files || files.length === 0 ) {
            throw new Error("The car must have at least one picture.");
        }
        return true;
    })
];

export const updateCarValidator = [
    body("carModel")
    .trim()
    .notEmpty().withMessage("You must enter the car model name.")
    .isLength({ max: 30 }).withMessage("Car model name can have a maximum of 30 characters."),

    body("description")
    .trim()
    .notEmpty().withMessage("You must enter the car description.")
    .isLength({ max: 550 }).withMessage("Car description can have a maximum of 250 characters."),

    body("price")
    .notEmpty().withMessage("You must enter the price of the car.")
    .isNumeric().withMessage("Price must be a number.")
    .custom((value) => {
        if (Number(value) < 1) {
            throw new Error("The price of the car must be greater than 0.");
        }
        return true;
    }),

    body("stock")
    .notEmpty().withMessage("You must enter the number of available cars.")
    .isNumeric().withMessage("Stock must be a number.")
    .custom((value) => {
        if (Number(value) < 1) {
            throw new Error("Must have at least 1 car available.");
        }
        return true;
    }),

    body("carPackage")
    .notEmpty().withMessage("You must select the equipment package that the car will have.")
    .custom((value) => {
        if (!isObjectId(value)) {
            throw new Error("Invalid carPackage ID format.");
        }
        return true;
    }),

    body("interior")
    .notEmpty().withMessage("You must enter the type of car interior.")
    .custom((value) => {
        if (!isObjectId(value)) {
            throw new Error("Invalid interior ID format.");
        }
        return true;
    }),

    body("color")
    .notEmpty().withMessage("You must choose the color of the car.")
    .custom((value) => {
        if (!isObjectId(value)) {
            throw new Error("Invalid color ID format.");
        }
        return true;
    }),

    body("wheels")
    .notEmpty().withMessage("You have to choose wheels for the car.")
    .custom((value) => {
        if (!isObjectId(value)) {
            throw new Error("Invalid wheels ID format.");
        }
        return true;
    }),

    body("category")
    .notEmpty().withMessage("You must select a car category.")
    .custom((value) => {
        if (!isObjectId(value)) {
            throw new Error("Invalid category ID format.");
        }
        return true;
    }),
    
    body("images")
    .custom((_, { req }) => {
        const newFiles = req.files as Express.Multer.File[] | undefined;
        let existingImages = req.body.existingImages;

        if (typeof existingImages === "string") {
            try {
                existingImages = JSON.parse(existingImages);
            } catch (e) {
                existingImages = [];
            }
        }

        const existingCount = Array.isArray(existingImages) ? existingImages.length : 0;
        const newCount = newFiles ? newFiles.length : 0;
        const totalCount = existingCount + newCount;

        if (totalCount === 0 ) {
            throw new Error("The car must have at least one picture.");
        }
        return true;
    })
];

