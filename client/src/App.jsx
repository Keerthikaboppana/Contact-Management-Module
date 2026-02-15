import { gql, useQuery, useMutation } from "@apollo/client";
import { useState } from "react";

const GET_CONTACTS = gql`
  query {
    getContacts {
      id
      name
      email
      phone
    }
  }
`;

const ADD_CONTACT = gql`
  mutation ($name: String!, $email: String!, $phone: String!) {
    addContact(name: $name, email: $email, phone: $phone) {
      id
    }
  }
`;

const UPDATE_CONTACT = gql`
  mutation ($id: ID!, $name: String!, $email: String!, $phone: String!) {
    updateContact(id: $id, name: $name, email: $email, phone: $phone) {
      id
    }
  }
`;

const DELETE_CONTACT = gql`
  mutation ($id: ID!) {
    deleteContact(id: $id)
  }
`;

export default function App() {
  const { data, loading, error } = useQuery(GET_CONTACTS);
  const [errorMsg, setErrorMsg] = useState("");

  const [addContact] = useMutation(ADD_CONTACT, {
    refetchQueries: [GET_CONTACTS],
    onError: (err) => setErrorMsg(err.message),
  });

  const [updateContact] = useMutation(UPDATE_CONTACT, {
    refetchQueries: [GET_CONTACTS],
    onError: (err) => setErrorMsg(err.message),
  });

  const [deleteContact] = useMutation(DELETE_CONTACT, {
    refetchQueries: [GET_CONTACTS],
  });

  const [form, setForm] = useState({
    id: null,
    name: "",
    email: "",
    phone: "",
  });

  const validate = () => {
    if (!form.name || !form.email || !form.phone) {
      setErrorMsg("All fields are required");
      return false;
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      setErrorMsg("Invalid email format");
      return false;
    }

    if (form.phone.length !== 10) {
      setErrorMsg("Phone number must be 10 digits");
      return false;
    }

    return true;
  };

  const handleSubmit = () => {
    setErrorMsg("");
    if (!validate()) return;

    if (form.id) {
      updateContact({ variables: form });
    } else {
      addContact({ variables: form });
    }

    setForm({ id: null, name: "", email: "", phone: "" });
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error loading data</p>;

  return (
    <div style={{ padding: 20 }}>
      <h2>Contact Manager</h2>

      {errorMsg && <p style={{ color: "red" }}>{errorMsg}</p>}

      <input
        placeholder="Name"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />
      <input
        placeholder="Email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />
      <input
        placeholder="Phone"
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
      />

      <button onClick={handleSubmit}>
        {form.id ? "Update" : "Add"} Contact
      </button>

      <hr />

      {data.getContacts.map((c) => (
        <div key={c.id}>
          <p>
            {c.name} | {c.email} | {c.phone}
          </p>
          <button onClick={() => setForm(c)}>Edit</button>
          <button onClick={() => deleteContact({ variables: { id: c.id } })}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}
