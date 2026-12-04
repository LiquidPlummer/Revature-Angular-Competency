import { AbstractControl, ValidationErrors } from '@angular/forms';

export function notAllCaps(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value;
  const shouting = /[A-Z]/.test(value) && value === value.toUpperCase();
  return shouting ? { allCaps: true } : null;
}
