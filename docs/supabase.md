# Configuração do Supabase

## Ambiente local

1. Crie um projeto no Supabase e copie a URL e a chave publicável (ou `anon`) de `.env.example` para `.env.local`.
2. Execute `supabase/migrations/20261208000000_profiles.sql` no SQL Editor do projeto ou aplique a migration com a CLI do Supabase.
3. Configure o **Site URL** como `https://wsllins.github.io/academixed/` e adicione em **Authentication → URL Configuration → Redirect URLs** a URL local `http://localhost:3000/auth/callback/` e a URL do Pages `https://wsllins.github.io/academixed/auth/callback/`.
4. Rode `npm run dev` localmente ou publique pelo workflow do GitHub Pages.

## GitHub Pages

O workflow usa `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` das variáveis de **Settings → Secrets and variables → Actions → Variables**; se não existirem, usa os valores correspondentes de `.env.example`. No ambiente local, o app abre em `http://localhost:3000/`; o workflow de publicação define o `basePath` como o nome do repositório, para que páginas, imagens e callbacks funcionem no endereço `/<repositório>/`.

O GitHub Pages serve arquivos estáticos, portanto as verificações de perfil nas telas são guardas de navegação no cliente, não barreiras de servidor. A segurança real dos dados deve ser aplicada pelas políticas RLS e pelas funções SQL do Supabase. Nunca use a chave `service_role` no navegador nem nas variáveis `NEXT_PUBLIC_*`.

## Perfis e permissões

O trigger cria um perfil `student` para cada usuário cadastrado; a migration também cria perfis para contas de e-mail existentes. A função enviada pelo navegador é ignorada, para que o cadastro público não possa criar professores ou administradores. Contas existentes com função privilegiada devem ser reclassificadas por um canal administrativo confiável.

As políticas RLS permitem a cada usuário ler e editar apenas o próprio perfil. O e-mail e a função não são editáveis pelo cliente. A exclusão da conta é feita pela função `delete_own_account`, que só apaga o usuário autenticado; a chave `service_role` não é necessária na aplicação.

As tabelas e políticas do Supabase são a fronteira de segurança dos dados. A aplicação consulta o perfil autenticado e direciona cada função à sua área, mas conteúdo confidencial deve sempre ser carregado através de consultas protegidas por RLS.
