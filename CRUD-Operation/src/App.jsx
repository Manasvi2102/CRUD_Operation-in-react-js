import { useState, useEffect } from "react";
import DataTable from "react-data-table-component";

function App() {

  const [data, setData] = useState([]);

  useEffect(() => {
    fetch('/db.json')
      .then(res => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then(json => {
        if (json.users) setData(json.users);
      })
      .catch(err => console.error('Fetch error:', err));
  }, []);
  const [search, setSearch] = useState("");

  const [newUser, setNewUser] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    image: ""
  });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      const filtered = data.filter((item) => item.id !== id);

      const updatedData = filtered.map((item, index) => ({
        ...item,
        id: index + 1
      }));

      setData(updatedData);
    }
  };

  const handleEdit = (user) => {
    setNewUser(user);
    setEditingId(user.id);
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newUser.firstName || !newUser.lastName) return;
    if (editingId) {
      setData(data.map(u => (u.id === editingId ? { ...newUser, id: editingId } : u)));
      setEditingId(null);
    } else {
      const nextId = data.length ? Math.max(...data.map(u => u.id)) + 1 : 1;
      setData([...data, { ...newUser, id: nextId }]);
    }
    setNewUser({ firstName: "", lastName: "", email: "", phone: "", image: "" });
    setShowForm(false);
  };

  const columns = [
    {
      name: "Image",
      cell: (row) => (
        <img
          src={row.image}
          alt="profile"
          width="40"
          height="40"
          style={{ borderRadius: "50%" }}
        />
      )
    },
    {
      name: "ID",
      selector: (row) => row.id,
      sortable: true
    },
    {
      name: "Name",
      selector: (row) => row.firstName + " " + row.lastName,
      sortable: true
    },
    {
      name: "Email",
      selector: (row) => row.email,
      sortable: true
    },
    {
      name: "Phone",
      selector: (row) => row.phone
    },
    {
      name: "Action",
      cell: (row) => (
        <>
          <button
            className="btn-edit"
            style={{ marginRight: '0.5rem' }}
            onClick={() => handleEdit(row)}
          >
            Edit
          </button>
          <button
            className="btn-delete"
            onClick={() => handleDelete(row.id)}
          >
            Delete
          </button>
        </>

      )
    }
  ];

  const filteredData = data.filter((item) =>
    item.firstName.toLowerCase().includes(search.toLowerCase()) ||
    item.lastName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ maxWidth: 1200, margin: '2rem auto', padding: '0 1rem' }}>
      <h3 className="heading" style={{ textAlign: 'center', color: '#333', marginBottom: '1rem' }}>
        Employee Data Table
      </h3>

      <button
        className="btn add"
        style={{ marginBottom: '1rem' }}
        onClick={() => {
          setShowForm(true);
          setEditingId(null);
          setNewUser({ firstName: "", lastName: "", email: "", phone: "", image: "" });
        }}
      >
        Add User
      </button>

      {showForm && (
        <form className="form" onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.5rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              placeholder="First name"
              value={newUser.firstName}
              onChange={(e) => setNewUser(prev => ({ ...prev, firstName: e.target.value }))}
              style={{ flex: 1 }}
              required
            />
            <input
              type="text"
              placeholder="Last name"
              value={newUser.lastName}
              onChange={(e) => setNewUser(prev => ({ ...prev, lastName: e.target.value }))}
              style={{ flex: 1 }}
              required
            />
          </div>
          <input
            type="email"
            placeholder="Email"
            value={newUser.email}
            onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
            required
          />
          <input
            type="text"
            placeholder="Phone"
            value={newUser.phone}
            onChange={(e) => setNewUser(prev => ({ ...prev, phone: e.target.value }))}
            required
          />
          <input
            type="text"
            placeholder="Image URL (optional)"
            value={newUser.image}
            onChange={(e) => setNewUser(prev => ({ ...prev, image: e.target.value }))}
            required
          />
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setNewUser({ firstName: "", lastName: "", email: "", phone: "", image: "" });
              }}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      )}

      <div style={{ marginBottom: '1.5rem' }}>
        <input
          type="text"
          placeholder=" Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '1.5px solid #ddd',
            borderRadius: '6px',
            fontSize: '0.95rem',
            transition: 'all 0.3s ease'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#667eea';
            e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#ddd';
            e.target.style.boxShadow = 'none';
          }}
        />
      </div>

      {filteredData.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '2rem',
          background: '#f8f9fa',
          borderRadius: '8px',
          color: '#666'
        }}>
          <p style={{ fontSize: '1.1rem', fontWeight: '500', margin: 0 }}>📭 No records found</p>
          {search && <p style={{ fontSize: '0.9rem', margin: '0.5rem 0 0 0' }}>Try adjusting your search</p>}
        </div>
      ) : (
        <DataTable className="table"
          columns={columns}
          data={filteredData}
          pagination
          highlightOnHover
          striped
        />
      )}
    </div>

  );
}

export default App;