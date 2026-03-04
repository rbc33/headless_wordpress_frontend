import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';

export async function GET(request: Request) {
  // 1. Obtener los parámetros de la URL (ej: /api/preview?post_id=123&secret=mi_secreto)
  const { searchParams } = new URL(request.url);
  const postId = searchParams.get('post_id');
  const secret = searchParams.get('secret');

  // 2. Validar el secreto (debe coincidir con el que pusiste en tu .env y en el plugin de WP)
  // Esto evita que cualquiera pueda ver tus borradores adivinando el ID
  if (secret !== process.env.WORDPRESS_PREVIEW_SECRET || !postId) {
    return new Response('Token inválido o falta el ID del post', { status: 401 });
  }

  // 3. Activar el "Draft Mode" de Next.js
  // Esto crea una cookie temporal que le dice a Next.js: 
  // "Oye, para la siguiente petición, trae datos frescos (borradores), no uses la caché".
  const draft = await draftMode();
  draft.enable();

  // 4. Redirigir a la página del post
  // Asumiendo que tus posts se ven en /blog/[id] o directamente en /[id]
  // Si usas slugs, aquí deberías hacer una pequeña consulta a la API para obtener el slug del ID
  redirect(`/${postId}`);
}