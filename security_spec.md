# Security Specification — My WorkShop Admin Portal & Visual CMS

## 1. Data Invariants & Master Source of Truth

1. **Identity & Super Admin Root of Trust**:
   - The primary Super Admin is `jishnuk100@gmail.com` with verified email (`request.auth.token.email_verified == true`).
   - All other team permissions are derived exclusively from `/cms_users/{memberId}` where `memberId == request.auth.token.email.lower().replace('[^a-z0-9]', '_')` and `active == true`.
   - Client tokens never carry trusted custom role claims; every write and privileged read verifies role/power flags directly against `/cms_users/{memberId}` or the verified Super Admin email.
2. **Privilege Escalation Prevention**:
   - No user can self-register into `/cms_users` or modify their own `powers`, `roleName`, or `active` flags unless they already hold `isSuperAdmin()` or `hasPower('manageUsers')`.
   - A non-Super-Admin with `manageUsers` CANNOT assign `roleName == 'super_admin'`, CANNOT modify or delete the root Super Admin document `jishnuk100_gmail_com`, and CANNOT modify their own record to escalate privileges.
   - The root Super Admin document (`jishnuk100_gmail_com`) can never be deleted or set `active: false`.
3. **PII Isolation**:
   - `/cms_users/{memberId}` contains team member email addresses. Public/anonymous reads and blanket signed-in reads are strictly forbidden. Only the member themselves (`memberId == myMemberId()`), Super Admin, or active members with `manageUsers` may read user records.
4. **Action-Scoped Least Privilege**:
   - Content/style/image edits on `/cms_pages/{pageId}` require `editContent`, `editStyles`, `manageImages`, or `publishLive`.
   - Page CSS edits require `editCss` or `publishLive`.
   - `/cms_snippets/{snippetId}` writes require `editCss` or `isSuperAdmin()`.
   - `/cms_media/{mediaId}` writes require `manageImages` or `isSuperAdmin()`.
   - `/cms_settings/{settingId}` writes require `editStyles`, `editCss`, `publishLive`, or `isSuperAdmin()`.
5. **Public Site Rendering Safety**:
   - Public visitors can only `get` `/cms_pages/{pageId}` and `/cms_settings/global`, and `list` enabled snippets (`resource.data.enabled == true`).
   - Every string, map, and array field is bounded in size to prevent resource exhaustion, and all document IDs strictly match `^[a-zA-Z0-9_\-]+$` (<= 128 chars).
   - Server timestamps (`request.time`) are enforced on `createdAt` (create) and `updatedAt` (create & update); `createdAt` and creator UID fields are immutable.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Collection | Expected Result |
|---|---------------|------------|-----------------|
| 1 | **Self-Assigned Super Admin** — Unprivileged verified user attempts `create` on `/cms_users/attacker_gmail_com` with `roleName: "super_admin"` | `cms_users` | `PERMISSION_DENIED` |
| 2 | **Unverified Email Spoofing** — Attacker with `email: "jishnuk100@gmail.com"` and `email_verified: false` attempts write on `/cms_pages/home` | `cms_pages` | `PERMISSION_DENIED` |
| 3 | **Shadow Field Injection** — Authorized admin attempts `create` on `/cms_snippets/snip1` with extra ghost field `isSystemOverride: true` | `cms_snippets` | `PERMISSION_DENIED` |
| 4 | **PII Blanket Read** — Regular `editor` user (without `manageUsers`) attempts `get` on another user's `/cms_users/other_gmail_com` | `cms_users` | `PERMISSION_DENIED` |
| 5 | **User Manager Escalation to Super Admin** — Member with `manageUsers: true` (not `super_admin`) tries to set `roleName: "super_admin"` on a user | `cms_users` | `PERMISSION_DENIED` |
| 6 | **Root Super Admin Lockout** — User attempts to delete or set `active: false` on `/cms_users/jishnuk100_gmail_com` | `cms_users` | `PERMISSION_DENIED` |
| 7 | **CSS-Only User Editing Page Content** — Member with ONLY `editCss: true` attempts to modify `blocks` on `/cms_pages/home` | `cms_pages` | `PERMISSION_DENIED` |
| 8 | **Content-Only User Editing CSS Snippets** — Member with ONLY `editContent: true` attempts `create` on `/cms_snippets/hack` | `cms_snippets` | `PERMISSION_DENIED` |
| 9 | **ID Poisoning** — Super Admin attempts write to `/cms_pages/../../evil` or 200-char ID | `cms_pages` | `PERMISSION_DENIED` |
| 10 | **Value Poisoning / Oversized Payload** — Authorized user attempts `cssCode` > 30,000 chars or `insertedBlocks.size() > 40` | `cms_snippets` / `cms_pages` | `PERMISSION_DENIED` |
| 11 | **Immutable Field Tampering** — Authorized user attempts to alter `createdAt` or spoof `updatedByUid` to another UID | `cms_pages` | `PERMISSION_DENIED` |
| 12 | **Unauthorized Draft Snippet Listing** — Anonymous visitor attempts `list` on `/cms_snippets` without filtering `enabled == true` | `cms_snippets` | `PERMISSION_DENIED` |
