// frontend/app/page.tsx
import Link from "next/link";
import Image from "next/image";

export default async function Home() {
  const res = await fetch("http://localhost:8080/wp-json/wp/v2/posts?_embed");
  const posts = await res.json();

  return (
    <main className="max-w-5xl mx-auto p-12">
      <h1 className="text-6xl font-black mb-16 tracking-tighter italic">
        Journal.
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {posts.map((post: any) => (
          <Link key={post.id} href={`/${post.slug}`} className="group block">
            {/* 1. Solo renderizamos el DIV si hay imagen real */}
            {post._embedded?.["wp:featuredmedia"]?.[0]?.source_url && (
              <div className="overflow-hidden rounded-2xl mb-4 bg-gray-100 aspect-video relative">
                <img
                  src={post._embedded["wp:featuredmedia"][0].source_url}
                  className="object-cover w-full h-full group-hover:scale-105 transition duration-500"
                  alt=""
                />
              </div>
            )}

            {/* 2. El título y el extracto siempre se ven */}
            <h2
              className="text-2xl font-bold leading-snug group-hover:underline"
              dangerouslySetInnerHTML={{ __html: post.title.rendered }}
            />
            <p
              className="text-gray-500 mt-2 line-clamp-2"
              dangerouslySetInnerHTML={{ __html: post.excerpt.rendered }}
            />
          </Link>
        ))}
      </div>
    </main>
  );
}
