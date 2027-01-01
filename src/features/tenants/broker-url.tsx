'use client';

import * as React from 'react';

// Public address of broker-svc, where brokers send their trades; empty when it is not configured
const BrokerUrlContext = React.createContext('');

export const BrokerUrlProvider = BrokerUrlContext.Provider;

export const useBrokerUrl = (): string => React.useContext(BrokerUrlContext);
