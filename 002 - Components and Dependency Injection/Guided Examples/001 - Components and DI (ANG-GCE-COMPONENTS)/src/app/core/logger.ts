import { Service } from '@angular/core';

@Service()
export class Logger {
  constructor() {
    console.log('Logger created');
  }

  log(message: string) {
    console.log(`[app] ${message}`);
  }
}
