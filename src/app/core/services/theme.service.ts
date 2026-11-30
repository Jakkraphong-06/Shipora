import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly storageKey = 'shipora-theme';
  readonly mode = signal<ThemeMode>(this.readMode());

  constructor() {
    this.document.documentElement.setAttribute('data-theme', this.mode());
  }

  toggle(): void {
    this.setMode(this.mode() === 'dark' ? 'light' : 'dark');
  }

  private readMode(): ThemeMode {
    return this.document.defaultView?.localStorage.getItem(this.storageKey) ===
      'dark'
      ? 'dark'
      : 'light';
  }

  private setMode(mode: ThemeMode): void {
    this.document.defaultView?.localStorage.setItem(this.storageKey, mode);
    this.mode.set(mode);
    this.document.documentElement.setAttribute('data-theme', mode);
  }
}
