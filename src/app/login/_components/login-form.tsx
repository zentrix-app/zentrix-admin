'use client';

import * as React from 'react';
import { CredentialsStep } from './credentials-step';
import { LoginStep, STEP_COPY, type Credentials } from './login-steps';
import { TotpStep } from './totp-step';
import { useAdminLogin } from './use-admin-login';

const EMPTY_CREDENTIALS: Credentials = { email: '', password: '' };

export function LoginForm() {
  const [step, setStep] = React.useState(LoginStep.CREDENTIALS);
  const [credentials, setCredentials] = React.useState(EMPTY_CREDENTIALS);
  const { login, isSubmitting, error, clearError } = useAdminLogin();
  const { title, description } = STEP_COPY[step];

  const handleNext = (next: Credentials) => {
    setCredentials(next);
    setStep(LoginStep.TOTP);
  };

  const handleBack = () => {
    clearError();
    setStep(LoginStep.CREDENTIALS);
  };

  return (
    <div className='flex flex-col gap-8'>
      <div className='max-w-xl'>
        <h1 className='m-0 text-[2rem] leading-[1.15] font-bold tracking-[-0.03em] text-balance sm:text-4xl lg:text-5xl lg:leading-[1.15]'>
          {title}
        </h1>
        <p className='text-z-muted m-0 mt-3 max-w-md text-[15px] leading-relaxed'>{description}</p>
      </div>
      <div className='w-full sm:max-w-sm'>
        {step === LoginStep.CREDENTIALS ? (
          <CredentialsStep initial={credentials} onNext={handleNext} />
        ) : (
          <TotpStep
            email={credentials.email}
            isSubmitting={isSubmitting}
            error={error}
            onSubmit={(code) => login(credentials, code)}
            onBack={handleBack}
          />
        )}
      </div>
    </div>
  );
}
