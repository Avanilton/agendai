import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Conformidade LGPD",
};

export default function LgpdPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="inline-flex items-center gap-2 rounded-full bg-[#EAF2FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
        <ShieldCheck className="h-4 w-4" />
        Lei Geral de Proteção de Dados Pessoais — Lei nº 13.709/2018
      </div>
      <h1 className="mt-4 text-3xl font-extrabold text-[#142B4F]">
        Conformidade com a LGPD — Agendai
      </h1>
      <p className="mt-2 text-sm text-[#64748B]">
        Última atualização: 30 de novembro de 2026 • Versão: 2.0
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-700">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            1. Compromisso com a Privacidade
          </h2>
          <p>
            O Agendai foi desenvolvido com o compromisso de incorporar
            princípios de privacidade, segurança da informação e proteção de
            dados pessoais em seus processos, funcionalidades e operações.
          </p>
          <p>
            A proteção das informações é considerada parte essencial da
            utilização da plataforma, especialmente porque profissionais e
            empresas podem armazenar informações de clientes, colaboradores,
            agendamentos, registros financeiros e, em determinadas atividades,
            dados pessoais sensíveis.
          </p>
          <p>
            O Agendai busca observar os princípios e requisitos aplicáveis da
            Lei Geral de Proteção de Dados Pessoais (LGPD), adotando medidas
            compatíveis com a natureza, finalidade e riscos de suas operações.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[#142B4F]">
            2. Princípios de Proteção de Dados
          </h2>
          <p>
            As atividades de tratamento de dados buscam observar os seguintes
            princípios:
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>Finalidade:</strong> Os dados pessoais devem ser tratados
              para propósitos legítimos, específicos e compatíveis com sua
              utilização.
            </li>
            <li>
              <strong>Adequação:</strong> O tratamento deve ser compatível com
              as finalidades informadas ao titular.
            </li>
            <li>
              <strong>Necessidade:</strong> A coleta e utilização de informações
              devem ser limitadas ao mínimo necessário para as finalidades
              pretendidas.
            </li>
            <li>
              <strong>Transparência:</strong> As informações sobre coleta,
              utilização, armazenamento e compartilhamento devem ser
              disponibilizadas de maneira clara e acessível.
            </li>
            <li>
              <strong>Segurança:</strong> São buscadas medidas técnicas e
              administrativas destinadas à proteção das informações contra
              acessos não autorizados e situações acidentais ou ilícitas.
            </li>
            <li>
              <strong>Prevenção:</strong> O Agendai busca adotar medidas para
              prevenir danos decorrentes do tratamento de dados pessoais.
            </li>
            <li>
              <strong>Responsabilização:</strong> Os processos de proteção de
              dados devem permitir a demonstração de medidas e procedimentos
              adotados, de acordo com as atividades realizadas e as exigências
              legais aplicáveis.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            3. Privacidade desde a Concepção
          </h2>
          <p>
            O Agendai busca aplicar os princípios de{" "}
            <strong>Privacy by Design</strong> e{" "}
            <strong>Privacy by Default</strong>, considerando privacidade e
            segurança desde a concepção e configuração de suas funcionalidades.
          </p>
          <p>Isso envolve, conforme aplicável:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Avaliação de funcionalidades que envolvam dados pessoais;</li>
            <li>Restrição de acessos;</li>
            <li>Configuração de permissões;</li>
            <li>Minimização de dados;</li>
            <li>Proteção de informações sensíveis;</li>
            <li>
              Consideração dos riscos de privacidade durante alterações e
              atualizações;
            </li>
            <li>
              Revisão de procedimentos de armazenamento e utilização de dados.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            4. Segurança da Informação
          </h2>
          <p>
            A plataforma busca adotar medidas de segurança compatíveis com os
            riscos de suas operações, podendo incluir:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Autenticação e controle de acesso;</li>
            <li>Gestão de permissões por usuário;</li>
            <li>Proteção de credenciais;</li>
            <li>Segregação lógica das informações de diferentes organizações;</li>
            <li>Monitoramento de atividades relevantes;</li>
            <li>Registro de eventos de segurança;</li>
            <li>Proteção de infraestrutura e sistemas;</li>
            <li>Procedimentos de manutenção e atualização;</li>
            <li>Medidas de prevenção e resposta a incidentes.</li>
          </ul>
          <p>
            As medidas poderão ser aprimoradas continuamente conforme evolução
            da plataforma, ameaças e necessidades de segurança.
          </p>
          <p>
            Nenhum sistema conectado à internet pode ser considerado
            completamente imune a riscos.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            5. Segregação de Dados
          </h2>
          <p>
            O Agendai busca manter mecanismos de segregação lógica entre
            organizações e contas, de modo que usuários tenham acesso apenas às
            informações autorizadas para seu perfil e contexto de utilização.
          </p>
          <p>
            O controle de acesso deverá observar as permissões estabelecidas, a
            necessidade de utilização das informações e os recursos de segurança
            disponíveis.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            6. Dados Sensíveis
          </h2>
          <p>
            Alguns profissionais poderão utilizar a plataforma para armazenar
            dados pessoais sensíveis, como informações relacionadas à saúde.
          </p>
          <p>
            Essas informações exigem cuidados específicos e tratamento conforme
            as hipóteses legais previstas na LGPD.
          </p>
          <p>
            O Agendai busca disponibilizar mecanismos de controle e restrição de
            acesso compatíveis com as funcionalidades implementadas.
          </p>
          <p>Os Contratantes são responsáveis por:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Definir a finalidade do tratamento;</li>
            <li>Verificar a base legal aplicável;</li>
            <li>Informar seus clientes, quando exigido;</li>
            <li>Limitar o acesso a profissionais autorizados;</li>
            <li>Evitar registros excessivos;</li>
            <li>
              Garantir que a utilização das informações seja compatível com sua
              atividade profissional.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[#142B4F]">
            7. Responsabilidades no Tratamento
          </h2>
          <p>
            A responsabilidade pelo tratamento de dados pessoais será
            determinada de acordo com as funções efetivamente desempenhadas por
            cada agente.
          </p>
          <div className="space-y-1">
            <h3 className="font-bold text-[#142B4F]">Agendai</h3>
            <p>
              O Agendai poderá atuar como controlador dos dados necessários à
              administração de sua plataforma, cadastro de usuários, segurança,
              faturamento e atendimento. Também poderá atuar como operador
              quando processar dados de clientes dos Contratantes conforme
              instruções e para disponibilização das funcionalidades.
            </p>
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-[#142B4F]">Contratantes</h3>
            <p>
              Profissionais e empresas que utilizam o Agendai deverão avaliar
              suas responsabilidades como controladores dos dados de seus
              clientes, funcionários e demais pessoas relacionadas à sua
              atividade. Os Contratantes deverão garantir que o tratamento
              realizado por meio da plataforma tenha finalidade legítima e base
              legal adequada.
            </p>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            8. Direitos dos Titulares
          </h2>
          <p>
            O Agendai busca disponibilizar canais para solicitações relacionadas
            aos direitos dos titulares, conforme a legislação aplicável. Esses
            direitos poderão incluir:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Confirmação de tratamento;</li>
            <li>Acesso aos dados;</li>
            <li>Correção;</li>
            <li>Eliminação, anonimização ou bloqueio, quando aplicável;</li>
            <li>Portabilidade, conforme regulamentação;</li>
            <li>Revogação de consentimento;</li>
            <li>Informações sobre compartilhamento;</li>
            <li>Outros direitos previstos na LGPD.</li>
          </ul>
          <p>
            Solicitações poderão ser encaminhadas para:{" "}
            <a
              href="mailto:contato@agendai.com.br"
              className="font-semibold text-[#2563EB] hover:underline"
            >
              contato@agendai.com.br
            </a>
          </p>
          <p>
            Quando os dados forem administrados pelo profissional ou empresa
            contratante, o Agendai poderá colaborar tecnicamente para
            atendimento das solicitações conforme suas responsabilidades.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            9. Retenção e Exclusão
          </h2>
          <p>
            O Agendai busca manter dados pessoais somente pelo período
            necessário para prestação dos serviços, cumprimento de obrigações
            legais, segurança e exercício regular de direitos.
          </p>
          <p>
            A exclusão poderá ocorrer mediante encerramento da conta ou
            solicitação válida, respeitando:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Obrigações legais de retenção;</li>
            <li>Necessidade de preservação de registros;</li>
            <li>Segurança;</li>
            <li>Backups e ciclos técnicos de eliminação;</li>
            <li>Exercício regular de direitos;</li>
            <li>Limitações técnicas razoáveis.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            10. Fornecedores e Serviços Externos
          </h2>
          <p>
            A operação do Agendai poderá depender de fornecedores de
            infraestrutura, hospedagem, armazenamento, comunicação,
            autenticação, processamento e outros serviços tecnológicos.
          </p>
          <p>
            O Agendai busca selecionar e utilizar fornecedores compatíveis com
            suas necessidades operacionais e de segurança, considerando as
            responsabilidades aplicáveis à proteção de dados.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            11. Incidentes de Segurança
          </h2>
          <p>
            O Agendai mantém compromisso com a avaliação e tratamento de
            incidentes de segurança que possam envolver dados pessoais. Quando
            necessário, poderão ser adotadas medidas como:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Identificação e análise do incidente;</li>
            <li>Contenção;</li>
            <li>Investigação;</li>
            <li>Mitigação de riscos;</li>
            <li>Recuperação dos serviços;</li>
            <li>Comunicação aos envolvidos;</li>
            <li>Comunicação às autoridades competentes, quando exigida.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            12. Governança e Melhoria Contínua
          </h2>
          <p>
            O Agendai busca aprimorar seus procedimentos de proteção de dados e
            segurança da informação de forma contínua, considerando:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Evolução da legislação;</li>
            <li>Recomendações de autoridades competentes;</li>
            <li>Mudanças tecnológicas;</li>
            <li>Novos riscos;</li>
            <li>Melhorias de arquitetura;</li>
            <li>Necessidades de usuários e titulares.</li>
          </ul>
          <p>
            A conformidade com a LGPD é um processo contínuo e depende da
            implementação, revisão e manutenção de medidas técnicas,
            administrativas e organizacionais adequadas.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            13. Canal de Privacidade
          </h2>
          <p>
            Para assuntos relacionados à proteção de dados pessoais, dúvidas,
            solicitações ou exercício de direitos:
          </p>
          <p>
            <strong>Agendai</strong> — E-mail:{" "}
            <a
              href="mailto:contato@agendai.com.br"
              className="font-semibold text-[#2563EB] hover:underline"
            >
              contato@agendai.com.br
            </a>
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">14. Declaração</h2>
          <p>
            O Agendai reafirma seu compromisso com a privacidade, a segurança da
            informação, a transparência e o tratamento responsável de dados
            pessoais.
          </p>
          <p>
            As medidas de proteção adotadas são continuamente consideradas e
            aprimoradas, de acordo com as características da plataforma, suas
            funcionalidades, riscos e obrigações legais aplicáveis.
          </p>
          <p className="pt-4 font-semibold text-[#142B4F]">
            Agendai — Gestão profissional com responsabilidade e privacidade.
          </p>
        </section>
      </div>
    </article>
  );
}
