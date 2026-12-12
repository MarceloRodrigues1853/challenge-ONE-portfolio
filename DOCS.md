# Documentação técnica e manutenção

## Guias do projeto

- [WORKFLOW.md](WORKFLOW.md): fluxo de revisão de conteúdo e publicação.
- [CONTENT_SOURCES.md](CONTENT_SOURCES.md): fontes individuais, evidências e limites das verificações.
- [AGENTS.md](AGENTS.md): regras de trabalho e autorização das operações.

## Publicação e revisão

O endereço oficial do portfólio é [challenge-one-portfolio-nine.vercel.app](https://challenge-one-portfolio-nine.vercel.app/).

A produção acompanha a branch main; envios em outras branches podem gerar previews. Preparar alterações locais, revisar o diff e validar antes de versionar. Commit, push, criação de PR, merge e deploy exigem autorizações específicas e separadas, incluindo o efeito de publicação automática quando aplicável. Não alterar credenciais nem configurações de produção.

## Conteúdo e credenciais

Manter links individuais e procedência. Não atribuir experiência, métricas ou níveis de proficiência a partir de certificados. As pendências detalhadas ficam em CONTENT_SOURCES.md, evitando duplicá-las nos demais documentos.

## Contato

O formulário depende de JavaScript e do serviço externo FormSubmit. Sem JavaScript, ele fica oculto e a seção orienta o uso dos links diretos. Testes locais não devem enviar mensagens reais.

## Metadados opcionais do GitHub

O botão Consultar dados sincronizados busca, sob demanda, o arquivo público `data/github.json` do repositório de perfil MarceloRodrigues1853/MarceloRodrigues1853. Registros ausentes ou inválidos usam como alternativa a API pública do GitHub. Os seis projetos continuam selecionados localmente; metadados podem mostrar último push, linguagem principal, estrelas e arquivamento.

O feed pode atualizar o nome e contatos validados. O cargo local marcado com `data-local-career-focus` tem prioridade sobre o campo remoto, preservando a apresentação revisada. Dados remotos são inseridos como texto, sem HTML. Não usa token nem dependências. Há timeout de 8 segundos por consulta e intervalo mínimo de 15 segundos entre tentativas; sucesso completo evita novas consultas na mesma visita. Sem JavaScript, o controle fica oculto e os cards continuam disponíveis.

Revisão em 11/12/2026: sucesso pelo feed, fallback para API, sucesso parcial com 403, respostas inválidas e timeout foram simulados localmente. Conferidos conteúdo local preservado, título profissional, rejeição de contatos inválidos e intervalo entre tentativas. Essas simulações não verificam a disponibilidade atual dos serviços externos.

## Leitura ampliada dos projetos

`project-stories.js` amplia as decisões dos seis projetos em um diálogo nativo, reutilizando apenas conteúdo local dos cards. Escape e o botão Fechar encerram a leitura e devolvem o foco ao atalho de origem. Sem JavaScript ou suporte a dialog, os details nativos continuam funcionando. O visual complementar fica em `portfolio-experience.css`.

A revisão local de 11/12/2026 conferiu os seis diálogos, teclado, retorno de foco, temas e ausência de transbordamento nas larguras 320/375/768/1440. Logotipos locais dos atalhos de plataformas também foram verificados. Nenhuma mensagem real foi enviada.



## Checklist de alterações de interface

- Conferir celular e desktop, temas claro e escuro e ausência de transbordamento.
- Verificar foco, navegação por teclado e movimento reduzido quando afetados.
- Conferir imagens, links locais e experiência sem JavaScript.
- Validar falhas de rede/API quando a integração for alterada.
- Executar git diff --check e apresentar arquivos, validações e pendências antes do commit.

## Tema inicial

A primeira visita usa o tema escuro, independentemente do tema do sistema. Uma escolha válida em `portfolio_theme` tem prioridade e é aplicada antes do CSS. Sem JavaScript ou com armazenamento indisponível, o tema escuro permanece como padrão; com JavaScript, o visitante pode alternar os temas mesmo sem armazenamento. Preferências anteriores não são apagadas.
