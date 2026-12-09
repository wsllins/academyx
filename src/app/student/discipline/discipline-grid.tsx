import { CardItem } from "../../../components/card-item";
import { AppIcon, type AppIconName } from "../../../components/app-icon";

export const mockDisciplines = [
  {
    id: 1,
    title: "Matemática",
    category: "Ciências exatas",
    teacher: "Prof. Helena Lima",
    progress: 75,
    completedTopics: 6,
    totalTopics: 8,
    focusTopic: "Funções do 2º grau",
    actionText: "Continuar estudando",
    icon: "calculator" as const,
  },
  {
    id: 2,
    title: "Português",
    category: "Linguagens",
    teacher: "Prof. Camila Rocha",
    progress: 50,
    completedTopics: 3,
    totalTopics: 6,
    focusTopic: "Interpretação de texto",
    actionText: "Acessar conteúdo",
    icon: "languages" as const,
  },
  {
    id: 3,
    title: "Biologia",
    category: "Ciências da natureza",
    teacher: "Prof. Bruno Mendes",
    progress: 33,
    completedTopics: 2,
    totalTopics: 6,
    focusTopic: "Genética mendeliana",
    actionText: "Acessar conteúdo",
    icon: "leaf" as const,
  },
];

export default function DisciplineGrid({ search = "" }: { search?: string }) {
  const query = search.trim().toLocaleLowerCase("pt-BR");
  const filteredDisciplines = mockDisciplines.filter((item) =>
    [item.title, item.category, item.teacher, item.focusTopic].some((value) =>
      value.toLocaleLowerCase("pt-BR").includes(query),
    ),
  );

  if (filteredDisciplines.length === 0) {
    return (
      <p className="col-span-full rounded-2xl border border-dashed border-[#cdd8ce] p-8 text-center text-sm text-[#68766c]">
        Nenhuma disciplina encontrada.
      </p>
    );
  }

  return (
    <>
      {filteredDisciplines.map((item) => (
        <CardItem
          key={item.id}
          discipline={{ ...item, icon: <AppIcon name={item.icon satisfies AppIconName} className="size-6" /> }}
        />
      ))}
    </>
  );
}
