import Link from "next/link";

import { canCreateBlogPost, listBlogPosts } from "@campus-msot/core/blogs";

import type { Metadata } from "next";

import { BlogFeedClient } from "@/components/blogs/blog-feed-client";
import { getServerViewer } from "@/lib/zone-guards";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blogs",
  description: "Articles, engineering notes, and stories from Mirai School of Technology.",
};

export default async function PublicBlogsPage() {
  const viewer = await getServerViewer();
  const posts = await listBlogPosts();
  const canCreate = canCreateBlogPost(viewer);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 py-6">
      <header className="resend-dot-grid space-y-2 rounded-card border border-border-subtle bg-card-bg p-6">
        <p className="font-mono text-xs font-medium tracking-wider text-accent-text uppercase">
          Mirai School of Technology
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Campus blogs</h1>
        <p className="max-w-prose text-sm text-text-muted">
          Stories, technical write-ups, and learnings shared by verified students and mentors.{" "}
          <Link className="font-medium text-accent-text hover:underline" href="/campus-blogs">
            View campus president blogs →
          </Link>
        </p>
      </header>

      <BlogFeedClient posts={posts} canCreate={canCreate} />
    </div>
  );
}
