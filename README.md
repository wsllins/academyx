<img width="1405" height="970" alt="image" src="https://github.com/user-attachments/assets/1c5bdddd-64d7-459a-8149-2b5360454533" />

# AcademyX 

> Sistema Web para gamificação e gestão de estudos, conectando alunos e professores em disciplinas de diferentes áreas.

## Ideia, Objetivo Principal & Público-Alvo

* **Ideia e Objetivo:** Gamificar e centralizar a gestão dos estudos, permitindo que alunos participem de disciplinas, acompanhem seu tempo de estudo, compitam em rankings, resolvam questões propostas para cada tópico de determinada disciplina e interajam com professores.
* **Público Alvo:** Alunos e professores que desejam organizar, acompanhar e tornar mais motivante o processo de estudo.
* **Problema:** Estudantes frequentemente utilizam diferentes ferramentas para controlar o tempo de estudo, encontrar questões, tirar dúvidas e acompanhar seu desempenho.
* **Solução e Valor:** Uma plataforma Web que reúne sessões de estudo, rankings por disciplina, questões cadastradas por professores e um fórum para esclarecimento de dúvidas.

## Benchmarking (Análise Comparativa)

| Ferramenta      | Pontos Fortes                                  | Limitações                                             | Diferencial da Solução                                                        |
| --------------- | ---------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Ferreto         | Conteúdo educacional e organização dos estudos | Foco em uma estrutura de plataforma de ensino          | Gamificação baseada no tempo de estudo e interação entre alunos e professores |
| YeolPumTa (YPT) | Controle de tempo de estudo e rankings         | Foco principal no acompanhamento das sessões de estudo | Integração entre sessões de estudo, disciplinas, questões e fórum de dúvidas  |

## Equipe

* **Wesley Lins** - 202614320026 | [GitHub](https://github.com/wsllins)
* **Nycolas D'leon** - 202614320023 | [GitHub](https://github.com/Nycolas-Dleon)
* **Willians Merencio** - 202614320008 | [GitHub](https://github.com/williamsmerencio)
* **João Pedro** - 202614320007 | [GitHub](https://github.com/Joao-Pedro-Alencar)

## Documentação e Recursos

* **Pitch / Apresentação:** [Proposta](https://www.figma.com/proto/GdLwXk9rQJl6XmSPbLrDiu/Design-AcademyX?node-id=48-2647&p=f&t=sLsxqPJIDTqGZacn-0&scaling=contain&content-scaling=responsive&page-id=0%3A1)
* **Design:** [Figma](https://www.figma.com/design/GdLwXk9rQJl6XmSPbLrDiu/Design-AcademyX?node-id=0-1&p=f&t=sLsxqPJIDTqGZacn-0)

## Funcionalidades Planejadas (Features)

* [x] Cadastro, autenticação e gerenciamento do próprio perfil
* [ ] Cadastro de professores de disciplina
* [ ] Gerenciamento de estudos
* [ ] Ranking de estudos
* [ ] Cadastro de questões
* [ ] Integração com bancos de questões gratuitos
* [ ] Filtragem de questões
* [ ] Fórum de dúvidas
* [ ] [Demais funcionalidades a definir]()

## Estratégia para Obtenção de Dados Reais (Hipóteses Técnicas)

* **Fontes de Dados e Coleta:** Dados cadastrados diretamente pelos usuários, sessões de estudo, questões, respostas e interações no fórum.
* **Armazenamento e API:** Usuários, disciplinas, sessões de estudo, questões, rankings e interações do fórum modelados em banco de dados, com uma API responsável pela comunicação entre a aplicação e os dados.

## Configuração do Supabase

Consulte [docs/supabase.md](./docs/supabase.md) para configurar o projeto, aplicar as políticas de perfil e executar o app com autenticação no servidor Next.js.
