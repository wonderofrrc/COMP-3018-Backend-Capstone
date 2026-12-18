import morgan, { StreamOptions } from "morgan";
import fs from "fs";
import path from "path";
import { Request, Response } from "express";

const logsDir: string = path.join(__dirname, "../../../../logs");

/**
 * Appends a log line to the given log file inside the logs folder.
 * @param filename - Log file name
 * @param message - Log message to append
 * @returns void
 */
const writeLog = (filename: string, message: string): void => {
    if (!fs.existsSync(logsDir)) {
        fs.mkdirSync(logsDir, { recursive: true });
    }
    fs.appendFileSync(path.join(logsDir, filename), message);
};

const accessLogStream: StreamOptions = {
    write: (message: string): void => {
        writeLog("access.log", message);
    },
};

const errorLogStream: StreamOptions = {
    write: (message: string): void => {
        writeLog("error.log", message);
    },
};

const accessLogger = morgan("combined", { stream: accessLogStream });

const errorLogger = morgan("combined", {
    stream: errorLogStream,
    skip: (_req: Request, res: Response): boolean => res.statusCode < 400,
});

const consoleLogger = morgan("dev");

export { accessLogger, errorLogger, consoleLogger };
