#!/bin/bash
# 🚀 Script: build-migration.sh
# Genera una migración consolidada con todo tu SQL limpio de /schema y /rpcs

OUTPUT_FILE="supabase/migrations/$(date +%Y%m%d%H%M%S)_compiled_migration.sql"

echo "🧱 Generando migración consolidada en: $OUTPUT_FILE"
echo "-- ==============================================" > $OUTPUT_FILE
echo "-- 🚀 Consolidated Migration for Mart POS" >> $OUTPUT_FILE
echo "-- Generated: $(date)" >> $OUTPUT_FILE
echo "-- ==============================================" >> $OUTPUT_FILE
echo "" >> $OUTPUT_FILE

# 🔹 1️⃣ ENUMS Y TABLAS
echo "-- ==============================" >> $OUTPUT_FILE
echo "-- 🧱 ENUM TYPES & TABLES" >> $OUTPUT_FILE
echo "-- ==============================" >> $OUTPUT_FILE
cat supabase/schema/enum-types.sql >> $OUTPUT_FILE
echo "" >> $OUTPUT_FILE
cat supabase/schema/tables.sql >> $OUTPUT_FILE
echo "" >> $OUTPUT_FILE

# 🔹 2️⃣ HELPERS / TRIGGERS / RLS
echo "-- ==============================" >> $OUTPUT_FILE
echo "-- ⚙️ HELPERS / TRIGGERS / RLS" >> $OUTPUT_FILE
echo "-- ==============================" >> $OUTPUT_FILE
cat supabase/schema/helpers.sql >> $OUTPUT_FILE
echo "" >> $OUTPUT_FILE
cat supabase/schema/triggers.sql >> $OUTPUT_FILE
echo "" >> $OUTPUT_FILE
cat supabase/schema/rls.sql >> $OUTPUT_FILE
echo "" >> $OUTPUT_FILE

# 🔹 3️⃣ RPCs (ordenadas)
echo "-- ==============================" >> $OUTPUT_FILE
echo "-- 🧭 RPC FUNCTIONS" >> $OUTPUT_FILE
echo "-- ==============================" >> $OUTPUT_FILE
for file in supabase/rpcs/*.sql; do
  echo "-- 📄 $file" >> $OUTPUT_FILE
  cat "$file" >> $OUTPUT_FILE
  echo "" >> $OUTPUT_FILE
done

echo "✅ Migración generada: $OUTPUT_FILE"
