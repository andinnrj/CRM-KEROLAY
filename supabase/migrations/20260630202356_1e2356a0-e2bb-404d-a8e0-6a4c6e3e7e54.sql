CREATE TYPE public.plataforma_kind AS ENUM ('privacy','onlyfans','closefans','fatalfans','telegram');

CREATE TABLE public.plataforma_vendas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plataforma public.plataforma_kind NOT NULL,
  data DATE NOT NULL,
  hora TIME NOT NULL,
  valor_venda NUMERIC(12,2) NOT NULL,
  comissao NUMERIC(12,2) NOT NULL,
  tipo_entrada TEXT NOT NULL,
  forma_pagamento TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.plataforma_vendas TO authenticated;
GRANT ALL ON public.plataforma_vendas TO service_role;

ALTER TABLE public.plataforma_vendas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their plataforma_vendas"
ON public.plataforma_vendas FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE INDEX plataforma_vendas_user_plat_idx ON public.plataforma_vendas (user_id, plataforma, data DESC, hora DESC);