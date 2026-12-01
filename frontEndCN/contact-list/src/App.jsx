import React, { useEffect, useState } from "react";
import ContactCard from "./components/ContactCard";
import ContactForm from "./components/ContactForm";
import "./App.css";

const API_URL = "https://jsonplaceholder.typicode.com/users";

// New contacts are not saved on the server.
// Use this sample user ID for their edit and delete requests.
const DUMMY_USER_ID = 1;

function App() {
  const [contacts, setContacts] = useState([]);
  const [nextLocalId, setNextLocalId] = useState(1);

  const [showForm, setShowForm] = useState(false);
  const [editingContact, setEditingContact] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [pendingAction, setPendingAction] = useState("");
  const [error, setError] = useState("");

  // Disable actions while a save or delete request is running.
  const isWorking = pendingAction !== "";

  // Fetch contacts when the app first opens.
  useEffect(() => {
    async function fetchContacts() {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Could not load contacts.");
        }

        const users = await response.json();

        // Keep the server ID for requests and a local ID for the list.
        const fetchedContacts = users.map((user) => {
          return {
            localId: user.id,
            serverId: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            company: user.company,
          };
        });

        setContacts(fetchedContacts);
      } catch {
        setError(
          "Could not load contacts. Check your connection and refresh the page."
        );
      } finally {
        setIsLoading(false);
      }
    }

    fetchContacts();
  }, []);

  // Send a POST request and add the new contact to state.
  async function addContact(details) {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(details),
    });

    if (!response.ok) {
      throw new Error("Could not add the contact.");
    }

    // Give each new contact a unique local ID.
    // The API may return the same ID for multiple new contacts.
    const newContact = {
      ...details,
      localId: `local-${nextLocalId}`,
      serverId: null,
    };

    setContacts((currentContacts) => {
      return [newContact, ...currentContacts];
    });

    setNextLocalId(nextLocalId + 1);
  }

  // Send a PUT request and update the selected contact in state.
  async function updateContact(contact, details) {
    let userId = contact.serverId;

    // Locally added contacts use the sample user endpoint.
    if (userId === null) {
      userId = DUMMY_USER_ID;
    }

    const response = await fetch(`${API_URL}/${userId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(details),
    });

    if (!response.ok) {
      throw new Error("Could not update the contact.");
    }

    setContacts((currentContacts) => {
      return currentContacts.map((item) => {
        if (item.localId === contact.localId) {
          return { ...item, ...details };
        }

        return item;
      });
    });
  }

  // Send a DELETE request and remove the selected contact from state.
  async function deleteContact(contact) {
    setPendingAction("delete");
    setError("");

    try {
      let userId = contact.serverId;

      // Locally added contacts use the sample user endpoint.
      if (userId === null) {
        userId = DUMMY_USER_ID;
      }

      const response = await fetch(`${API_URL}/${userId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Could not delete the contact.");
      }

      setContacts((currentContacts) => {
        return currentContacts.filter((item) => {
          return item.localId !== contact.localId;
        });
      });

      // Close the form if the deleted contact was being edited.
      if (editingContact && editingContact.localId === contact.localId) {
        closeForm();
      }
    } catch {
      setError("Could not delete the contact. Please try again.");
    } finally {
      setPendingAction("");
    }
  }

  // Open the form for a new contact or an existing contact.
  function openForm(contact = null) {
    setEditingContact(contact);
    setShowForm(true);
  }

  // Close the form and clear the selected contact.
  function closeForm() {
    setShowForm(false);
    setEditingContact(null);
  }

  // Decide whether to add or update when the form is submitted.
  async function saveContact(details) {
    setPendingAction("save");

    try {
      if (editingContact) {
        await updateContact(editingContact, details);
      } else {
        await addContact(details);
      }

      closeForm();
    } finally {
      setPendingAction("");
    }
  }

  return (
    <>
      {/* Page header and Add Contact button */}
      <header className="page-header">
        <div className="container header-content">
          <div>
            <h1>Contact List</h1>
            <p>Keep names, numbers and emails in one place.</p>
          </div>

          <button
            className="button button-primary"
            onClick={() => openForm()}
            disabled={isLoading || isWorking || (showForm && !editingContact)}
          >
            <span aria-hidden="true">+</span> Add Contact
          </button>
        </div>
      </header>

      <main className="container main-content">
        {/* Show the form when adding or editing a contact */}
        {showForm && (
          <ContactForm
            key={editingContact ? editingContact.localId : "new"}
            contact={editingContact}
            isWorking={isWorking}
            isSaving={pendingAction === "save"}
            onSave={saveContact}
            onCancel={closeForm}
          />
        )}

        <section aria-labelledby="contacts-heading">
          <div className="list-heading">
            <h2 id="contacts-heading">Contacts</h2>

            {!isLoading && (
              <p>
                {contacts.length}{" "}
                {contacts.length === 1 ? "contact" : "contacts"}
              </p>
            )}
          </div>

          {/* Show loading and error messages */}
          {isLoading && (
            <p className="message" role="status">
              Loading contacts…
            </p>
          )}

          {pendingAction === "delete" && (
            <p className="message" role="status">
              Deleting contact…
            </p>
          )}

          {error && (
            <p className="message error" role="alert">
              {error}
            </p>
          )}

          {!isLoading && !error && contacts.length === 0 && (
            <p className="message">
              No contacts yet. Use Add Contact to get started.
            </p>
          )}

          {/* Show a card for each contact */}
          <div className="contact-grid">
            {contacts.map((contact) => (
              <ContactCard
                key={contact.localId}
                contact={contact}
                isWorking={isWorking}
                onEdit={openForm}
                onDelete={deleteContact}
              />
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

export default App;