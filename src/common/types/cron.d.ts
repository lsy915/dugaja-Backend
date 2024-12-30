export class CronJob {
  constructor(params: CronJobParameters); // 객체로 전달 가능
  constructor(
    cronTime: string,
    onTick: () => void,
    onComplete?: () => void,
    start?: boolean,
    timeZone?: string,
    context?: any,
    runOnInit?: boolean,
  );
  start(): void;
  stop(): void;
}
