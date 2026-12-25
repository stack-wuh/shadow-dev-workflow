import { git, repo } from '../git.mjs'
import { brief, write } from '../brief.mjs'
import { name, fileList, prParams } from '../input.mjs'
import { providerFor } from '../provider.mjs'
import { commitStep, pushAndOpenPr, briefStateCommit, pushTip } from '../steps.mjs'

export async function planData(r, o) {
  const n = name(o), b = brief(r, n), q = repo(r), p = providerFor(b, r)
  // 与 publish 同源：标题与正文必须显式给出，CLI 不再代劳
  const { title, body } = prParams(o, {}, 'release plan')
  return {
    name: n,
    files: fileList(o.files),
    message: o.message ?? null,
    title,
    body,
    repository: p.repository(b, r),
    branch: b.data.branch || q.branch,
    baseBranch: b.data.baseBranch || 'main',
    head: q.head,
    brief: b.data,
    repo: q,
  }
}

export async function execute(r, o, x, b) {
  // 前置凭证校验：commit 是不可逆的本地动作，必须在它之前确认能推送/建 PR，
  // 否则缺 token 会留下「已提交、未推送」的半状态（见 lib/plan.mjs norm 的 2026-10-12 实证）。
  providerFor(b, r).token()
  const commit = ['committed', 'published'].includes(b.data.status) ? git(r, ['rev-parse', 'HEAD']) : commitStep(r, x, b)
  const z = await pushAndOpenPr(r, x, b)
  write(b)
  const briefCommit = briefStateCommit(r, b, `docs(shadow): brief 最终态——published, PR #${z.number}`)
  if (briefCommit) pushTip(r, x.branch)
  return { commit, ...z, briefCommit }
}
