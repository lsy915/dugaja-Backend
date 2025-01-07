import { Injectable, OnApplicationShutdown, OnModuleInit } from "@nestjs/common";
import pino from 'pino';
import * as fs from 'fs';
import * as path from 'path';
import * as cron from 'node-cron';

@Injectable()
export class CustomLoggerService implements OnModuleInit, OnApplicationShutdown {
  private readonly logger;
  private readonly logDirectory = path.join(__dirname, '..', '..', 'logs');
  private readonly currentLogFile = path.join(this.logDirectory, 'app.log');
  private readonly expirationPeriod = 10;
  
  constructor() {
    if (!fs.existsSync(this.logDirectory)) {
      fs.mkdirSync(this.logDirectory);
    }
    if (!fs.existsSync(this.currentLogFile)) {
      fs.writeFileSync(this.currentLogFile, '');
    }

    this.logger = pino(
      {
        level: 'info',
        timestamp: pino.stdTimeFunctions.isoTime,
      },
      pino.destination({
        dest: `${this.logDirectory}/app.log`,
        minLength: 1024,
        sync: false,
      }),
    );
  }

  onModuleInit() {
    cron.schedule('0 0 * * *', this.rotateLogs.bind(this));

    cron.schedule('0 1 * * *', this.deleteLogs.bind(this));
  }

  onApplicationShutdown() {
    this.logger.flush();
  }

  private rotateLogs() {
    const date = new Date();
    const formattedDate = date.toISOString().split('T')[0];
    const newLogFile = path.join(this.logDirectory, `${formattedDate}.log`);

    if (fs.existsSync(this.currentLogFile)) {
      fs.copyFileSync(this.currentLogFile, newLogFile);
      fs.writeFileSync(this.currentLogFile, '');
    }
  }

  private deleteLogs() {
    const files = fs.readdirSync(this.logDirectory);
    const now = Date.now();

    files.forEach((file) => {
      const filePath = path.join(this.logDirectory, file);
      const stats = fs.statSync(filePath);
      const fileAgeInDays = (now - stats.mtime.getTime()) / (1000 * 60 * 60 * 24);

      if (fileAgeInDays > this.expirationPeriod) {
        fs.unlinkSync(filePath);
      }
    });
  }

  log(message: any, ...optionalParams: any[]) {
    this.logger.info({ message, optionalParams });
    console.log(message, ...optionalParams);
  }

  error(message: any, trace?: string) {
    this.logger.error({ message, trace});
    console.error(message, trace);
  }

  warn(message: any) {
    this.logger.warn({ message });
    console.warn(message);
  }

  debug(message: any) {
    this.logger.debug({ message });
    console.debug(message);
  }

  verbose(message: any) {
    this.logger.trace({ message });
    console.log(message);
  }
}