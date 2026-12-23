import Link from "next/link"
import { formatDate } from "@/lib/articles"
import { getMediumPosts } from "@/lib/medium"

const profile = "https://medium.com/@asimadnan"

/** The homepage shows a few with `limit`; the writing page shows them all. */
export async function MediumList({ limit }: { limit?: number }) {
  const posts = (await getMediumPosts()).slice(0, limit)
  return (
    <section id="medium" className="medium">
      <div>
        <h2>On Medium</h2>
        <p>Shorter pieces, opinions and experiments.</p>
      </div>
      <ul>
        {posts.map((post) => (
          <li key={post.url}>
            <a href={post.url}>
              <span>{post.title}</span>
              <time dateTime={post.published}>{formatDate(post.published)}</time>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 17L17 7M8 7h9v9" />
              </svg>
            </a>
          </li>
        ))}
      </ul>
      <p className="medium-more">
        {limit ? (
          <Link href="/deep-dives" className="button">
            All my writing
          </Link>
        ) : (
          <a href={profile} className="button">
            Follow me on Medium
          </a>
        )}
      </p>
    </section>
  )
}
