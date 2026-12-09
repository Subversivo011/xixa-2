-- Linha do tempo, 2021 (Kwai): assistir um vídeo do ano até o fim dá moedas uma única vez por vídeo.
CREATE UNIQUE INDEX IF NOT EXISTS movimentos_moeda_unico_kwai_idx ON movimentos_moeda (usuario_id, motivo, ref)
  WHERE motivo = 'kwai';
