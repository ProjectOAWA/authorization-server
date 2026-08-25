import express, { Express } from "express";
import bodyparser from 'body-parser';
import cookieParser from 'cookie-parser';
import rateLimit from "express-rate-limit";
import * as routes from "./routes";

export function createApp(): Express {
    const app = express();

    // Trust the nginx container's X-Forwarded-For so the rate limiter keys 
    // on the real client rather than the proxy
    app.set('trust proxy', '172.16.0.0/12');

    // Use before rate limiter to avoid using up the rate limit on static assets
    app.use('/static', express.static('static'));

    app.use(rateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        limit: Number(process.env.RATE_LIMIT_MAX) || 25,
        ipv6Subnet: 42,
        // skip: (req) => req.path.startsWith('/static/'),
    }));

    // 
    app.use(bodyparser.json());
    app.use(cookieParser());

    routes.register(app);

    return app;
}
