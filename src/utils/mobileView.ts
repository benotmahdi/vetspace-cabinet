export const MOBILE_BREAKPOINT_PX = 768;

export type MobileTabId = 'home' | 'services' | 'guide' | 'visit';

export const MOBILE_TABS: readonly MobileTabId[] = ['home', 'services', 'guide', 'visit'] as const;

export function isValidMobileTab(value: string | null | undefined): value is MobileTabId {
  return value === 'home' || value === 'services' || value === 'guide' || value === 'visit';
}

/**
 * Automatically determines whether the phone-optimized UI should render
 * based strictly on viewport width (< 768px).
 */
export function isPhoneViewport(viewportWidth: number): boolean {
  return viewportWidth < MOBILE_BREAKPOINT_PX;
}
