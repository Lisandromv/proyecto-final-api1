const BASE = 'https://fakestoreapi.com';

async function getFetch() {
  if (typeof fetch !== 'undefined') return fetch;
  const mod = await import('node-fetch');
  return mod.default;
}

function printUsage() {
  console.log(`
Uso:
  npm run start GET products
  npm run start GET products/<productId>
  npm run start POST products <title> <price> <category>
    (title puede estar con guiones o una sola palabra; si necesitás espacios usa comillas en la shell)
  npm run start DELETE products/<productId>

Ejemplos:
  npm run start GET products
  npm run start GET products/15
  npm run start POST products T-Shirt-Rex 300 remeras
  npm run start DELETE products/7
  `);
}

function parseResource(resource) {
  // resource: 'products' o 'products/15'
  if (!resource) return [];
  return resource.split('/').filter(Boolean);
}

async function getAllProducts(fetchFn) {
  const res = await fetchFn(`${BASE}/products`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return data;
}

async function getProduct(fetchFn, id) {
  const res = await fetchFn(`${BASE}/products/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function createProduct(fetchFn, payload) {
  const res = await fetchFn(`${BASE}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function deleteProduct(fetchFn, id) {
  const res = await fetchFn(`${BASE}/products/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

(async function main() {
  const fetchFn = await getFetch();


  const [, , methodRaw, resourceRaw, ...rest] = process.argv;
  if (!methodRaw || !resourceRaw) {
    console.error('Faltan argumentos.');
    printUsage();
    process.exit(1);
  }

  const method = methodRaw.toUpperCase();
  const resourceParts = parseResource(resourceRaw);

  try {
    if (method === 'GET' && resourceParts[0] === 'products' && resourceParts.length === 1) {
     
      const data = await getAllProducts(fetchFn);
      console.log(JSON.stringify(data, null, 2));
      return;
    }

    if (method === 'GET' && resourceParts[0] === 'products' && resourceParts.length === 2) {
      
      const id = resourceParts[1];
      const data = await getProduct(fetchFn, id);
      console.log(JSON.stringify(data, null, 2));
      return;
    }

    if (method === 'POST' && resourceParts[0] === 'products') {
     
      if (rest.length < 3) {
        console.error('POST products requiere: <title> <price> <category>');
        printUsage();
        process.exit(1);
      }
      
      const priceToken = rest[rest.length - 2];
      const category = rest[rest.length - 1];
      const titleTokens = rest.slice(0, rest.length - 2);
      const title = titleTokens.join(' ');
      const price = Number(priceToken);
      if (Number.isNaN(price)) {
        console.error('Price debe ser un número.');
        process.exit(1);
      }

      const payload = {
        title,
        price,
        category,
        description: 'Creado vía CLI TechLab', 
        image: 'https://i.pravatar.cc' 
      };

      const result = await createProduct(fetchFn, payload);
      console.log('Producto creado:');
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    if (method === 'DELETE' && resourceParts[0] === 'products' && resourceParts.length === 2) {
      const id = resourceParts[1];
      const result = await deleteProduct(fetchFn, id);
      console.log('Respuesta DELETE:');
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    console.error('Comando no reconocido.');
    printUsage();
    process.exit(1);
  } catch (err) {
    console.error('Ocurrió un error:', err.message);
    process.exit(1);
  }
})();
