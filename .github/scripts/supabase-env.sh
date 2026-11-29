#!/usr/bin/env bash
# Source before each Vite build (including builds after a checkout).
# A fork PR cannot read repository Actions variables. An empty exported value
# still overrides Vite's .env files, so remove only unset/blank overrides.
if [[ ! ${VITE_SUPABASE_URL:-} =~ [^[:space:]] ]]; then
  unset VITE_SUPABASE_URL
fi
if [[ ! ${VITE_SUPABASE_ANON_KEY:-} =~ [^[:space:]] ]]; then
  unset VITE_SUPABASE_ANON_KEY
fi
