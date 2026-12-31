// next/experimental/testing/server redirects Next's React contexts for every module loaded after it, in all test
// files of the run. Loading the hooks first keeps them on the contexts that component tests provide
import 'next/navigation';

process.env.VAULT_RPC_URL ??= 'https://rpc.example';
process.env.VAULT_ADDRESS ??= `0x${'1'.repeat(40)}`;
