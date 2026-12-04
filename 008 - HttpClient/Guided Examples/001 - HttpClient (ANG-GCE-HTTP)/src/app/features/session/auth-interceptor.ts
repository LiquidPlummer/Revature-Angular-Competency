import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Session } from './session';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(Session).token();
  console.log(`${req.method} ${req.url} ${token ? '(with token)' : '(no token)'}`);

  if (!token) {
    return next(req);
  }
  const authReq = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  return next(authReq);
};
