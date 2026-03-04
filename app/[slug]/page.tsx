export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  // ESTO APARECERÁ EN TU TERMINAL (donde hiciste npm run dev)
  console.log("🚀 Next.js está intentando renderizar la ruta para el slug:", slug);
  const user = process.env.WP_USER;
  const pass = process.env.WP_APPLICATION_PASSWORD;
  const auth = Buffer.from(`${user}:${pass}`).toString('base64');

  // 1. Detectamos si es ID o Slug
  const isId = /^\d+$/.test(slug); // Verifica si son solo números
  
  // 2. Construimos la URL
  // Si es ID: usamos /posts/ID
  // Si es Slug: usamos /posts?slug=SLUG
  const fetchUrl = `http://localhost:8080/wp-json/wp/v2/posts?slug=${slug}&_embed&status=any`;
  console.log("🔍 Buscando en:", fetchUrl);

  const res = await fetch(fetchUrl, {
    headers: { 'Authorization': `Basic ${auth}` },
    cache: 'no-store'
  });

  const data = await res.json();

  // ESTO TE DIRÁ LA VERDAD EN LA TERMINAL:
  if (Array.isArray(data) && data.length === 0) {
    console.log("⚠️ WP encontró 0 posts con ese slug. Verifica que el slug sea exacto y el post esté publicado.");
  }

  const post = Array.isArray(data) ? data[0] : data;

  // 4. Verificamos si realmente tenemos un post válido
  if (!post || post.code === 'rest_post_invalid_id' || post.code === 'rest_no_route') {
    console.error("❌ Post no encontrado en WP:", data);
    return (
      <div className="p-20 text-center">
        <h1 className="text-2xl font-bold">404 - Post no encontrado</h1>
        <p className="text-gray-500">Buscaste: <b>{slug}</b> ({isId ? 'ID' : 'Slug'})</p>
        <a href="/" className="text-blue-500 underline mt-4 block">Volver al inicio</a>
      </div>
    );
  }

  return (
    <article className="max-w-3xl mx-auto py-20 px-6">
      <h1 className="text-5xl font-black mb-8" dangerouslySetInnerHTML={{ __html: post.title.rendered }} />
      {post._embedded?.['wp:featuredmedia']?.[0]?.source_url && (
        <img 
          src={post._embedded['wp:featuredmedia'][0].source_url} 
          className="w-full h-[400px] object-cover rounded-2xl mb-8"
          alt="" 
        />
      )}
      <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: post.content.rendered }} />
    </article>
  );
}