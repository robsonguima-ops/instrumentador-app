# Instrumentador: Agenda e Recibos (versão 1.6)

App para o instrumentador cirúrgico organizar as cirurgias e gerar recibos em PDF já assinados.
Funciona no celular (Android e iPhone) e no computador, pelo navegador, e pode ser "instalado" na tela inicial como um aplicativo.

## O que ele faz

**Agenda**
- Cadastra cada cirurgia com data, hora, paciente, tipo de cirurgia, hospital, cirurgião, convênio e valor.
- Mostra a situação de cada uma: Agendada, Realizada, Recibo emitido ou Paga.
- Busca por nome e filtros (Agendadas, Realizadas, A receber, Pagas).
- Botão **Lembrete**: baixa um arquivo que entra na agenda do celular e avisa 1 dia antes e 2 horas antes.

**Fotos dos instrumentais (novo na 1.6)**
- O **Guia de instrumentais** mostra foto de 19 instrumentais (miniatura na lista e foto grande ao abrir). As fotos ficam dentro do app e funcionam sem internet.
- Fotos do Wikimedia Commons com licença livre que permite uso comercial. Autor e licença aparecem embaixo de cada foto e em **Créditos das fotos**, no fim do guia. Esses créditos precisam continuar no app.
- Os instrumentais sem foto gratuita aparecem com "sem foto".

**Instrumentais (1.5)**
- Aba **Caixas** → **Minhas caixas**: cada caixa com seus instrumentais e quantidades. Já vêm 4 caixas de exemplo (cesariana, básica, laparotomia e videolaparoscopia) para ajustar conforme o hospital. Dá para editar, duplicar e criar novas.
- **Conferir caixa**: lista com caixinhas para marcar peça por peça, mostrando quantas faltam.
- Marque as caixas na cirurgia (ou no modelo). O botão **📋 Preparar cirurgia** na agenda reúne caixas, luvas, alergias, fios e preferências.
- **Guia de instrumentais**: para que serve, como usar e como passar cada instrumental ao cirurgião, separado por tempo cirúrgico. Nas caixas, toque no ⓘ ao lado do instrumental.

**Fios (1.5)**
- Aba **Fios** educativa: classificação, numeração, agulhas, os fios mais usados, exemplo de escolha por plano na cesariana e dicas para o instrumentador. Com busca.
- Os **Ajustes** agora ficam no botão ⚙️ no alto da tela.

**Equipe (1.3)**
- Aba **Equipe** com cada pessoa: função (obstetra, auxiliar, anestesista, pediatra...), tamanho de luva, alergias (ex.: látex), fios cirúrgicos preferidos e outras preferências.
- **Equipes prontas**: monte a equipe completa uma vez (ex.: "Cesariana (com pediatra)" e "Sem pediatra"). Na cirurgia, um toque marca todo mundo. Os modelos também guardam a equipe.
- Na agenda, o botão **📋 Equipe e preferências** mostra a ficha da cirurgia: luvas de cada um, alerta de alergia, lista de fios para separar (com caixinhas para ir marcando) e as manias de cada um.

**Modelos prontos e hospitais (novo na 1.1)**
- Salve as cirurgias que se repetem como **modelo** (tipo, hospital, cirurgião, convênio, valor e hora). Ao agendar, toque no modelo e preencha só o paciente e a data.
- Para criar: preencha uma cirurgia e toque em **Salvar estes dados como modelo**, ou vá em Ajustes → Modelos prontos.
- **Meus hospitais** (em Ajustes): nome e endereço. O endereço aparece na agenda (com atalho para o mapa), no lembrete do celular e no recibo.

**Recibo automático**
- Ao marcar a cirurgia como realizada, o app pergunta se quer gerar o recibo.
- O recibo sai em PDF com número sequencial (0001, 0002...), valor em número e **por extenso**, dados do paciente e da cirurgia, cidade e data, e a **assinatura** do instrumentador em cima da linha.
- Embaixo da assinatura: nome, CPF, COREN e RINIC. **CPF, COREN e RINIC são opcionais**: se ficarem em branco, a linha simplesmente não aparece.
- Campo opcional "Quem paga": se ficar vazio, o recibo sai em nome do paciente. Dá para colocar o cirurgião ou outra pessoa, com CPF ou CNPJ.
- **WhatsApp do paciente (novo na 1.2):** coloque o número no cadastro da cirurgia (ou direto na tela do recibo). O botão verde **Enviar no WhatsApp do paciente** abre a conversa daquele número já com o PDF anexado e uma mensagem pronta; é só apertar enviar. No APK o PDF vai anexado sozinho; na versão pelo navegador o PDF é baixado e a conversa abre, aí basta anexar pelo clipe 📎.
- Botão **Enviar PDF** abre o compartilhamento do celular (WhatsApp, e-mail etc.). Também tem **Baixar PDF**.

**Assinatura (obrigatória)**
- Sem assinatura cadastrada o app **não gera recibo**.
- Duas formas: **enviar uma foto** da assinatura feita numa folha branca (o app recorta e tira o fundo sozinho, deixando só o traço) ou **desenhar com o dedo** na tela.
- Tem um ajuste de "Limpeza do fundo" para fotos com sombra, e escolha de tinta azul ou preta.
- Cadastra uma vez e sai em todos os recibos.

**Financeiro**
- Quanto recebeu no mês, quanto falta receber, quantas cirurgias fez e o previsto das agendadas.
- Totais por cirurgião e por convênio.
- Exporta planilha do mês (abre no Excel ou Planilhas Google), útil para contador e imposto de renda.

**Ajustes**
- Dados do instrumentador, assinatura, tabela de preços por tipo de cirurgia (o valor já vem preenchido), próximo número de recibo.
- Senha para abrir o app (opcional).
- Cópia de segurança e restauração.

## Privacidade (LGPD)

Todos os dados ficam **só no aparelho** de quem usa. Nada vai para servidor nenhum.
Por isso: recomende a senha do app e uma cópia de segurança de vez em quando (Ajustes → Salvar cópia de segurança). Se a pessoa limpar os dados do navegador ou trocar de celular sem a cópia, perde o histórico.

## Versão Android (APK)

O arquivo **Instrumentador.apk** instala direto no celular Android. Cada atualização instala por cima e mantém os dados.
O código fica no repositório privado `instrumentador-app` no GitHub; cada mudança gera um APK novo na página "Releases".

## Como testar agora no computador

1. Baixe e descompacte o arquivo **Instrumentador-app.zip**.
2. Dê dois cliques no arquivo **index.html** da pasta `app`. Ele abre no navegador e já funciona (use Chrome ou Edge).

## Como colocar no ar para usar no celular

Para abrir no celular e "instalar", o app precisa estar num endereço de internet (https). O jeito mais fácil, sem programação:

1. Entre em **app.netlify.com/drop** e crie uma conta grátis.
2. Arraste a pasta `app` inteira para a página.
3. A Netlify mostra um endereço (ex.: `https://nome-qualquer.netlify.app`). Abra esse endereço no celular.
4. No **Android (Chrome)**: menu ⋮ → **Instalar app** (ou "Adicionar à tela inicial").
   No **iPhone (Safari)**: botão compartilhar → **Adicionar à Tela de Início**.

Depois de instalado, o app abre como aplicativo e funciona mesmo sem internet.
Se preferir, eu posso fazer essa publicação com você.

## Atualizar uma versão já publicada

Ao trocar algum arquivo, altere também a linha `const VERSAO = 'instrumentador-v1.0.0'` do arquivo `sw.js` (ex.: `v1.0.1`) e arraste a pasta de novo. Assim os celulares baixam a versão nova.

## Arquivos

```
app/index.html       página do app
app/app.js           todo o funcionamento (agenda, recibo, assinatura, financeiro)
app/styles.css       aparência
app/sw.js            faz funcionar sem internet
app/manifest.json    nome e ícone para instalar no celular
app/icons/           ícones
app/vendor/jspdf...  biblioteca que cria o PDF
prints/              imagens das telas e um recibo de exemplo
```

## Próximos passos possíveis

- Venda por assinatura mensal, reaproveitando o sistema de chaves do PDV (teste grátis + chave de ativação).
- Assinatura com validade jurídica (gov.br ou certificado digital ICP-Brasil).
- Versão para loja (Google Play / App Store), se fizer sentido depois.
