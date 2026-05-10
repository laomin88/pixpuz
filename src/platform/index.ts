import { WebPlatformAdapter } from './web/adapter';
import type { PlatformAdapter } from './adapter';

let platformAdapter: PlatformAdapter;

export function getPlatformAdapter(): PlatformAdapter {
  if (!platformAdapter) {
    platformAdapter = new WebPlatformAdapter();
  }
  return platformAdapter;
}

// Native platform detection (will be used when Capacitor is added)
let nativeAdapter: PlatformAdapter | null = null;

export function setNativeAdapter(adapter: PlatformAdapter): void {
  nativeAdapter = adapter;
  platformAdapter = adapter;
}

export function isNative(): boolean {
  return nativeAdapter !== null;
}

export function isIOS(): boolean {
  return false;
}

export function isAndroid(): boolean {
  return false;
}

export function isWeb(): boolean {
  return !isNative();
}
