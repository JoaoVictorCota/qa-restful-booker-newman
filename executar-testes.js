/**
 * Executa a collection com o Newman e salva as evidências em /evidencias:
 *  - log-execucao.txt     -> tudo o que aparece no terminal (log da execução)
 *  - relatorio.html       -> relatório visual (htmlextra), bom para print/captura de tela
 *  - resultado-junit.xml  -> resultado no formato JUnit
 *  - resumo.json          -> resumo numérico da execução
 */
const fs = require('fs');
const path = require('path');
const newman = require('newman');

const raiz = __dirname;
const pastaEvidencias = path.join(raiz, 'evidencias');
fs.mkdirSync(pastaEvidencias, { recursive: true });

const arquivoLog = path.join(pastaEvidencias, 'log-execucao.txt');
const log = fs.createWriteStream(arquivoLog, { flags: 'w' });

// espelha a saída do terminal no arquivo de log (sem os códigos de cor)
const escritaOriginal = process.stdout.write.bind(process.stdout);
process.stdout.write = (chunk, ...args) => {
  log.write(String(chunk).replace(/\x1b\[[0-9;]*m/g, ''));
  return escritaOriginal(chunk, ...args);
};

const inicio = new Date();
console.log('==============================================================');
console.log(' Testes automatizados - API Restful-Booker (Postman + Newman)');
console.log(' Execução iniciada em: ' + inicio.toLocaleString('pt-BR'));
console.log('==============================================================\n');

newman.run(
  {
    collection: path.join(raiz, 'restful-booker.postman_collection.json'),
    environment: path.join(raiz, 'restful-booker.postman_environment.json'),
    iterationData: path.join(raiz, 'massa-reservas.json'),
    reporters: ['cli', 'htmlextra', 'junit'],
    reporter: {
      htmlextra: {
        export: path.join(pastaEvidencias, 'relatorio.html'),
        title: 'Evidências - Testes automatizados Restful-Booker',
        browserTitle: 'Relatório Newman - Restful-Booker',
        displayProgressBar: true
      },
      junit: { export: path.join(pastaEvidencias, 'resultado-junit.xml') }
    },
    delayRequest: 300,
    timeoutRequest: 15000
  },
  (erro, resumo) => {
    if (erro) {
      console.error('Erro ao executar a collection:', erro);
      log.end();
      process.exit(1);
    }

    const st = resumo.run.stats;
    const dados = {
      executadoEm: inicio.toISOString(),
      duracaoMs: resumo.run.timings.completed - resumo.run.timings.started,
      iteracoes: st.iterations.total,
      requisicoes: st.requests.total,
      assercoes: { total: st.assertions.total, falhas: st.assertions.failed },
      falhas: resumo.run.failures.map(f => ({
        teste: f.error.test || f.error.name,
        mensagem: f.error.message,
        requisicao: f.source && f.source.name
      }))
    };
    fs.writeFileSync(path.join(pastaEvidencias, 'resumo.json'), JSON.stringify(dados, null, 2));

    console.log('\n==============================================================');
    console.log(' RESUMO');
    console.log('  Iterações (registros da massa de dados): ' + dados.iteracoes);
    console.log('  Requisições executadas: ' + dados.requisicoes);
    console.log('  Asserções: ' + dados.assercoes.total + ' | Falhas: ' + dados.assercoes.falhas);
    console.log('  Resultado: ' + (dados.assercoes.falhas === 0 ? 'APROVADO' : 'REPROVADO'));
    console.log('  Evidências salvas em: ./evidencias');
    console.log('==============================================================');

    log.end(() => process.exit(dados.assercoes.falhas === 0 ? 0 : 1));
  }
);
