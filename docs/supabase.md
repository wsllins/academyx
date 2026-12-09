# Configuração do Supabase

## Ambiente local

1. Crie um projeto no Supabase e copie a URL e a chave publicável (ou `anon`) para `.env.local`, usando `.env.example` como modelo.
2. Execute `supabase/migrations/20261208000000_profiles.sql` no SQL Editor do projeto ou aplique a migration com a CLI do Supabase.
3. Configure em **Authentication → URL Configuration** a URL local `http://localhost:3000/academyx/auth/callback/` e a URL de produção correspondente.
4. Rode `npm run dev`. A aplicação precisa ser hospedada como servidor Next.js; a exportação estática não pode validar cookies ou proteger rotas no servidor.

## Perfis e permissões

O trigger cria um perfil `student` para cada usuário cadastrado; a migration também cria perfis para contas de e-mail existentes. A função enviada pelo navegador é ignorada, para que o cadastro público não possa criar professores ou administradores. Contas existentes com função privilegiada devem ser reclassificadas por um canal administrativo confiável.

As políticas RLS permitem a cada usuário ler e editar apenas o próprio perfil. O e-mail e a função não são editáveis pelo cliente. A exclusão da conta é feita pela função `delete_own_account`, que só apaga o usuário autenticado; a chave `service_role` não é necessária na aplicação.

As tabelas e políticas do Supabase são a fronteira de segurança dos dados. A validação de função em `proxy.ts` complementa essas políticas protegendo as páginas por servidor.
