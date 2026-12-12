// Barrel for Zentrix primitives; implementations live in ./parts/*
export * from './parts/card';
export * from './parts/badges';
export * from './parts/controls';
export * from './parts/data';
export * from './parts/admin';
export * from './parts/analytics';

// Client component with an animated indicator; re-exported for existing imports
export { ZSegmented, type ZSegmentOption, type ZSegmentedProps } from './segmented';
