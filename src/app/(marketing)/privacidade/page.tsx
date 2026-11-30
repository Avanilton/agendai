import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidade",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-[#142B4F]">
        Política de Privacidade do Agendai
      </h1>
      <p className="mt-2 text-sm text-[#64748B]">
        Última atualização: 30 de novembro de 2026 • Versão: 2.0
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-700">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">1. Introdução</h2>
          <p>
            O Agendai valoriza a privacidade e a proteção dos dados pessoais de
            seus usuários, clientes e demais pessoas que interagem com a
            plataforma.
          </p>
          <p>
            Esta Política de Privacidade explica como os dados pessoais são
            coletados, utilizados, armazenados, compartilhados, protegidos e
            eliminados durante a utilização dos serviços Agendai.
          </p>
          <p>
            O tratamento de dados é realizado em conformidade com a legislação
            aplicável, especialmente a Lei nº 13.709/2018 — Lei Geral de
            Proteção de Dados Pessoais (LGPD).
          </p>
          <p>
            Ao utilizar a plataforma, o usuário declara estar ciente desta
            Política.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            2. Identificação do Responsável
          </h2>
          <p>O serviço Agendai é disponibilizado por:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Responsável pela plataforma:</strong> [NOME COMPLETO OU
              RAZÃO SOCIAL]
            </li>
            <li>
              <strong>CNPJ/CPF:</strong> [PREENCHER]
            </li>
            <li>
              <strong>Endereço:</strong> [PREENCHER]
            </li>
            <li>
              <strong>E-mail de contato:</strong>{" "}
              <a
                href="mailto:contato@agendai.com.br"
                className="font-semibold text-[#2563EB] hover:underline"
              >
                contato@agendai.com.br
              </a>
            </li>
            <li>
              <strong>Canal para assuntos de privacidade:</strong>{" "}
              <a
                href="mailto:contato@agendai.com.br"
                className="font-semibold text-[#2563EB] hover:underline"
              >
                contato@agendai.com.br
              </a>
            </li>
          </ul>
          <p>
            Os dados de identificação do responsável deverão ser preenchidos e
            mantidos atualizados.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[#142B4F]">
            3. Quais Dados Podemos Coletar
          </h2>
          <p>Dependendo da utilização da plataforma, poderemos tratar:</p>

          <div className="space-y-1.5">
            <h3 className="font-bold text-[#142B4F]">3.1. Dados cadastrais</h3>
            <ul className="list-disc space-y-1 pl-5">
              <li>Nome;</li>
              <li>E-mail;</li>
              <li>Telefone;</li>
              <li>CPF ou CNPJ, quando necessário;</li>
              <li>Nome empresarial ou profissional;</li>
              <li>Endereço;</li>
              <li>Dados de identificação e autenticação.</li>
            </ul>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-bold text-[#142B4F]">3.2. Dados de utilização</h3>
            <ul className="list-disc space-y-1 pl-5">
              <li>Registros de login;</li>
              <li>Data e horário de acesso;</li>
              <li>IP, quando coletado;</li>
              <li>Informações sobre navegador e dispositivo;</li>
              <li>Logs de segurança;</li>
              <li>Histórico de operações realizadas;</li>
              <li>Preferências e configurações;</li>
              <li>Registros de consentimento e aceite.</li>
            </ul>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-bold text-[#142B4F]">
              3.3. Dados comerciais e financeiros
            </h3>
            <p>Conforme as funcionalidades utilizadas:</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Serviços e produtos cadastrados;</li>
              <li>Valores e preços;</li>
              <li>Agendamentos;</li>
              <li>Registros de pagamentos e recebimentos;</li>
              <li>Informações de faturamento;</li>
              <li>Dados de cobrança e assinatura;</li>
              <li>
                Informações necessárias à emissão de documentos ou relatórios.
              </li>
            </ul>
            <p>
              O Agendai poderá utilizar fornecedores especializados para
              processamento de pagamentos, sem necessariamente armazenar dados
              completos de cartões ou instrumentos de pagamento.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-bold text-[#142B4F]">
              3.4. Dados de clientes dos profissionais
            </h3>
            <p>
              Os profissionais e empresas usuários poderão cadastrar dados de
              seus próprios clientes, como:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Nome;</li>
              <li>Telefone;</li>
              <li>E-mail;</li>
              <li>Histórico de agendamentos;</li>
              <li>Preferências;</li>
              <li>Serviços contratados;</li>
              <li>Observações;</li>
              <li>Informações necessárias para prestação dos serviços.</li>
            </ul>
            <p>
              Esses dados são inseridos e administrados pelo Contratante, que
              deverá possuir base legal adequada para o tratamento.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-bold text-[#142B4F]">3.5. Dados sensíveis</h3>
            <p>
              Dependendo da atividade do Contratante, poderão ser inseridos
              dados pessoais sensíveis, especialmente informações relacionadas à
              saúde, como:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Anamnese;</li>
              <li>Histórico de saúde;</li>
              <li>Alergias;</li>
              <li>Condições médicas;</li>
              <li>Informações sobre procedimentos;</li>
              <li>Dados relacionados ao atendimento de saúde.</li>
            </ul>
            <p>
              O tratamento desses dados deverá observar as exigências legais
              específicas, incluindo as hipóteses autorizadas pela LGPD.
            </p>
            <p>
              O Contratante deverá inserir apenas informações necessárias para
              sua atividade e restringir o acesso a pessoas autorizadas.
            </p>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            4. Finalidades do Tratamento
          </h2>
          <p>Os dados poderão ser utilizados para:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Criar e administrar contas;</li>
            <li>Autenticar usuários;</li>
            <li>Disponibilizar funcionalidades contratadas;</li>
            <li>Gerenciar agendamentos e compromissos;</li>
            <li>Organizar cadastros e informações;</li>
            <li>Processar pagamentos e cobranças;</li>
            <li>Enviar comunicações operacionais;</li>
            <li>Prestar suporte técnico;</li>
            <li>Prevenir fraudes e acessos indevidos;</li>
            <li>Garantir a segurança da plataforma;</li>
            <li>Realizar manutenção, diagnóstico e melhoria dos serviços;</li>
            <li>Cumprir obrigações legais e regulatórias;</li>
            <li>
              Exercer direitos em processos administrativos, judiciais ou
              extrajudiciais;
            </li>
            <li>Comunicar alterações relevantes;</li>
            <li>
              Executar outras finalidades legítimas e compatíveis com a relação
              estabelecida.
            </li>
          </ul>
          <p>
            Os dados não serão utilizados para finalidades incompatíveis com
            aquelas informadas ou com as bases legais aplicáveis.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">5. Bases Legais</h2>
          <p>
            O tratamento poderá ocorrer, conforme cada finalidade, com
            fundamento nas hipóteses previstas na LGPD, incluindo:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Consentimento;</li>
            <li>Execução de contrato ou procedimentos preliminares;</li>
            <li>Cumprimento de obrigação legal ou regulatória;</li>
            <li>Exercício regular de direitos;</li>
            <li>
              Legítimo interesse, quando aplicável e após avaliação pertinente;
            </li>
            <li>Proteção da vida ou da incolumidade física;</li>
            <li>Tutela da saúde, nas hipóteses legalmente autorizadas;</li>
            <li>Outras bases legais aplicáveis ao caso concreto.</li>
          </ul>
          <p>
            A base legal poderá variar conforme o tipo de dado, a finalidade e a
            relação existente com o titular.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            6. Papéis do Agendai e dos Profissionais
          </h2>
          <p>
            6.1. Em relação aos dados de cadastro, cobrança, segurança,
            administração e operação de sua própria plataforma, o Agendai poderá
            atuar como controlador de dados pessoais.
          </p>
          <p>
            6.2. Em relação aos dados pessoais de clientes inseridos pelos
            profissionais para organização de seus atendimentos, o profissional
            ou empresa será, em regra, responsável por determinar as finalidades
            e bases legais do tratamento, podendo atuar como controlador.
          </p>
          <p>
            6.3. O Agendai poderá atuar como operador dos dados inseridos pelos
            Contratantes, quando realizar o tratamento conforme suas instruções
            e para disponibilização das funcionalidades da plataforma.
          </p>
          <p>
            6.4. Os papéis de controlador e operador serão determinados de
            acordo com as atividades efetivamente realizadas e a legislação
            aplicável, não exclusivamente pela denominação contratual.
          </p>
          <p>
            6.5. O Contratante é responsável por informar seus clientes sobre o
            tratamento de dados realizado em sua atividade, quando exigido, bem
            como disponibilizar informações sobre seus próprios procedimentos de
            privacidade.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            7. Compartilhamento de Dados
          </h2>
          <p>
            Os dados poderão ser compartilhados, quando necessário e de forma
            compatível com as finalidades, com:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Provedores de hospedagem e infraestrutura em nuvem;</li>
            <li>Serviços de armazenamento e banco de dados;</li>
            <li>Provedores de autenticação;</li>
            <li>Serviços de comunicação, e-mail, mensagens e notificações;</li>
            <li>Processadores e intermediadores de pagamentos;</li>
            <li>Fornecedores de suporte, manutenção e segurança;</li>
            <li>Prestadores de serviços tecnológicos;</li>
            <li>
              Autoridades públicas, quando houver obrigação legal, ordem
              judicial ou requisição válida;
            </li>
            <li>
              Terceiros necessários para prevenção de fraude, segurança ou
              exercício regular de direitos.
            </li>
          </ul>
          <p>
            O Agendai buscará utilizar fornecedores adequados e adotar medidas
            contratuais e técnicas compatíveis com a proteção de dados.
          </p>
          <p>
            Não comercializamos dados pessoais dos usuários como atividade de
            negócio.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            8. Transferência Internacional
          </h2>
          <p>
            Alguns fornecedores de tecnologia poderão armazenar ou processar
            dados em outros países.
          </p>
          <p>
            Quando houver transferência internacional de dados pessoais, o
            Agendai deverá observar os requisitos da LGPD e os mecanismos
            legalmente aplicáveis, incluindo as regulamentações da Autoridade
            Nacional de Proteção de Dados (ANPD).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            9. Cookies e Tecnologias Semelhantes
          </h2>
          <p>
            O Agendai poderá utilizar cookies, armazenamento local ou
            tecnologias semelhantes para:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Manter sessões autenticadas;</li>
            <li>Preservar configurações;</li>
            <li>Garantir segurança;</li>
            <li>Identificar falhas;</li>
            <li>Melhorar a experiência de navegação;</li>
            <li>Obter métricas de utilização, quando aplicável.</li>
          </ul>
          <p>
            Cookies não essenciais, quando utilizados e sujeitos a
            consentimento, deverão observar mecanismos de transparência e
            escolha apropriados.
          </p>
          <p>
            O usuário poderá gerenciar cookies por meio das configurações
            disponíveis na plataforma ou no navegador, observadas as limitações
            técnicas decorrentes da desativação de cookies essenciais.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            10. Segurança da Informação
          </h2>
          <p>
            O Agendai busca adotar medidas técnicas e administrativas razoáveis
            para proteger os dados pessoais, incluindo, conforme aplicável:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Controle de acesso;</li>
            <li>Autenticação;</li>
            <li>Gestão de permissões;</li>
            <li>Proteção de credenciais;</li>
            <li>Monitoramento de eventos;</li>
            <li>Registros de auditoria;</li>
            <li>Proteção da infraestrutura;</li>
            <li>Segregação de dados entre organizações;</li>
            <li>Procedimentos de prevenção e resposta a incidentes.</li>
          </ul>
          <p>
            O Agendai revisará suas medidas de segurança conforme a evolução dos
            riscos, da tecnologia e dos serviços.
          </p>
          <p>
            Embora sejam adotadas medidas de proteção, não é possível garantir
            segurança absoluta contra todos os riscos, ataques ou eventos
            externos.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            11. Incidentes de Segurança
          </h2>
          <p>
            Na ocorrência de incidentes envolvendo dados pessoais, o Agendai
            avaliará a natureza, extensão, riscos e possíveis impactos do
            evento.
          </p>
          <p>
            Quando aplicável, serão adotadas medidas de contenção, investigação,
            mitigação e comunicação aos envolvidos e autoridades competentes,
            conforme exigências legais e regulamentares.
          </p>
          <p>
            O Contratante deverá colaborar com o Agendai e comunicar prontamente
            incidentes relacionados a dados armazenados na plataforma.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            12. Retenção e Eliminação
          </h2>
          <p>Os dados serão armazenados pelo período necessário para:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Prestação dos serviços;</li>
            <li>Manutenção da conta;</li>
            <li>Cumprimento de obrigações legais;</li>
            <li>Cumprimento de obrigações contratuais;</li>
            <li>Segurança e prevenção de fraude;</li>
            <li>Exercício regular de direitos;</li>
            <li>Resolução de disputas;</li>
            <li>Atendimento de determinações legais.</li>
          </ul>
          <p>
            Após o encerramento da conta ou solicitação válida de exclusão, os
            dados poderão ser eliminados, anonimizados ou mantidos quando houver
            fundamento legal para sua retenção.
          </p>
          <p>
            Backups, registros técnicos e cópias de segurança poderão permanecer
            armazenados temporariamente durante os ciclos de retenção e
            eliminação, observadas medidas de proteção.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            13. Direitos dos Titulares
          </h2>
          <p>
            Nos termos da legislação aplicável, os titulares poderão solicitar,
            conforme aplicável:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Confirmação da existência de tratamento;</li>
            <li>Acesso aos dados pessoais;</li>
            <li>Correção de dados incompletos, inexatos ou desatualizados;</li>
            <li>
              Anonimização, bloqueio ou eliminação de dados desnecessários ou
              tratados irregularmente;
            </li>
            <li>Portabilidade, nos termos da regulamentação;</li>
            <li>Informações sobre compartilhamento;</li>
            <li>
              Informações sobre a possibilidade de não fornecer consentimento e
              suas consequências;
            </li>
            <li>Revogação de consentimento, quando aplicável;</li>
            <li>Revisão de decisões automatizadas, nos termos legais;</li>
            <li>Outros direitos previstos na legislação.</li>
          </ul>
          <p>
            As solicitações poderão ser encaminhadas para:{" "}
            <a
              href="mailto:contato@agendai.com.br"
              className="font-semibold text-[#2563EB] hover:underline"
            >
              contato@agendai.com.br
            </a>
          </p>
          <p>
            O Agendai poderá solicitar informações razoáveis para confirmar a
            identidade do solicitante e evitar acesso indevido a dados pessoais.
          </p>
          <p>
            Quando os dados forem administrados pelo Contratante, o Agendai
            poderá direcionar a solicitação ao profissional ou empresa
            responsável, colaborar com o atendimento ou executar providências
            técnicas conforme sua função e obrigações legais.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            14. Dados de Crianças e Adolescentes
          </h2>
          <p>
            O Agendai não se destina a incentivar a coleta indiscriminada de
            dados de crianças e adolescentes.
          </p>
          <p>
            Caso o Contratante realize atendimentos a menores de idade, deverá
            observar a legislação aplicável, incluindo regras específicas de
            proteção, consentimento, representação legal e melhor interesse da
            criança ou adolescente.
          </p>
          <p>
            O Contratante será responsável por avaliar os requisitos aplicáveis
            à sua atividade e à coleta dessas informações.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            15. Responsabilidades dos Usuários
          </h2>
          <p>Os usuários deverão:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Utilizar dados pessoais de forma legítima;</li>
            <li>Observar a legislação de proteção de dados;</li>
            <li>Manter suas credenciais seguras;</li>
            <li>Restringir acesso aos dados conforme necessidade;</li>
            <li>Não coletar informações excessivas ou sem finalidade;</li>
            <li>
              Não utilizar dados para discriminação, fraude, assédio ou
              finalidade ilícita;
            </li>
            <li>
              Responder às solicitações de seus próprios clientes quando
              responsáveis pelo tratamento;
            </li>
            <li>Comunicar incidentes de segurança;</li>
            <li>Manter suas políticas e procedimentos adequados à atividade.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">
            16. Alterações desta Política
          </h2>
          <p>
            Esta Política poderá ser atualizada para refletir alterações legais,
            técnicas, operacionais ou de funcionalidades.
          </p>
          <p>A versão atualizada será disponibilizada nos canais oficiais.</p>
          <p>
            Alterações relevantes poderão ser comunicadas por meio de aviso na
            plataforma ou outros canais disponíveis.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#142B4F]">17. Contato</h2>
          <p>
            Para dúvidas, solicitações ou assuntos relacionados à privacidade e
            proteção de dados:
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
          <h2 className="text-lg font-bold text-[#142B4F]">
            18. Disposições Finais
          </h2>
          <p>
            Esta Política deverá ser interpretada em conjunto com os Termos de
            Uso e demais documentos aplicáveis.
          </p>
          <p>
            Em caso de conflito entre esta Política e a legislação aplicável,
            prevalecerão as disposições legais.
          </p>
          <p className="pt-4 font-semibold text-[#142B4F]">
            Agendai — Plataforma de gestão e agendamento profissional.
          </p>
        </section>
      </div>
    </article>
  );
}
