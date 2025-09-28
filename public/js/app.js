const API = '/api/contactos';

const tbody = document.getElementById('contactsTbody');
const searchInput = document.getElementById('search');
const btnSearch = document.getElementById('btnSearch');
const btnClear = document.getElementById('btnClear');
const contactCount = document.getElementById('contactCount');

// Store all contacts for client-side filtering
let allContacts = [];

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

async function fetchContacts() {
  const res = await fetch(API);
  if (!res.ok) throw new Error('Error al cargar contactos');
  const data = await res.json();
  allContacts = data.contactos || [];
  return allContacts;
}

function filterContacts(query) {
  if (!query) return [...allContacts];
  
  const searchTerm = query.toLowerCase();
  return allContacts.filter(contact => 
    contact.nombre.toLowerCase().includes(searchTerm) ||
    (contact.telefono && contact.telefono.includes(searchTerm)) ||
    (contact.correo && contact.correo.toLowerCase().includes(searchTerm))
  );
}

function renderRows(contactos) {
  tbody.innerHTML = '';
  contactCount.textContent = `${contactos.length} de ${allContacts.length} contactos`;

  if (contactos.length === 0) {
    const tr = document.createElement('tr');
    tr.innerHTML = '<td colspan="4" style="text-align:center;">No se encontraron contactos</td>';
    tbody.appendChild(tr);
    return;
  }

  for (const c of contactos) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(c.nombre)}</td>
      <td>${escapeHtml(c.telefono)}</td>
      <td>${escapeHtml(c.correo || '')}</td>
      <td>
        <a class="btn btn-small" href="/form.html?id=${c._id}"><i class="fas fa-edit"></i> Editar</a>
        <button class="btn btn-small btn-danger" data-id="${c._id}"><i class="fas fa-trash-alt"></i> Eliminar</button>
      </td>
    `;
    tr.querySelector('button').addEventListener('click', async (e) => {
      const id = e.currentTarget.getAttribute('data-id');
      if (!confirm('¿Eliminar contacto?')) return;
      const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.error || 'Error eliminando');
        return;
      }
      alert('Contacto eliminado');
      await load(true); // Force reload all contacts
    });
    tbody.appendChild(tr);
  }
}

async function load(forceReload = false) {
  try {
    // Only fetch from server if we don't have contacts yet or forceReload is true
    if (allContacts.length === 0 || forceReload) {
      await fetchContacts();
    }
    
    const searchTerm = searchInput.value.trim();
    const filteredContacts = filterContacts(searchTerm);
    renderRows(filteredContacts);
  } catch (err) {
    console.error('Error:', err);
    alert(err.message);
  }
}

// Event Listeners
let isFirstCharacter = true;
let debounceTimer;

searchInput.addEventListener('input', () => {
  const searchTerm = searchInput.value.trim();
  
  // If it's the first character or input is cleared, search immediately
  if (isFirstCharacter || searchTerm.length === 0) {
    clearTimeout(debounceTimer);
    load();
    isFirstCharacter = searchTerm.length !== 1; // Reset if input is cleared
    return;
  }
  
  // For subsequent characters, use debounce
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    load();
  }, 300);
});

// Update the keydown event to handle first character case
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    load();
  } else if (e.key.length === 1 && searchInput.value.length === 0) {
    // This is the first character being typed
    isFirstCharacter = true;
  }
});

btnSearch.addEventListener('click', load);

btnClear.addEventListener('click', () => {
  searchInput.value = '';
  load();
});

// Initial load
load();
