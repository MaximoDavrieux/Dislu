
import { Router, Request, Response } from "express";
import jwt, { JwtPayload } from 'jsonwebtoken';
import { parse } from "cookie";

export function verifyJWT(req: Request, res: Response) {
    const cookies = req.headers.cookie ? parse(req.headers.cookie) : {};
    const token = cookies.token;
    console.log('Token ' + token);

    if (!token) return null;
    try {
        const payload = jwt.verify(token, process.env.JWT!);
        return (payload as JwtPayload).userId;
    } catch (err) {
        return null;
    }
}
