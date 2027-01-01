import type { IssueContent } from './issue-content';

const GITHUB_API_URL = 'https://api.github.com';
const GITHUB_API_VERSION = '2022-11-28';
// GitHub rejects requests without a User-Agent, and Workers do not send one
const GITHUB_USER_AGENT = 'zentrix-admin-feedback';
const GITHUB_TIMEOUT_MS = 10_000;

interface GithubConfig {
  token: string;
  repo: string;
}

// Read at run time: the token is a Worker secret. Without both values the feedback button stays hidden
export function readGithubConfig(): GithubConfig | null {
  const token = process.env.GITHUB_FEEDBACK_TOKEN;
  const repo = process.env.GITHUB_FEEDBACK_REPO;
  return token && repo ? { token, repo } : null;
}

export async function createIssue(
  { token, repo }: GithubConfig,
  content: IssueContent
): Promise<number> {
  const res = await fetch(`${GITHUB_API_URL}/repos/${repo}/issues`, {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': GITHUB_USER_AGENT,
      'X-GitHub-Api-Version': GITHUB_API_VERSION
    },
    body: JSON.stringify(content),
    signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS)
  });
  if (!res.ok) throw new Error(`GitHub trả về ${res.status}`);
  const issue: { number: number } = await res.json();
  return issue.number;
}
