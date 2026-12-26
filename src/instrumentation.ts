// Runs once when the server starts; the check needs Node modules the edge bundle cannot load
export async function register() {
  if (process.env.NEXT_RUNTIME === 'edge') return;
  const { checkSecuritySettings } = await import('@/lib/gateway/startup-check');
  checkSecuritySettings();
}
