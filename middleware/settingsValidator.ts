import { body } from "express-validator";
import Color from "../models/color.js";
import Category from "../models/category.js";
import Equipment from "../models/equipment.js";
import Dealership from "../models/dealership.js";

export const colorValidator = [
    body("name")
    .trim()
    .notEmpty().withMessage("The color name is required.")
    .isLength({ min: 3, max: 30 }).withMessage("The name can have between 3 and 30 characters.")
    .custom(async (value) => {
 
        const existingName = await Color.findOne({
            name: { $regex: `^${value}`, $options: "i" }
        });

        if (existingName) {
            throw new Error("A color with this name already exists.")
        }
        return true;
    }),
    body("price")
    .trim()
    .notEmpty().withMessage("Color must have a price.") 
    .isNumeric().withMessage("Price must be a number.")
    .custom((value) => {
        if (Number(value) < 1) {
            throw new Error("The price must be greater than 0.")
        }
        return true;
    })
];

export const categoryValidator = [
    body("name")
    .trim()
    .notEmpty().withMessage("The category must have a name.")
    .isLength({ min: 3, max: 30 }).withMessage("The name can have between 3 and 30 characters.")
    .custom(async (value) => {
        const existingName = await Category.findOne({
            name: { $regex: `^${value}`, $options: "i" }
        });
        if (existingName) {
            throw new Error("This category name already exists.")
        }
        return true;
    })
];

export const wheelsValidator = [
    body("name")
    .trim()
    .notEmpty().withMessage("Wheels must have a name."),

    body("size")
    .trim()
    .notEmpty().withMessage("Size is required.")
    .isNumeric().withMessage("Size must be a number.")
    .custom((value) => {
        if (Number(value) < 15) {
            throw new Error("The size cannot be less than 15.")
        }
        return true;
    }),
    body("brand")
    .trim()
    .notEmpty().withMessage("The wheels must have a brand."),

    body("price")
    .trim()
    .notEmpty().withMessage("The wheels must have a price.")
    .isNumeric().withMessage("Price must be a number.")
    .custom((value) => {
        if (Number(value) < 1) {
            throw new Error("The price must be greater than 0.")
        }
        return true;
    })
];


export const equipmentVlidator = [
    body("name")
    .trim()
    .notEmpty().withMessage("The name is required.")
    .isLength({ min: 3, max: 30 }).withMessage("The name can have between 3 and 30 characters.")
    .custom(async (value) => {
        const existingName = await Equipment.findOne({
            name: { $regex: `^${value}`, $options: "i" }
        });

        if (existingName) {
            throw new Error("This name already exists.")
        }
    }),

    body("description")
    .trim()
    .notEmpty().withMessage("A description is required.")
    .isLength({ max: 250 }).withMessage("The description cannot have more than 250 characters."),

    body("price")
    .trim()
    .notEmpty().withMessage("Equipment must have a price.")
    .isNumeric().withMessage("Price must be a number.")
    .custom((value) => {
        if (Number(value) < 1) {
            throw new Error("The price must be greater than 0.")
        }
        return true;
    })
];

export const interiorValidator = [
    body("name")
    .trim()
    .notEmpty().withMessage("The name is required.")
    .isLength({ min: 3, max: 30 }).withMessage("The name can have between 3 and 30 characters.")
    .custom(async (value) => {
        const existingName = await Equipment.findOne({
            name: { $regex: `^${value}`, $options: "i" }
        });

        if (existingName) {
            throw new Error("This name already exists.")
        }
    }),

    body("colors")
    .trim()
    .notEmpty().withMessage("The interior must have the selected color."),

    body("material")
    .trim()
    .notEmpty().withMessage("The interior must have material."),

    body("price")
    .trim()
    .notEmpty().withMessage("Equipment must have a price.")
    .isNumeric().withMessage("Price must be a number.")
    .custom((value) => {
        if (Number(value) < 1) {
            throw new Error("The price must be greater than 0.")
        }
        return true;
    })
];

export const packageValidator = [
    body("name")
    .trim()
    .notEmpty().withMessage("The name is required.")
    .isLength({ min: 3, max: 30 }).withMessage("The name can have between 3 and 30 characters.")
    .custom(async (value) => {
        const existingName = await Equipment.findOne({
            name: { $regex: `^${value}`, $options: "i" }
        });

        if (existingName) {
            throw new Error("This name already exists.")
        }
    }),

    body("description")
    .trim()
    .notEmpty().withMessage("A description is required.")
    .isLength({ max: 250 }).withMessage("The description cannot have more than 250 characters."),

    body("equipment")
    .trim()
    .notEmpty().withMessage("The package must have the selected equipment."),

    body("price")
    .trim()
    .notEmpty().withMessage("Equipment must have a price.")
    .isNumeric().withMessage("Price must be a number.")
    .custom((value) => {
        if (Number(value) < 1) {
            throw new Error("The price must be greater than 0.")
        }
        return true;
    })
];

export const dealershipValidator = [
    body("name")
    .notEmpty().withMessage("The Dealership name is required.")
    .isLength({ min: 3, max: 60 }).withMessage("The name can have between 3 and 60 characters.")
    .custom(async(value) => {
       const existingName = await Dealership.findOne({
          name: { $regex: `${value}`, $options: "i" }
       });
       if (existingName) {
            throw new Error("This name already exists.")
        }
    }),

    body("city")
    .trim()
    .notEmpty().withMessage("The city is required.")
    .isLength({ min: 2, max: 60 }).withMessage("The city must have between 2 and 60 characters."),

    body("address")
    .trim()
    .notEmpty().withMessage("The dealership address is required.")
    .isLength({ min: 3, max: 60 }).withMessage("The address must have between 3 and 60 characters.")
    .custom(async(value) => {
        const existingName = await Dealership.findOne({
          address: { $regex: `${value}`, $options: "i" }
       });
       if (existingName) {
            throw new Error("This name already exists.")
        }
    }),

    body("phone")
    .trim()
    .notEmpty().withMessage("A phone number is required.")
    .isLength({ min: 7, max: 25 }).withMessage("The phone must have between 7 and 25 characters")
    .custom(async(value) => {
        const existingName = await Dealership.findOne({
          phone: value
         });
          if (existingName) {
                throw new Error("This name already exists.")
           }
    }),

    body("email")
    .trim()
    .notEmpty().withMessage("Email is required.")
    .isEmail()
    .normalizeEmail(),

    body("workingHours")
    .trim()
    .notEmpty().withMessage("Working hours is required")
    .isLength({ min: 3, max: 15 })
];


export const updateDealershipValidator = [
    body("name")
    .optional()
    .trim()
    .notEmpty().withMessage("The Dealership name is required.")
    .isLength({ min: 3, max: 60 })
    .withMessage("The name can have between 3 and 60 characters.")
    .custom(async (value, { req }) => {
        const existingName = await Dealership.findOne({
            name: { $regex: `^${value}$`, $options: "i" },
            _id: { $ne: req.params?.shopId }
        });

        if (existingName) {
            throw new Error("This name already exists.");
        }

        return true;
    }),

    body("city")
    .optional()
    .trim()
    .notEmpty().withMessage("The city is required.")
    .isLength({ min: 2, max: 60 })
    .withMessage("The city must have between 2 and 60 characters."),

    body("address")
    .optional()
    .trim()
    .notEmpty().withMessage("The dealership address is required.")
    .isLength({ min: 3, max: 60 })
    .withMessage("The address must have between 3 and 60 characters.")
    .custom(async (value, { req }) => {
        const existingAddress = await Dealership.findOne({
            address: { $regex: `^${value}$`, $options: "i" },
            _id: { $ne: req.params?.shopId }
        });

        if (existingAddress) {
            throw new Error("This address already exists.");
        }

        return true;
    }),

    body("phone")
    .optional()
    .trim()
    .notEmpty().withMessage("A phone number is required.")
    .isLength({ min: 7, max: 25 })
    .withMessage("The phone must have between 7 and 25 characters.")
    .custom(async (value, { req }) => {
        const existingPhone = await Dealership.findOne({
            phone: value,
            _id: { $ne: req.params?.shopId }
        });

        if (existingPhone) {
            throw new Error("This phone number already exists.");
        }

        return true;
    }),

    body("email")
    .optional()
    .trim()
    .notEmpty().withMessage("Email is required.")
    .isEmail().withMessage("Please enter a valid email.")
    .normalizeEmail(),

    body("workingHours")
    .optional()
    .trim()
    .notEmpty().withMessage("Working hours is required.")
    .isLength({ min: 3, max: 15 })
];









