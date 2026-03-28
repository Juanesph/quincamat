const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

const initDB = async () => {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS clientes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        nombre VARCHAR(200) NOT NULL,
        telefono VARCHAR(50),
        email VARCHAR(200),
        direccion TEXT,
        notas TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS proyectos (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        cliente_id UUID REFERENCES clientes(id) ON DELETE SET NULL,
        nombre VARCHAR(200) NOT NULL,
        descripcion TEXT,
        estado VARCHAR(50) DEFAULT 'pendiente',
        tipo_material VARCHAR(50),
        ancho_placa NUMERIC,
        alto_placa NUMERIC,
        kerf NUMERIC DEFAULT 4,
        tapacanto VARCHAR(10),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS piezas (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        proyecto_id UUID REFERENCES proyectos(id) ON DELETE CASCADE,
        ancho NUMERIC NOT NULL,
        alto NUMERIC NOT NULL,
        cantidad INTEGER NOT NULL DEFAULT 1,
        veta BOOLEAN DEFAULT false,
        canto_sup BOOLEAN DEFAULT false,
        canto_inf BOOLEAN DEFAULT false,
        canto_izq BOOLEAN DEFAULT false,
        canto_der BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS optimizaciones (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        proyecto_id UUID REFERENCES proyectos(id) ON DELETE CASCADE,
        total_placas INTEGER,
        total_tapacanto_metros NUMERIC,
        resultado_json JSONB,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ Base de datos inicializada correctamente');
  } catch (err) {
    console.error('❌ Error inicializando DB:', err);
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { pool, initDB };
