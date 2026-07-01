CREATE INDEX IF NOT EXISTS plataforma_vendas_user_plat_data_hora_idx
  ON public.plataforma_vendas (user_id, plataforma, data DESC, hora DESC);