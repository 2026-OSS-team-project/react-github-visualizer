import axios from 'axios';

// GitHub API 프록시 (https://github.com/ggm77/github-proxy)
// 토큰은 프록시 서버에만 있으므로 프론트에서는 보내지 않습니다.
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'https://github.seohamin.com/api/github';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    Accept: 'application/vnd.github.v3+json',
  },
});

export const getUser = async (username) => {
  const response = await api.get(`/users/${username}`);
  return response.data;
};

export const REPOS_PER_PAGE = 100;

export const getUserRepos = async (username, page = 1) => {
  const response = await api.get(`/users/${username}/repos`, {
    params: { per_page: REPOS_PER_PAGE, page, sort: 'updated', direction: 'desc' },
  });
  return response.data;
};

// Totals over every owned public repository (forks excluded): { stats: { totalStars, totalForks, truncated } }
export const getProfileSummary = async (username) => {
  const response = await api.get(`/graphql/users/${username}/profile`);
  return response.data;
};

// Up to six repositories pinned on the profile
export const getPinnedRepos = async (username) => {
  const response = await api.get(`/graphql/users/${username}/pinned`);
  return response.data.repositories;
};

// Daily contribution calendar (users only). Without a year: the last 12 months
export const getContributions = async (username, year) => {
  const response = await api.get(`/graphql/users/${username}/contributions`, {
    params: { year },
  });
  return response.data;
};

export const getRepo = async (owner, repo) => {
  const response = await api.get(`/repos/${owner}/${repo}`);
  return response.data;
};

// 소유한 공개 저장소 전체(포크 제외)의 언어별 바이트 합계: { JavaScript: 12345, ... }
export const getUserLanguages = async (username) => {
  const response = await api.get(`/graphql/users/${username}/languages`, {
    params: { format: 'map' },
  });
  return response.data;
};

export const searchRepos = async (query, perPage = 10) => {
  const response = await api.get('/search/repositories', {
    params: { q: query, per_page: perPage, sort: 'stars', order: 'desc' },
  });
  return response.data.items;
};

// The list preview and the full view share one request per repository
const readmeRequests = new Map();

export const getRepoReadme = (owner, repo) => {
  const key = `${owner}/${repo}`;
  if (!readmeRequests.has(key)) {
    const request = api.get(`/repos/${owner}/${repo}/readme`).then((response) => response.data);
    // A missing README stays cached; other failures can be retried
    request.catch((err) => {
      if (err.response?.status !== 404) readmeRequests.delete(key);
    });
    readmeRequests.set(key, request);
  }
  return readmeRequests.get(key);
};
