// Barrel for Zentrix primitives; implementations live in ./parts/*
export * from './parts/card';
export * from './parts/badges';
export * from './parts/controls';
export * from './parts/data';

// Client component with an animated indicator; re-exported for existing imports
export { ZSegmented, type ZSegmentOption, type ZSegmentedProps } from './segmented';
