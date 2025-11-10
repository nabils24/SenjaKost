// import {  Request, Response, NextFunction, } from 'express'
// import Joi from 'joi'

// /** create schema when add new menu's data, all of fileds have to be required */
// const addDataSchema = Joi.object({
//     name: Joi.string().required(),
//     email: Joi.string().email().required(),
//     password: Joi.string().min(3).alphanum().required(),
//     role: Joi.string().valid('OWNER', 'SOCIETY').uppercase().required(),
//     alamat: Joi.string().min(5).optional().required(),
//     telephone: Joi.string().pattern(/^[0-9]{10,15}$/).optional().required(),
//     profile_picture: Joi.allow().optional(),
//     user: Joi.optional()
// })

// /** create schema when edit new menu's data, all of fileds have to be required */
// const editDataSchema = Joi.object({
//     name: Joi.string().required(),
//     email: Joi.string().email().required(),
//     password: Joi.string().min(3).alphanum().required(),
//     role: Joi.string().valid('OWNER', 'SOCIETY').uppercase().required(),
//     alamat: Joi.string().min(5).optional().required(),
//     telephone: Joi.string().pattern(/^[0-9]{10,15}$/).optional().required(),
//     profile_picture: Joi.allow().optional(),
//     user: Joi.optional()
// })

// /** create schema when authentication */
// const authSchema = Joi.object({
//     email: Joi.string().email().required(),
//     password: Joi.string().min(3).alphanum().required(),
// })

// export const verifyAddUser = (request: Request, response: Response, next: NextFunction) => {
//     /** validate a request body and grab error if exist */
//     const { error } = addDataSchema.validate(request.body, { abortEarly: false })

//     if (error) {
//         /** if there is an error, then give a response like this */
//         return response.status(200).json({
//             status: false,
//             message: error.details.map(it => it.message).join()
//         })
//     }
//     return next()
// }

// export const verifyEditUser = (request: Request, response: Response, next: NextFunction) => {
//     /** validate a request body and grab error if exist */
//     const { error } = editDataSchema.validate(request.body, { abortEarly: false })

//     if (error) {
//         /** if there is an error, then give a response like this */
//         return response.status(200).json({
//             status: false,
//             message: error.details.map(it => it.message).join()
//         })
//     }
//     return next()
// }

// export const verifyAuthentication = (request: Request, response: Response, next: NextFunction) => {
//     /** validate a request body and grab error if exist */
//     const { error } = authSchema.validate(request.body, { abortEarly: false })

//     if (error) {
//         /** if there is an error, then give a response like this */
//         return response.status(200).json({
//             status: false,
//             message: error.details.map(it => it.message).join()
//         })
//     }
//     return next()
// }


import { Request, Response, NextFunction } from "express";
import Joi from "joi";

const addUserSchema = Joi.object({
    name: Joi.string().required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(3).alphanum().required(),
    role: Joi.string().valid("owner", "society", "useradmin").required(),
    phone: Joi.string().pattern(/^[0-9]{10,15}$/).required(),
    profile_picture: Joi.string().optional()
});

const editUserSchema = Joi.object({
    name: Joi.string(),
    email: Joi.string().email(),
    password: Joi.string().min(3).alphanum(),
    role: Joi.string().valid("owner", "society"),
    phone: Joi.string().pattern(/^[0-9]{10,15}$/),
    profile_picture: Joi.string().optional()
});

const authSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(3).alphanum().required()
});

export const verifyAddUser = (req: Request, res: Response, next: NextFunction) => {
    const { error } = addUserSchema.validate(req.body, { abortEarly: false, allowUnknown: true });
    if (error) {
        return res.status(400).json({
            status: false,
            message: error.details.map(it => it.message).join(", ")
        });
    }
    next();
};

export const verifyEditUser = (req: Request, res: Response, next: NextFunction) => {
    const { error } = editUserSchema.validate(req.body, { abortEarly: false, allowUnknown: true });
    if (error) {
        return res.status(400).json({
            status: false,
            message: error.details.map(it => it.message).join(", ")
        });
    }
    next();
};

export const verifyAuthentication = (req: Request, res: Response, next: NextFunction) => {
    const { error } = authSchema.validate(req.body, { abortEarly: false, allowUnknown: true });
    if (error) {
        return res.status(400).json({
            status: false,
            message: error.details.map(it => it.message).join(", ")
        });
    }
    next();
};
