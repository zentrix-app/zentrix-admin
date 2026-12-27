// next/experimental/testing/server redirects Next's React contexts for every module loaded after it, in all test
// files of the run. Loading the hooks first keeps them on the contexts that component tests provide
import 'next/navigation';
