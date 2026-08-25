import { NextFunction, Request, Response } from "express";
import AuthorizationRequest, { Schema } from "./AuthorizationRequest";
import chalk from 'chalk';

// TODO: Move to own file
export type ValidatedRequest = Request & { oauth: AuthorizationRequest };

/**
 * Verify OAuth URL parameters before processing the request
 * @param req Express request object
 * @param res Express response object
 * @param next Express next function
 */
export function validate(req: Request, res: Response, next: NextFunction) {
    const result = Schema.safeParse(req.query);
    console.log("Query: ", req.query)

    if(!result.success) {
        console.error(chalk.bold.red("❌ Invalid OAuth parameters"));
        console.error(result.error)

        return res.status(400).json({
            error: "Invalid OAuth 2.1 request parameters",
            details: result.error.message,
        });
    }
    
    const data = result.data;
    (req as ValidatedRequest).oauth = data;

    // TODO: Global loglevels/proper audit and logging
    console.log(chalk.green("✅ Valid OAuth parameters"));

    return next();
}

/**
 * Validate OAuth parameters only when some were supplied.
 *
 * A bare GET of the authorization endpoint renders the first-party login page
 * with no OAuth session, leaving req.oauth undefined. Any query parameters at
 * all mean the caller intended an authorization request, so they go through
 * full validation and a partial or malformed set still yields 400.
 */
export function validateOptional(req: Request, res: Response, next: NextFunction) {
    if (Object.keys(req.query).length === 0) return next();
    return validate(req, res, next);
}