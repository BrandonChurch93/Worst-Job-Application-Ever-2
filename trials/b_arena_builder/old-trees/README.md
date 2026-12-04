# Old working trees of the arena helper, saved before they were removed from the disk

Each tree was a git worktree of the clone. What a tree held that was in no pushed commit is here.
MEASURED by the arena helper (git diff HEAD, git rev-list --not --remotes) on December 4.

| tree | head | head on the remote | what is saved here |
|---|---|---|---|
| /tmp/smk | 61b9d94c | no, 3 commits on the join cb4be3a6 | smk-commits-on-cb4be3a6.patch (the 3 commits, format-patch), smk-worktree-on-61b9d94c.patch |
| /tmp/fgt | 7b4c3150 | yes (laid-940b6514) | fgt-worktree-on-7b4c3150.patch |
| /tmp/m55 | 16e5a8ff | no, 8 local commits "for pictures" of November 28 | m55-head-16e5a8ff-against-cc5abb86.diff (the net change of the 8), m55-worktree-on-16e5a8ff.patch, m55-tools-_real.mjs.txt |
| /tmp/boss | b362215a | yes (agent/b-arena) | boss-worktree-on-b362215a.patch, boss-tools-_real.mjs.txt |
| /tmp/slamp | bd814772 | yes (thursday-bd814772) | slamp-worktree-on-bd814772.patch, slamp-untracked/ (43 files, each path with _ for / and .txt added), slamp-untracked.list |

Nothing here is in any version of the film. It is a record.
