# TOCA — Kit de Publicação Google Play Store (União dos Palmares — AL)

## 1. Identificação do Aplicativo

- **Package Name (`applicationId`)**: `br.com.frsx.toca.uniaodospalmares`
- **Nome na Play Store**: `TOCA — União dos Palmares`
- **Desenvolvedor**: `FRSX Sistemas`
- **Versão inicial**: `1.0.0` (`versionCode: 1`)
- **URL de Política de Privacidade**: `https://toca.frsx.com.br/privacidade`
- **URL de Exclusão de Conta (LGPD)**: `https://toca.frsx.com.br/configuracoes`

## 2. Textos da Ficha da Loja (pt-BR)

### Descrição curta (até 80 caracteres)
> Eventos, comércios, ofertas, vagas, cursos e informações de União dos Palmares.

### Descrição completa
> **TOCA — União dos Palmares | Tocando pra frente!**
>
> Encontre tudo o que acontece em União dos Palmares (AL) em um único aplicativo rápido, leve e fácil de usar:
>
> • **Acontece na cidade**: programação cultural, música, esportes, eventos gratuitos e localização no mapa.
> • **Explorar e Ofertas**: descubra estabelecimentos locais, horários, WhatsApp direto, como chegar e promoções do comércio palmarino.
> • **Oportunidades**: vagas de emprego, estágios, cursos gratuitos e capacitações profissionais.
> • **Informações da prefeitura**: comunicados oficiais em espaço dedicado, claramente identificado e livre de anúncios comerciais.
> • **Descubra a cidade**: conheça a Serra da Barriga, o Parque Memorial Quilombo dos Palmares e os principais pontos turísticos.
> • **Favoritos**: salve seus locais, eventos e oportunidades preferidos — sem precisar criar conta para começar!
>
> **Privacidade em primeiro lugar (LGPD)**: não exigimos CPF e não rastreamos sua localização em segundo plano.

## 3. Assets Gráficos Prontos (`docs/play-store/`)

- **Ícone da loja (`512×512 PNG`)**: `docs/play-store/icon-512x512.png`
- **Gráfico de recursos (`1024×500 PNG`)**: `docs/play-store/feature-graphic-1024x500.png`
- **Ícones adaptativos Android (`mipmap-*`) e Splash nativa (`drawable*/splash.png`)**: aplicados em `mobile/android/app/src/main/res/`.

## 4. Declaração de Segurança dos Dados (Google Play Data Safety)

| Pergunta Play Console | Resposta |
|---|---|
| O app coleta ou compartilha dados obrigatórios para navegar? | **Não** (exploração 100% livre no modo visitante) |
| Dados opcionais coletados no cadastro | Nome, e-mail e telefone (opcional). **Sem CPF** |
| Coleta localização precisa contínua? | **Não** (apenas abre Google Maps sob ação do usuário) |
| Dados criptografados em trânsito? | **Sim** (HTTPS TLS em `https://toca.frsx.com.br`) |
| Usuário pode excluir a conta e dados? | **Sim** (diretamente em *Perfil → Excluir conta* ou *Configurações*) |
| Publicidade utiliza dados sensíveis? | **Não** |

## 5. Como assinar e gerar o `.aab` de produção

1. Gerar a chave de upload (guardar em cofre seguro — nunca enviar ao Git):
   ```powershell
   keytool -genkey -v -keystore toca-release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias toca-upload
   ```
2. Copiar `mobile/android/keystore.properties.example` para `mobile/android/keystore.properties` e preencher os dados da chave.
3. (Opcional para Push FCM nativo) Colocar `google-services.json` do Firebase em `mobile/android/app/google-services.json`.
4. Gerar o **Android App Bundle (`.aab`)**:
   ```powershell
   cd mobile
   npm run build:android
   cd android
   .\gradlew.bat bundleRelease
   ```
   Saída gerada em: `mobile/android/app/build/outputs/bundle/release/app-release.aab`.
5. Enviar o `.aab` na faixa **Testes internos** do Google Play Console para validação em celulares Android antes da promoção para produção.
