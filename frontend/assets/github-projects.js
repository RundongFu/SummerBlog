// 个人项目：访问时读取 GitHub 公开仓库，浏览器里缓存一天；拉取失败时用手写的项目兜底。
function useGithubProjects(user, fallback) {
  const { ref } = Vue
  const KEY = 'github-projects:' + user, DAY = 864e5
  const projects = ref(fallback)
  const version = ref(0)
  // 手写过介绍和封面的仓库沿用手写内容，其余按仓库信息生成。
  const curated = new Map(fallback.map(item => [item.url.split('/').pop().toLowerCase(), item]))

  function toProject(repo) {
    const known = curated.get(repo.name.toLowerCase())
    if (known) return known
    const about = repo.description || '这个仓库还没有写简介，可以到 GitHub 看看源码。'
    return {
      title: repo.name.replace(/[-_]+/g, ' '),
      type: repo.language || '开源项目',
      tech: repo.topics?.slice(0, 3).join(' · ') || repo.language || 'GitHub',
      cover: 'https://opengraph.githubassets.com/1/' + user + '/' + repo.name,
      url: repo.html_url,
      intro: about,
      notes: [about]
    }
  }
  function apply(repos) {
    const list = repos.filter(repo => !repo.fork && !repo.archived && !repo.private)
    if (!list.length) return
    // 主页项目放在第一张，其余按最近更新排列。
    list.sort((a, b) => (curated.get(b.name.toLowerCase())?.home || 0) - (curated.get(a.name.toLowerCase())?.home || 0) || Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
    const next = list.map(toProject)
    if (next.map(item => item.url).join() === projects.value.map(item => item.url).join()) return
    projects.value = next
    version.value++
  }
  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null }
  }

  const cached = read()
  if (cached?.repos) apply(cached.repos)
  if (!cached || Date.now() - cached.time > DAY) {
    fetch('https://api.github.com/users/' + user + '/repos?per_page=100&sort=pushed', { headers: { Accept: 'application/vnd.github+json' } })
      .then(response => response.ok ? response.json() : Promise.reject(response.status))
      .then(data => {
        const repos = data.map(({ name, description, language, topics, html_url, pushed_at, fork, archived, private: hidden }) =>
          ({ name, description, language, topics, html_url, pushed_at, fork, archived, private: hidden }))
        try { localStorage.setItem(KEY, JSON.stringify({ time: Date.now(), repos })) } catch {}
        apply(repos)
      })
      .catch(() => {})
  }
  return { projects, version }
}
