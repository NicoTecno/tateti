# tateti

Ta-te-ti multijugador en el navegador: registro e inicio de sesión, lista de amigos, partidas con enlace para invitar y chat durante el juego.

## Cómo está armado

- **Next.js App Router** con *server actions* para la lógica de partidas y amistades (`src/app/actions/`).
- **Supabase** para la autenticación, la base de datos y las actualizaciones en tiempo real de la partida y el chat.
- Tablas que usa el código: `profiles`, `friendships`, `games` y `messages`.

El repositorio no incluye el esquema de la base: hay que crear esas tablas en tu proyecto de Supabase y definir sus reglas RLS.

## Ejecutarlo

```bash
npm install
cp .env.example .env.local   # completar URL y clave anónima de Supabase
npm run dev
```

**Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Framer Motion, Supabase.
