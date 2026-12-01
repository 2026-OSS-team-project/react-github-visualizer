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

export const getUserRepos = async (username, perPage = 100) => {
  const response = await api.get(`/users/${username}/repos`, {
    params: { per_page: perPage, sort: 'updated', direction: 'desc' },
  });
  return response.data;
};

export const getRepo = async (owner, repo) => {
  const response = await api.get(`/repos/${owner}/${repo}`);
  return response.data;
};

export const getRepoContributors = async (owner, repo, perPage = 100) => {
  const response = await api.get(`/repos/${owner}/${repo}/contributors`, {
    params: { per_page: perPage, anon: 'true' },
  });
  return response.data;
};

export const getRepoLanguages = async (owner, repo) => {
  const response = await api.get(`/repos/${owner}/${repo}/languages`);
  return response.data;
};

export const searchRepos = async (query, perPage = 10) => {
  const response = await api.get('/search/repositories', {
    params: { q: query, per_page: perPage, sort: 'stars', order: 'desc' },
  });
  return response.data.items;
};

export const getUserEvents = async (username, perPage = 30) => {
  const response = await api.get(`/users/${username}/events`, {
    params: { per_page: perPage },
  });
  return response.data;
};
